import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { KABISADO_META, SCENES } from '../kabisado/content/scenes.js';
import { useKabisadoAudio } from '../kabisado/useKabisadoAudio.js';
import { OpeningContactScene } from '../kabisado/OpeningContactScene.jsx';
import { SceneStage } from '../kabisado/SceneVisuals.jsx';
import { FinalLetter } from '../kabisado/FinalLetter.jsx';
import { SceneControls, TopChrome } from '../kabisado/SceneControls.jsx';
import './KabisadoPage.css';

function sceneIndexForProgress(progress) {
  let active = 0;
  for (let i = 0; i < SCENES.length; i += 1) {
    if (progress >= SCENES[i].cue) {
      active = i;
    }
  }
  return active;
}

export default function KabisadoPage() {
  const [phase, setPhase] = useState('prologue'); // 'prologue' | 'story'
  const [sceneIndex, setSceneIndex] = useState(0);
  const [letterOpen, setLetterOpen] = useState(false);
  const [autoSync, setAutoSync] = useState(true);

  const stageTopRef = useRef(null);
  const phaseRef = useRef(phase);
  const autoSyncRef = useRef(autoSync);
  const letterOpenRef = useRef(letterOpen);

  phaseRef.current = phase;
  autoSyncRef.current = autoSync;
  letterOpenRef.current = letterOpen;

  const handleAudioProgress = useCallback((fraction) => {
    if (phaseRef.current !== 'story' || !autoSyncRef.current || letterOpenRef.current) return;
    const targetIdx = sceneIndexForProgress(fraction);
    setSceneIndex((prev) => (prev === targetIdx ? prev : targetIdx));
  }, []);

  const audio = useKabisadoAudio({ onProgress: handleAudioProgress });

  useEffect(() => {
    const prevTitle = document.title;
    document.title = KABISADO_META.documentTitle;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    if (themeMeta) themeMeta.setAttribute('content', '#291C25');

    return () => {
      document.title = prevTitle;
      if (themeMeta && prevTheme) themeMeta.setAttribute('content', prevTheme);
    };
  }, []);

  const scrollToStageTop = useCallback(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleStartWithAudio = useCallback(async () => {
    setPhase('story');
    setSceneIndex(0);
    setAutoSync(true);
    setLetterOpen(false);
    await audio.startWithAudio(0);
    scrollToStageTop();
  }, [audio, scrollToStageTop]);

  const handleStartSilent = useCallback(() => {
    setPhase('story');
    setSceneIndex(0);
    setAutoSync(false);
    setLetterOpen(false);
    audio.startSilent();
    scrollToStageTop();
  }, [audio, scrollToStageTop]);

  const handleSelectScene = useCallback(
    (nextIndex) => {
      const clamped = Math.max(0, Math.min(SCENES.length - 1, nextIndex));
      setSceneIndex(clamped);
      if (audio.mode === 'audio') {
        audio.seekToFraction(SCENES[clamped].cue);
      }
      scrollToStageTop();
    },
    [audio, scrollToStageTop],
  );

  const handlePrev = useCallback(() => {
    handleSelectScene(sceneIndex - 1);
  }, [handleSelectScene, sceneIndex]);

  const handleNext = useCallback(() => {
    handleSelectScene(sceneIndex + 1);
  }, [handleSelectScene, sceneIndex]);

  const handleReplay = useCallback(() => {
    audio.resetAudio();
    setLetterOpen(false);
    setSceneIndex(0);
    setAutoSync(true);
    setPhase('prologue');
    scrollToStageTop();
  }, [audio, scrollToStageTop]);

  useEffect(() => {
    if (phase !== 'story') return undefined;
    const onKeyDown = (e) => {
      if (letterOpen) return;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, letterOpen, handleNext, handlePrev]);

  const activeScene = SCENES[sceneIndex] || SCENES[0];
  const sceneSpan = Math.max(0.01, (activeScene.endCue ?? 1) - (activeScene.cue ?? 0));
  const sceneProgress =
    audio.mode === 'audio'
      ? Math.max(0, Math.min(1, (audio.progress - (activeScene.cue ?? 0)) / sceneSpan))
      : 0;
  const isSynced = audio.mode === 'audio' && audio.playing && autoSync && !letterOpen;

  return (
    <MotionConfig reducedMotion="user">
      <div className="kb-root" data-phase={phase} data-scene={phase === 'story' ? activeScene.id : 'prologue'}>
        {/* Single mounted audio element; never autoplays before user action */}
        <audio ref={audio.audioRef} src={audio.src} preload="metadata" playsInline />

        <div className="kb-backdrop" aria-hidden="true">
          <div className="kb-halation kb-halation--top" />
          <div className="kb-halation kb-halation--bottom" />
          <div className="kb-motes">
            <span className="kb-mote kb-mote--1" />
            <span className="kb-mote kb-mote--2" />
            <span className="kb-mote kb-mote--3" />
            <span className="kb-mote kb-mote--4" />
            <span className="kb-mote kb-mote--5" />
          </div>
          <div className="kb-grain" />
        </div>

        <TopChrome
          phase={phase}
          onOpenLetter={() => setLetterOpen(true)}
          onReplay={handleReplay}
        />

        <main ref={stageTopRef} className="kb-main">
          <AnimatePresence mode="wait">
            {phase === 'prologue' ? (
              <OpeningContactScene
                key="prologue"
                onStartWithAudio={handleStartWithAudio}
                onStartSilent={handleStartSilent}
              />
            ) : (
              <SceneStage
                key={activeScene.id}
                scene={activeScene}
                isPlaying={audio.playing}
                sceneProgress={sceneProgress}
                isSynced={isSynced}
                onOpenLetter={() => setLetterOpen(true)}
                onReplay={handleReplay}
                onVideoPlay={audio.pauseForVideo}
                onVideoStop={audio.resumeAfterVideo}
              />
            )}
          </AnimatePresence>
        </main>

        {phase === 'story' && (
          <SceneControls
            scenes={SCENES}
            sceneIndex={sceneIndex}
            onSelectScene={handleSelectScene}
            onPrev={handlePrev}
            onNext={handleNext}
            audio={audio}
            autoSync={autoSync}
            onToggleAutoSync={() => setAutoSync((v) => !v)}
          />
        )}

        <AnimatePresence>
          {letterOpen && (
            <FinalLetter
              isModal
              onClose={() => setLetterOpen(false)}
              onReplay={handleReplay}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
