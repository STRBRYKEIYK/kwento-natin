import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export const WIZARD_SCENES = Object.freeze([
  { id: 'clocks', number: '01', title: 'THE DOOMSDAY CLOCK', shortTitle: 'Clocks', group: 'clocks' },
  { id: 'chapter-promise', number: '02', title: 'THE PROMISE', shortTitle: 'The Promise', group: 'story', chapterId: 'promise', storyIndex: 1 },
  { id: 'chapter-invitation', number: '03', title: 'THE INVITATION', shortTitle: 'The Invitation', group: 'story', chapterId: 'invitation', storyIndex: 2 },
  { id: 'chapter-seats', number: '04', title: 'TWO SEATS, FINALLY', shortTitle: 'Two Seats', group: 'story', chapterId: 'seats', storyIndex: 3 },
  { id: 'chapter-green', number: '05', title: 'DOOMSDAY GREEN', shortTitle: 'Doomsday Green', group: 'story', chapterId: 'green', storyIndex: 4 },
  { id: 'chapter-sleeps', number: '06', title: 'TWO MORE SLEEPS', shortTitle: 'Two More Sleeps', group: 'story', chapterId: 'sleeps', storyIndex: 5 },
  { id: 'chapter-convergence', number: '07', title: 'THE CONVERGENCE', shortTitle: 'Convergence', group: 'story', chapterId: 'convergence', storyIndex: 6 },
  { id: 'pass', number: '08', title: 'OUR MOVIE DATE', shortTitle: 'Movie Pass', group: 'pass' },
  { id: 'journey', number: '09', title: 'OUR JOURNEY', shortTitle: 'Our Journey', group: 'journey' },
  { id: 'letter', number: '10', title: 'ISANG LIHAM MULA KAY CHICOOO', shortTitle: 'The Letter', group: 'letter' },
]);

const HASH_ALIASES = {
  '#clocks': 'clocks',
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

  useEffect(() => {
    const isDeliberate =
      (previousKeyRef.current !== null && previousKeyRef.current !== location.key) ||
      (previousKeyRef.current === null && Boolean(location.hash));

    if (isDeliberate) {
      if (location.hash?.toLowerCase() === '#screening-clock') {
        requestAnimationFrame(() => {
          const screening = document.getElementById('screening-clock');
          if (screening) {
            screening.scrollIntoView?.({ behavior: 'auto', block: 'start' });
            screening.focus?.({ preventScroll: true });
          } else {
            headingRef.current?.focus?.({ preventScroll: true });
          }
        });
      } else {
        window.scrollTo?.({ top: 0, behavior: 'auto' });
        requestAnimationFrame(() => {
          headingRef.current?.focus?.({ preventScroll: true });
        });
      }

      if (previousSceneRef.current !== scene.id) {
        setSceneAnnouncement(`Scene ${sceneIndex + 1} of ${WIZARD_SCENES.length}: ${scene.title}`);
      }
    }

    previousKeyRef.current = location.key;
    previousSceneRef.current = scene.id;
  }, [location.key, location.hash, scene.id, scene.title, sceneIndex]);

  const go = useCallback(
    targetId => {
      const resolved = resolveSceneId(targetId.startsWith('#') ? targetId : `#${targetId}`);
      if (resolved === scene.id && targetId !== '#screening-clock') {
        window.scrollTo?.({ top: 0, behavior: 'auto' });
        headingRef.current?.focus?.({ preventScroll: true });
        return;
      }
      navigate({
        pathname: location.pathname,
        search: location.search,
        hash: targetId === '#screening-clock' ? '#screening-clock' : `#${resolved}`,
      });
    },
    [navigate, location.pathname, location.search, scene.id],
  );

  const next = useCallback(() => {
    if (sceneIndex < WIZARD_SCENES.length - 1) {
      go(WIZARD_SCENES[sceneIndex + 1].id);
    }
  }, [go, sceneIndex]);

  const previous = useCallback(() => {
    if (sceneIndex > 0) {
      go(WIZARD_SCENES[sceneIndex - 1].id);
    }
  }, [go, sceneIndex]);

  return {
    scenes: WIZARD_SCENES,
    scene,
    sceneIndex,
    totalScenes: WIZARD_SCENES.length,
    prevScene: sceneIndex > 0 ? WIZARD_SCENES[sceneIndex - 1] : null,
    nextScene: sceneIndex < WIZARD_SCENES.length - 1 ? WIZARD_SCENES[sceneIndex + 1] : null,
    headingRef,
    sceneAnnouncement,
    go,
    next,
    previous,
  };
}
