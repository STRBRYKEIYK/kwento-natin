import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export const WIZARD_SCENES = Object.freeze([
  { id: 'clocks', title: 'THE DOOMSDAY CLOCK', shortTitle: 'Clocks', group: 'clocks' },
  { id: 'chapter-promise', title: 'THE PROMISE', shortTitle: 'The Promise', group: 'story', chapterId: 'promise', storyIndex: 1 },
  { id: 'chapter-invitation', title: 'THE INVITATION', shortTitle: 'The Invitation', group: 'story', chapterId: 'invitation', storyIndex: 2 },
  { id: 'chapter-seats', title: 'TWO SEATS, FINALLY', shortTitle: 'Two Seats', group: 'story', chapterId: 'seats', storyIndex: 3 },
  { id: 'chapter-green', title: 'DOOMSDAY GREEN', shortTitle: 'Doomsday Green', group: 'story', chapterId: 'green', storyIndex: 4 },
  { id: 'chapter-sleeps', title: 'TWO MORE SLEEPS', shortTitle: 'Two More Sleeps', group: 'story', chapterId: 'sleeps', storyIndex: 5 },
  { id: 'chapter-convergence', title: 'THE CONVERGENCE', shortTitle: 'Convergence', group: 'story', chapterId: 'convergence', storyIndex: 6 },
  { id: 'pass', title: 'OUR MOVIE DATE', shortTitle: 'Movie Pass', group: 'pass' },
  { id: 'journey', title: 'OUR JOURNEY', shortTitle: 'Our Journey', group: 'journey' },
  { id: 'letter', title: 'ISANG LIHAM MULA KAY CHICOOO', shortTitle: 'The Letter', group: 'letter' },
]);

const HASH_ALIASES = {
  '#clocks': 'clocks',
  '#secret-clock': 'clocks',
  '#screening-clock': 'clocks',
  '#story': 'chapter-promise',
  '#chapter-promise': 'chapter-promise',
  '#chapter-invitation': 'chapter-invitation',
  '#chapter-seats': 'chapter-seats',
  '#chapter-green': 'chapter-green',
  '#chapter-sleeps': 'chapter-sleeps',
  '#chapter-convergence': 'chapter-convergence',
  '#pass': 'pass',
  '#journey': 'journey',
  '#letter': 'letter',
};

export function resolveSceneId(hash) {
  if (!hash) return 'clocks';
  const normalized = String(hash).toLowerCase().split('?')[0];
  return HASH_ALIASES[normalized] || 'clocks';
}

export function useDoomsdayWizard() {
  const location = useLocation();
  const navigate = useNavigate();
  const sceneId = resolveSceneId(location.hash);
  const foundIndex = WIZARD_SCENES.findIndex(scene => scene.id === sceneId);
  const sceneIndex = foundIndex >= 0 ? foundIndex : 0;
  const scene = WIZARD_SCENES[sceneIndex];
  const headingRef = useRef(null);
  const previousKeyRef = useRef(null);
  const previousSceneRef = useRef(scene.id);
  const [sceneAnnouncement, setSceneAnnouncement] = useState('');
  const [subPages, setSubPages] = useState({});
  const requestedShowtime = location.hash?.toLowerCase() === '#screening-clock';
  const requestedSecret = location.hash?.toLowerCase() === '#secret-clock';

  useEffect(() => {
    const isDeliberate =
      (previousKeyRef.current !== null && previousKeyRef.current !== location.key) ||
      (previousKeyRef.current === null && Boolean(location.hash));

    if (isDeliberate) {
      requestAnimationFrame(() => {
        headingRef.current?.focus?.({ preventScroll: true });
      });
      if (previousSceneRef.current !== scene.id) {
        setSceneAnnouncement(scene.title);
      }
    }

    previousKeyRef.current = location.key;
    previousSceneRef.current = scene.id;
  }, [location.key, location.hash, scene.id, scene.title]);

  const setSubPage = useCallback((targetSceneId, pageIndex) => {
    const safePage = Math.max(0, Math.floor(pageIndex));
    setSubPages(prev => (prev[targetSceneId] === safePage ? prev : { ...prev, [targetSceneId]: safePage }));
  }, []);

  const currentSubPage = subPages[scene.id] || 0;

  const go = useCallback(
    (targetId, options = {}) => {
      const resolved = resolveSceneId(targetId.startsWith('#') ? targetId : `#${targetId}`);
      if (typeof options.subPage === 'number') {
        setSubPage(resolved, options.subPage);
      }
      if (resolved === scene.id && targetId !== '#screening-clock' && targetId !== '#secret-clock') {
        headingRef.current?.focus?.({ preventScroll: true });
        return;
      }
      navigate({
        pathname: location.pathname,
        search: location.search,
        hash:
          targetId === '#screening-clock'
            ? '#screening-clock'
            : targetId === '#secret-clock'
              ? '#secret-clock'
              : `#${resolved}`,
      });
    },
    [navigate, location.pathname, location.search, scene.id, setSubPage],
  );

  const next = useCallback(
    (totalSubPages = 1) => {
      if (currentSubPage < totalSubPages - 1) {
        setSubPage(scene.id, currentSubPage + 1);
        setSceneAnnouncement(`${scene.title}, page ${currentSubPage + 2} of ${totalSubPages}`);
        requestAnimationFrame(() => headingRef.current?.focus?.({ preventScroll: true }));
        return;
      }
      if (sceneIndex < WIZARD_SCENES.length - 1) {
        const nextScene = WIZARD_SCENES[sceneIndex + 1];
        // Start newly entered chapter/pass/letter cleanly from page 0 unless revisiting directly.
        if (nextScene.id !== 'letter') setSubPage(nextScene.id, 0);
        go(nextScene.id);
      }
    },
    [currentSubPage, go, scene.id, scene.title, sceneIndex, setSubPage],
  );

  const previous = useCallback(() => {
    if (currentSubPage > 0) {
      setSubPage(scene.id, currentSubPage - 1);
      setSceneAnnouncement(`${scene.title}, page ${currentSubPage}`);
      requestAnimationFrame(() => headingRef.current?.focus?.({ preventScroll: true }));
      return;
    }
    if (sceneIndex > 0) {
      go(WIZARD_SCENES[sceneIndex - 1].id);
    }
  }, [currentSubPage, go, scene.id, scene.title, sceneIndex, setSubPage]);

  return {
    scenes: WIZARD_SCENES,
    scene,
    sceneIndex,
    totalScenes: WIZARD_SCENES.length,
    prevScene: sceneIndex > 0 ? WIZARD_SCENES[sceneIndex - 1] : null,
    nextScene: sceneIndex < WIZARD_SCENES.length - 1 ? WIZARD_SCENES[sceneIndex + 1] : null,
    currentSubPage,
    setSubPage,
    requestedShowtime,
    requestedSecret,
    headingRef,
    sceneAnnouncement,
    go,
    next,
    previous,
  };
}
