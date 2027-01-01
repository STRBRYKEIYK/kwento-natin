import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HOME_CONTENT, ROOM_IDS } from '../homeContent.js';

const ROOM_ID_SET = new Set(ROOM_IDS);

function isValidRoomId(id) {
  return typeof id === 'string' && ROOM_ID_SET.has(id);
}

export function useRoomExplorer() {
  const [activeRoomId, setActiveRoomId] = useState('bedroom');
  const [activeObjectId, setActiveObjectId] = useState(null);
  const [assetErrors, setAssetErrors] = useState(() => ({}));
  const preloadedRef = useRef(new Set());

  const activeIndex = ROOM_IDS.indexOf(activeRoomId);
  const activeRoom = useMemo(
    () => HOME_CONTENT.rooms.find(room => room.id === activeRoomId) || HOME_CONTENT.rooms[0],
    [activeRoomId],
  );

  const activeObject = useMemo(() => {
    if (!activeObjectId) return null;
    return activeRoom.objects.find(item => item.id === activeObjectId) || null;
  }, [activeObjectId, activeRoom]);

  const selectRoom = useCallback(nextId => {
    if (!isValidRoomId(nextId)) return;
    setActiveRoomId(prev => {
      if (prev === nextId) return prev;
      setActiveObjectId(null);
      return nextId;
    });
  }, []);

  const selectNextRoom = useCallback(() => {
    const idx = ROOM_IDS.indexOf(activeRoomId);
    const nextId = ROOM_IDS[(idx + 1) % ROOM_IDS.length];
    setActiveRoomId(nextId);
    setActiveObjectId(null);
  }, [activeRoomId]);

  const selectPrevRoom = useCallback(() => {
    const idx = ROOM_IDS.indexOf(activeRoomId);
    const prevId = ROOM_IDS[(idx - 1 + ROOM_IDS.length) % ROOM_IDS.length];
    setActiveRoomId(prevId);
    setActiveObjectId(null);
  }, [activeRoomId]);

  const toggleObject = useCallback(
    objectId => {
      const exists = activeRoom.objects.some(item => item.id === objectId);
      if (!exists) return;
      setActiveObjectId(prev => (prev === objectId ? null : objectId));
    },
    [activeRoom],
  );

  const markAssetError = useCallback(key => {
    if (!key) return;
    setAssetErrors(prev => (prev[key] ? prev : { ...prev, [key]: true }));
  }, []);

  const resetExplorer = useCallback(() => {
    setActiveRoomId('bedroom');
    setActiveObjectId(null);
  }, []);

  // Idle-preload only the next room's 768w image when the connection allows it.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof Image === 'undefined') return undefined;
    const connection = navigator.connection;
    if (connection?.saveData || connection?.effectiveType === '2g' || connection?.effectiveType === 'slow-2g') {
      return undefined;
    }
    const nextRoom = HOME_CONTENT.rooms[(activeIndex + 1) % HOME_CONTENT.rooms.length];
    const targetSrc = nextRoom?.image?.src;
    if (!targetSrc || preloadedRef.current.has(targetSrc)) return undefined;

    const preload = () => {
      if (preloadedRef.current.has(targetSrc)) return;
      preloadedRef.current.add(targetSrc);
      const img = new Image();
      img.decoding = 'async';
      img.src = targetSrc;
    };

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(preload, { timeout: 2500 });
      return () => window.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(preload, 900);
    return () => window.clearTimeout(timer);
  }, [activeIndex]);

  return {
    rooms: HOME_CONTENT.rooms,
    activeRoom,
    activeRoomId,
    activeIndex,
    activeObject,
    activeObjectId,
    assetErrors,
    selectRoom,
    selectNextRoom,
    selectPrevRoom,
    toggleObject,
    markAssetError,
    resetExplorer,
  };
}
