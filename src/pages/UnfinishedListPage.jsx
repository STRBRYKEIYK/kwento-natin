import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { libraryHref } from './libraryData.js';
import {
  AUTHORS,
  CHAPTERS,
  DEDICATION_LETTER,
  NOTEBOOK_META,
  OPENING_EXCHANGE,
  ORIGIN_MAP,
  STAGE_MAP,
  STAGES,
} from './unfinishedListData.js';
import {
  createUnfinishedEntry,
  readCachedEntries,
  readSavedAuthor,
  removeUnfinishedEntry,
  sortEntries,
  subscribeUnfinishedList,
  updateUnfinishedEntry,
  uploadMemoryPhoto,
  writeCachedEntries,
  writeSavedAuthor,
} from './unfinishedListStore.js';
import { useUnfinishedSound } from './useUnfinishedSound.js';
import './UnfinishedListPage.css';

const TABS = [
  { id: 'opening', short: 'Simula', sideLabel: 'Simula', number: '00', leftFolio: '01', rightFolio: '02', tabTint: '#efe4cf', accent: '#6f5c49' },
  ...CHAPTERS.map((ch, idx) => ({
    id: ch.id,
    short: ch.title,
    sideLabel: ch.title.split(' ')[0] === 'Still' ? 'Knowing' : ch.title.split(' ')[1] || ch.title,
    number: ch.number,
    accent: ch.accent,
    tabTint: ch.tabTint,
    leftFolio: String(idx * 2 + 3).padStart(2, '0'),
    rightFolio: String(idx * 2 + 4).padStart(2, '0'),
  })),
  { id: 'letter', short: 'Liham', sideLabel: 'Liham', number: '11:11', leftFolio: '11', rightFolio: '12', tabTint: '#f2d8cf', accent: '#a74e38' },
];

const pageTurnVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? 34 : -34,
    rotateY: direction >= 0 ? 8 : -8,
    transformPerspective: 2200,
  }),
  center: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    transformPerspective: 2200,
    transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? -26 : 26,
    rotateY: direction >= 0 ? -8 : 8,
    transformPerspective: 2200,
    transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] },
  }),
};

function formatDisplayDate(iso) {
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function NotebookEmblem() {
  return (
    <svg viewBox="0 0 110 70" className="ul-cover-emblem" aria-hidden="true">
      <path
        d="M14 54 C30 48, 44 48, 55 56 C66 48, 80 48, 96 54"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.78"
      />
      <path
        d="M55 12 C51 24, 51 36, 55 48 M55 24 C45 20, 38 22, 34 29 M55 28 C65 23, 72 25, 76 32 M55 36 C47 34, 41 37, 38 42 M55 38 C63 36, 69 39, 72 44"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <circle cx="55" cy="11" r="2.2" fill="currentColor" />
    </svg>
  );
}

function StageIcon({ stage }) {
  if (stage === 'alaala') {
    return (
      <svg viewBox="0 0 20 20" className="ul-stage-svg" aria-hidden="true">
        <path
          d="M4.2 10.6 L8.1 14.4 L16 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (stage === 'plano') {
    return (
      <svg viewBox="0 0 20 20" className="ul-stage-svg" aria-hidden="true">
        <circle cx="10" cy="10" r="3.6" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className="ul-stage-svg" aria-hidden="true">
      <circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.5 2.5" />
    </svg>
  );
}

function EntryEditorModal({ entry, activeAuthor, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(entry.title || '');
  const [description, setDescription] = useState(entry.description || '');
  const [chapterId, setChapterId] = useState(entry.chapterId || 'adventures');
  const [stage, setStage] = useState(entry.stage || 'pangarap');
  const [memoryDate, setMemoryDate] = useState(entry.memoryDate || '');
  const [memoryNote, setMemoryNote] = useState(entry.memoryNote || '');
  const [photoUrl, setPhotoUrl] = useState(entry.photoUrl || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadMemoryPhoto(entry.id, file);
      setPhotoUrl(url);
      if (stage === 'pangarap') {
        setStage('alaala');
      }
    } catch (err) {
      setError(err?.message || 'Hindi ma-upload ang litrato ngayon. Subukan ulit mamaya.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Maglagay muna ng pamagat para sa entry na ito.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(entry.id, {
        title: cleanTitle,
        description: description.trim(),
        chapterId,
        stage,
        memoryDate: memoryDate.trim(),
        memoryNote: memoryNote.trim(),
        photoUrl: photoUrl.trim(),
        updatedBy: activeAuthor,
      });
      onClose();
    } catch {
      setError('Hindi pa ma-sync sa server, pero na-save sa device na ito.');
      setSaving(false);
    }
  };

  return (
    <div
      className="ul-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ul-editor-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className="ul-modal-sheet"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="ul-modal-head">
          <div>
            <p className="ul-modal-eyebrow">EDIT ENTRY &amp; MEMORY</p>
            <h2 id="ul-editor-title" className="ul-modal-title">
              Pahina ng Ating Listahan
            </h2>
          </div>
          <button type="button" className="ul-icon-btn" onClick={onClose} aria-label="Isara">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="ul-modal-form">
          <div className="ul-field">
            <label htmlFor="ul-edit-title">Karanasan / Pangarap</label>
            <input
              id="ul-edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={180}
              required
            />
          </div>

          <div className="ul-field">
            <label htmlFor="ul-edit-desc">Maikling detalye (optional)</label>
            <input
              id="ul-edit-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Halimbawa: saan, anong pagkain, o anong gusto nating subukan"
              maxLength={240}
            />
          </div>

          <div className="ul-field-row">
            <div className="ul-field">
              <label htmlFor="ul-edit-chapter">Chapter</label>
              <select
                id="ul-edit-chapter"
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
              >
                {CHAPTERS.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.number} · {ch.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="ul-field">
              <label htmlFor="ul-edit-date">Petsa (plano o alaala)</label>
              <input
                id="ul-edit-date"
                type="date"
                value={memoryDate}
                onChange={(e) => setMemoryDate(e.target.value)}
              />
            </div>
          </div>

          <div className="ul-field">
            <span className="ul-field-label">Yugto ng Entry</span>
            <div className="ul-stage-picker" role="radiogroup" aria-label="Yugto ng Entry">
              {STAGES.map((st) => {
                const active = stage === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`ul-stage-choice is-${st.id} ${active ? 'is-selected' : ''}`}
                    onClick={() => setStage(st.id)}
                  >
                    <span className="ul-stage-choice-name">{st.label}</span>
                    <span className="ul-stage-choice-sub">{st.sublabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ul-field">
            <label htmlFor="ul-edit-note">
              {stage === 'alaala' ? 'Kwento o Alaala Natin' : 'Tala / Plano (optional)'}
            </label>
            <textarea
              id="ul-edit-note"
              rows={3}
              value={memoryNote}
              onChange={(e) => setMemoryNote(e.target.value)}
              placeholder={
                stage === 'alaala'
                  ? 'Anong pinakagusto mo sa araw na ito?'
                  : 'Mga ideya, lugar, o bagay na dadalhin natin...'
              }
              maxLength={600}
            />
          </div>

          <div className="ul-field">
            <span className="ul-field-label">Litrato ng Alaala (optional)</span>
            {photoUrl ? (
              <div className="ul-photo-preview-wrap">
                <img src={photoUrl} alt={title} className="ul-photo-preview" />
                <button
                  type="button"
                  className="ul-text-btn"
                  onClick={() => setPhotoUrl('')}
                >
                  Alisin ang litrato
                </button>
              </div>
            ) : null}
            <label className="ul-upload-btn">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                disabled={uploading}
              />
              <span>
                {uploading
                  ? 'Ina-upload ang litrato...'
                  : photoUrl
                    ? 'Palitan ang litrato'
                    : 'Magdagdag ng litrato'}
              </span>
            </label>
          </div>

          {error && <p className="ul-form-error" role="alert">{error}</p>}

          <div className="ul-modal-actions">
            {!confirmDelete ? (
              <button
                type="button"
                className="ul-danger-link"
                onClick={() => setConfirmDelete(true)}
              >
                Burahin
              </button>
            ) : (
              <button
                type="button"
                className="ul-danger-confirm"
                onClick={async () => {
                  await onDelete(entry.id);
                  onClose();
                }}
              >
                Sigurado — burahin ito
              </button>
            )}

            <div className="ul-modal-actions-right">
              <button type="button" className="ul-btn-ghost" onClick={onClose}>
                Kanselahin
              </button>
              <button type="submit" className="ul-btn-primary" disabled={saving || uploading}>
                {saving ? 'Sine-save...' : 'I-save sa Notebook'}
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function UnfinishedListPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTabId, setActiveTabId] = useState('opening');
  const [direction, setDirection] = useState(1);
  const [entries, setEntries] = useState(() => readCachedEntries());
  const [syncStatus, setSyncStatus] = useState('syncing');
  const [activeAuthor, setActiveAuthor] = useState(() => readSavedAuthor());
  const [stageFilter, setStageFilter] = useState('all');
  const [expandedOriginIds, setExpandedOriginIds] = useState({});
  const [newTitle, setNewTitle] = useState('');
  const [adding, setAdding] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState(null);
  const [toast, setToast] = useState('');

  const touchStartX = useRef(null);
  const toastTimer = useRef(null);
  const sound = useUnfinishedSound();

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  }, []);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = '11:11 · The Unfinished List — Chico & Chica';
    const unsubscribe = subscribeUnfinishedList({
      onEntries: (next) => setEntries(next),
      onStatus: (status) => setSyncStatus(status),
    });
    return () => {
      document.title = prevTitle;
      unsubscribe?.();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const handleSelectAuthor = useCallback((authorId) => {
    setActiveAuthor(authorId);
    writeSavedAuthor(authorId);
  }, []);

  const currentTabIndex = useMemo(
    () => Math.max(0, TABS.findIndex((t) => t.id === activeTabId)),
    [activeTabId]
  );

  const currentTab = TABS[currentTabIndex] || TABS[0];

  const goToTab = useCallback(
    (nextTabId) => {
      const nextIdx = TABS.findIndex((t) => t.id === nextTabId);
      if (nextIdx < 0 || nextTabId === activeTabId) return;
      setDirection(nextIdx > currentTabIndex ? 1 : -1);
      setActiveTabId(nextTabId);
      sound.playPageTurn();
      if (typeof window !== 'undefined' && window.innerWidth <= 900 && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activeTabId, currentTabIndex, sound]
  );

  // Keyboard arrow navigation when notebook is open (desktop polish)
  useEffect(() => {
    if (!isOpen || editingEntryId) return undefined;
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' && currentTabIndex < TABS.length - 1) {
        goToTab(TABS[currentTabIndex + 1].id);
      } else if (e.key === 'ArrowLeft' && currentTabIndex > 0) {
        goToTab(TABS[currentTabIndex - 1].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, editingEntryId, currentTabIndex, goToTab]);

  const handleOpenNotebook = useCallback(() => {
    sound.playPageTurn();
    setIsOpen(true);
  }, [sound]);

  const handleCloseNotebook = useCallback(() => {
    sound.playPageTurn();
    setIsOpen(false);
  }, [sound]);

  const toggleOrigin = useCallback((id) => {
    setExpandedOriginIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const stats = useMemo(() => {
    const total = entries.length;
    const alaala = entries.filter((e) => e.stage === 'alaala').length;
    const plano = entries.filter((e) => e.stage === 'plano').length;
    return { total, alaala, plano };
  }, [entries]);

  const activeChapter = useMemo(
    () => CHAPTERS.find((ch) => ch.id === activeTabId) || null,
    [activeTabId]
  );

  const chapterStats = useMemo(() => {
    if (!activeChapter) return { total: 0, alaala: 0, plano: 0 };
    const items = entries.filter((e) => e.chapterId === activeChapter.id);
    return {
      total: items.length,
      alaala: items.filter((e) => e.stage === 'alaala').length,
      plano: items.filter((e) => e.stage === 'plano').length,
    };
  }, [entries, activeChapter]);

  const visibleChapterEntries = useMemo(() => {
    if (!activeChapter) return [];
    return entries.filter((entry) => {
      if (entry.chapterId !== activeChapter.id) return false;
      if (stageFilter !== 'all' && entry.stage !== stageFilter) return false;
      return true;
    });
  }, [entries, activeChapter, stageFilter]);

  const editingEntry = useMemo(
    () => entries.find((e) => e.id === editingEntryId) || null,
    [entries, editingEntryId]
  );

  const handleAddEntry = async (e) => {
    e.preventDefault();
    const clean = newTitle.trim();
    if (!clean || !activeChapter || adding) return;

    setAdding(true);
    const maxOrder = entries.reduce((max, item) => Math.max(max, item.order || 0), 0);
    const optimisticOrder = maxOrder + 1;

    try {
      const created = await createUnfinishedEntry({
        chapterId: activeChapter.id,
        title: clean,
        addedBy: activeAuthor,
        order: optimisticOrder,
      });
      setEntries((prev) => {
        if (prev.some((item) => item.id === created.id)) return prev;
        const next = sortEntries([...prev, created]);
        writeCachedEntries(next);
        return next;
      });
      setNewTitle('');
      sound.playSoftChime();
      showToast(`Naidagdag sa ${activeChapter.title}`);
    } catch {
      const fallback = {
        id: `local-${Date.now()}`,
        chapterId: activeChapter.id,
        title: clean,
        description: '',
        stage: 'pangarap',
        origin: 'new',
        addedBy: activeAuthor,
        updatedBy: activeAuthor,
        speaker: activeAuthor === 'chica' ? 'Chica' : 'Chico',
        sourceDate: '',
        sourceRef: 'Added directly in The Unfinished List',
        sourceQuote: '',
        relatedRegalo: null,
        order: optimisticOrder,
        memoryDate: '',
        memoryNote: '',
        photoUrl: '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setEntries((prev) => {
        const next = sortEntries([...prev, fallback]);
        writeCachedEntries(next);
        return next;
      });
      setNewTitle('');
      setSyncStatus('offline');
      showToast('Na-save muna sa device (offline mode).');
    } finally {
      setAdding(false);
    }
  };

  const handleQuickCycleStage = async (entry) => {
    const order = ['pangarap', 'plano', 'alaala'];
    const nextStage = order[(order.indexOf(entry.stage) + 1) % order.length];
    const nextMemoryDate =
      nextStage === 'alaala' && !entry.memoryDate
        ? new Date().toISOString().slice(0, 10)
        : entry.memoryDate;

    setEntries((prev) => {
      const next = prev.map((item) =>
        item.id === entry.id
          ? { ...item, stage: nextStage, memoryDate: nextMemoryDate, updatedBy: activeAuthor }
          : item
      );
      writeCachedEntries(next);
      return next;
    });

    sound.playSoftChime();
    showToast(`${STAGE_MAP[nextStage].label} — ${STAGE_MAP[nextStage].sublabel}`);

    try {
      await updateUnfinishedEntry(entry.id, {
        stage: nextStage,
        memoryDate: nextMemoryDate,
        updatedBy: activeAuthor,
      });
    } catch {
      setSyncStatus('offline');
    }
  };

  const handleSaveEntry = async (entryId, patch) => {
    setEntries((prev) => {
      const next = prev.map((item) =>
        item.id === entryId ? { ...item, ...patch, updatedAt: Date.now() } : item
      );
      writeCachedEntries(next);
      return next;
    });
    sound.playSoftChime();
    try {
      await updateUnfinishedEntry(entryId, patch);
      showToast('Na-update ang pahina ng notebook.');
    } catch {
      setSyncStatus('offline');
      showToast('Na-save sa device (offline mode).');
    }
  };

  const handleDeleteEntry = async (entryId) => {
    setEntries((prev) => {
      const next = prev.filter((item) => item.id !== entryId);
      writeCachedEntries(next);
      return next;
    });
    try {
      await removeUnfinishedEntry(entryId);
      showToast('Tinanggal sa listahan.');
    } catch {
      setSyncStatus('offline');
    }
  };

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !e.changedTouches?.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 64) return;
    if (dx < 0 && currentTabIndex < TABS.length - 1) {
      goToTab(TABS[currentTabIndex + 1].id);
    } else if (dx > 0 && currentTabIndex > 0) {
      goToTab(TABS[currentTabIndex - 1].id);
    }
  };

  const syncLabel =
    syncStatus === 'live'
      ? 'Live'
      : syncStatus === 'offline'
        ? 'Offline'
        : 'Syncing';

  const letterFirstHalf = DEDICATION_LETTER.paragraphs.slice(0, 5);
  const letterSecondHalf = DEDICATION_LETTER.paragraphs.slice(5);

  return (
    <MotionConfig reducedMotion="user">
      <div className={`ul-shell ${isOpen ? 'is-book-open' : ''}`}>
        <div className="ul-desk-pattern" aria-hidden="true" />

        {/* Single-row minimal desk header — never competes with the physical notebook */}
        <header className="ul-topbar">
          <Link to={libraryHref('/unfinished-list')} className="ul-back-link">
            <span aria-hidden="true">←</span> Library
          </Link>

          {isOpen && (
            <div className="ul-topbar-center">
              <strong className="ul-tray-count">
                {stats.alaala}/{stats.total} completed
              </strong>
              <div className="ul-author-pills" role="group" aria-label="Nagsusulat bilang">
                {AUTHORS.map((author) => (
                  <button
                    key={author.id}
                    type="button"
                    className={`ul-author-pill is-${author.id} ${activeAuthor === author.id ? 'is-active' : ''}`}
                    aria-pressed={activeAuthor === author.id}
                    onClick={() => handleSelectAuthor(author.id)}
                  >
                    {author.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="ul-topbar-controls">
            <span className={`ul-sync-pill is-${syncStatus}`} aria-live="polite" title={`Status: ${syncLabel}`}>
              <span className="ul-sync-dot" aria-hidden="true" />
              <span className="ul-sync-text">{syncLabel}</span>
            </span>

            <button
              type="button"
              className={`ul-audio-btn ${!sound.muted ? 'is-on' : ''}`}
              onClick={sound.toggleMute}
              aria-pressed={!sound.muted}
              aria-label={sound.muted ? 'Buksan ang ambient audio' : 'I-mute ang ambient audio'}
            >
              {sound.muted ? '🔇' : '♪'}
            </button>
          </div>
        </header>

        <main className="ul-stage">
          <AnimatePresence mode="wait">
            {!isOpen ? (
              <motion.section
                key="cover"
                className="ul-cover-scene"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, rotateY: -12 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="ul-book-closed" onClick={handleOpenNotebook}>
                  <div className="ul-book-spine" aria-hidden="true" />
                  <div className="ul-book-edges" aria-hidden="true" />
                  <div className="ul-book-ribbon" aria-hidden="true" />

                  <div className="ul-book-cover-face">
                    <div className="ul-cover-border">
                      <p className="ul-cover-couple">{NOTEBOOK_META.couple}</p>
                      <NotebookEmblem />
                      <h1 className="ul-cover-title">{NOTEBOOK_META.title}</h1>
                      <p className="ul-cover-tagline">{NOTEBOOK_META.coverTagline}</p>

                      <div className="ul-cover-divider" aria-hidden="true" />

                      <p className="ul-cover-subtitle">{NOTEBOOK_META.subtitle}</p>

                      <div className="ul-cover-footer">
                        <span>{NOTEBOOK_META.established}</span>
                        <span>{NOTEBOOK_META.occasion}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="ul-cover-cta-wrap">
                  <button type="button" className="ul-open-btn" onClick={handleOpenNotebook}>
                    Buksan ang Notebook <span aria-hidden="true">→</span>
                  </button>
                  <p className="ul-cover-hint">
                    Para kay Chica at Chico · Shared living journal
                  </p>
                </div>
              </motion.section>
            ) : (
              <motion.section
                key="notebook"
                className="ul-notebook-desk"
                initial={{ opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* MOBILE TOP PAPER TABS (protruding from top of pocket notebook) */}
                <nav className="ul-mobile-tabs" aria-label="Mga kabanata ng notebook">
                  {TABS.map((tab) => {
                    const active = activeTabId === tab.id;
                    const count =
                      tab.id !== 'opening' && tab.id !== 'letter'
                        ? entries.filter((e) => e.chapterId === tab.id).length
                        : null;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        className={`ul-divider-tab ${active ? 'is-active' : ''}`}
                        style={{ '--tab-tint': tab.tabTint, '--tab-accent': tab.accent }}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => goToTab(tab.id)}
                      >
                        <span className="ul-tab-no">{tab.number}</span>
                        <span className="ul-tab-label">{tab.short}</span>
                        {count !== null && <span className="ul-tab-count">{count}</span>}
                      </button>
                    );
                  })}
                </nav>

                {/* PHYSICAL OPEN HARDCOVER NOTEBOOK + DESKTOP RIGHT-EDGE INDEX TABS */}
                <div className="ul-book-assembly">
                  <div
                    className="ul-open-book-board"
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                  >
                    <div className="ul-page-stack-left" aria-hidden="true" />
                    <div className="ul-page-stack-right" aria-hidden="true" />
                    <div className="ul-open-ribbon" aria-hidden="true" />
                    <div className="ul-mobile-spine" aria-hidden="true" />

                    <div className="ul-paper-block">
                      {/* Center Sewn Binding Crease (Desktop) */}
                      <div className="ul-center-gutter" aria-hidden="true">
                        <span className="ul-stitch" />
                        <span className="ul-stitch" />
                        <span className="ul-stitch" />
                        <span className="ul-stitch" />
                        <span className="ul-stitch" />
                      </div>

                      <AnimatePresence mode="wait" custom={direction}>
                        {activeTabId === 'opening' && (
                          <motion.div
                            key="spread-opening"
                            className="ul-spread"
                            custom={direction}
                            variants={pageTurnVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                          >
                            {/* LEFT PAGE: Ex Libris, Origin Quote, Stages */}
                            <article className="ul-sheet ul-sheet-left">
                              <div className="ul-running-head">
                                <span>{NOTEBOOK_META.couple}</span>
                                <span>{NOTEBOOK_META.established}</span>
                              </div>

                              <div className="ul-sheet-scroll">
                                <p className="ul-page-eyebrow">EX LIBRIS · SAAN NAGSIMULA</p>
                                <h2 className="ul-hand-heading">The Unfinished List</h2>
                                <p className="ul-page-lead">{NOTEBOOK_META.gentleNote}</p>

                                <blockquote className="ul-origin-slip">
                                  <span className="ul-washi-tape is-top" aria-hidden="true" />
                                  <p className="ul-origin-quote">{NOTEBOOK_META.originQuote}</p>
                                  <footer>— Chico · {NOTEBOOK_META.originSource}</footer>
                                </blockquote>

                                <div className="ul-stage-legend">
                                  <h3 className="ul-section-script">Tatlong Yugto ng Bawat Pahina</h3>
                                  <div className="ul-stage-legend-list">
                                    {STAGES.map((st) => (
                                      <div key={st.id} className={`ul-legend-line is-${st.id}`}>
                                        <span className="ul-legend-dot" aria-hidden="true" />
                                        <div>
                                          <strong>{st.label}</strong>
                                          <span className="ul-legend-sub"> — {st.sublabel}</span>
                                          <p>{st.shortHint}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className="ul-sheet-foot">
                                <button
                                  type="button"
                                  className="ul-corner-link"
                                  onClick={handleCloseNotebook}
                                >
                                  ← Isara ang Cover
                                </button>
                                <span className="ul-folio">p. {currentTab.leftFolio}</span>
                              </div>
                            </article>

                            {/* RIGHT PAGE: Taped Nov 25 Quote + Table of Contents */}
                            <article className="ul-sheet ul-sheet-right">
                              <div className="ul-running-head">
                                <span>TABLE OF CONTENTS</span>
                                <span>SPECIAL 11:11</span>
                              </div>

                              <div className="ul-sheet-scroll">
                                <div className="ul-taped-note">
                                  <span className="ul-washi-tape is-corner-l" aria-hidden="true" />
                                  <span className="ul-washi-tape is-corner-r" aria-hidden="true" />
                                  <p className="ul-quote-meta">{OPENING_EXCHANGE.dateLabel}</p>
                                  <div className="ul-chat-line is-chico">
                                    <span className="ul-chat-who">Chico · {OPENING_EXCHANGE.chicoTime}</span>
                                    <p>{OPENING_EXCHANGE.chicoQuote}</p>
                                  </div>
                                  <div className="ul-chat-line is-chica">
                                    <span className="ul-chat-who">Chica · {OPENING_EXCHANGE.chicaTime}</span>
                                    <p>{OPENING_EXCHANGE.chicaQuote}</p>
                                  </div>
                                </div>

                                <div className="ul-toc-block">
                                  <h3 className="ul-section-script">Mga Kabanata</h3>
                                  <div className="ul-toc-ruled">
                                    {CHAPTERS.map((ch) => {
                                      const chItems = entries.filter((e) => e.chapterId === ch.id);
                                      const chDone = chItems.filter((e) => e.stage === 'alaala').length;
                                      return (
                                        <button
                                          key={ch.id}
                                          type="button"
                                          className="ul-toc-row"
                                          onClick={() => goToTab(ch.id)}
                                        >
                                          <span className="ul-toc-num" style={{ color: ch.accent }}>
                                            {ch.number}
                                          </span>
                                          <span className="ul-toc-titles">
                                            <strong>{ch.title}</strong>
                                            <span>{ch.tagalog}</span>
                                          </span>
                                          <span className="ul-toc-dots" aria-hidden="true" />
                                          <span className="ul-toc-stat">
                                            {chDone}/{chItems.length}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>

                                  <button
                                    type="button"
                                    className="ul-letter-jump"
                                    onClick={() => goToTab('letter')}
                                  >
                                    Buksan ang Dedication Letter · Para sa Ating Dalawa →
                                  </button>
                                </div>
                              </div>

                              <div className="ul-sheet-foot">
                                <span className="ul-folio">p. {currentTab.rightFolio}</span>
                                <button
                                  type="button"
                                  className="ul-corner-link is-next"
                                  onClick={() => goToTab(TABS[1].id)}
                                >
                                  Susunod →
                                </button>
                              </div>
                            </article>
                          </motion.div>
                        )}

                        {activeChapter && (
                          <motion.div
                            key={`spread-${activeChapter.id}`}
                            className="ul-spread ul-spread-chapter"
                            custom={direction}
                            variants={pageTurnVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                          >
                            {/* LEFT PAGE (Desktop): Chapter Plate, Progress, Filters, Write-in Line */}
                            <article className="ul-sheet ul-sheet-left ul-chapter-meta-sheet">
                              <div className="ul-running-head">
                                <span>CHAPTER {activeChapter.number}</span>
                                <span>{activeChapter.tagalog.toUpperCase()}</span>
                              </div>

                              <div className="ul-sheet-scroll">
                                <div className="ul-chapter-intro">
                                  <span
                                    className="ul-chapter-stamp"
                                    style={{ borderColor: activeChapter.accent, color: activeChapter.accent }}
                                  >
                                    Chapter {activeChapter.number}
                                  </span>
                                  <h2 className="ul-hand-heading">{activeChapter.title}</h2>
                                  <p className="ul-chapter-prompt">{activeChapter.prompt}</p>
                                </div>

                                <div className="ul-chapter-meter">
                                  <div className="ul-meter-row">
                                    <span>Chapter progress</span>
                                    <strong>
                                      {chapterStats.alaala} alaala · {chapterStats.plano} plano · {chapterStats.total} total
                                    </strong>
                                  </div>
                                  <div className="ul-progress-track" aria-hidden="true">
                                    <div
                                      className="ul-progress-fill"
                                      style={{
                                        width: `${chapterStats.total > 0 ? Math.round((chapterStats.alaala / chapterStats.total) * 100) : 0}%`,
                                      }}
                                    />
                                  </div>
                                </div>

                                <div className="ul-filter-section">
                                  <span className="ul-margin-label">Salain ang pahina:</span>
                                  <div className="ul-filter-pills" role="group" aria-label="Salain ayon sa yugto">
                                    <button
                                      type="button"
                                      className={`ul-filter-pill ${stageFilter === 'all' ? 'is-active' : ''}`}
                                      onClick={() => setStageFilter('all')}
                                    >
                                      Lahat
                                    </button>
                                    {STAGES.map((st) => (
                                      <button
                                        key={st.id}
                                        type="button"
                                        className={`ul-filter-pill is-${st.id} ${stageFilter === st.id ? 'is-active' : ''}`}
                                        onClick={() => setStageFilter(st.id)}
                                      >
                                        {st.label}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                <form className="ul-write-line-form" onSubmit={handleAddEntry}>
                                  <label htmlFor="ul-new-entry-input" className="ul-margin-label">
                                    Isulat dito ({activeAuthor === 'chica' ? 'ni Chica' : 'ni Chico'}):
                                  </label>
                                  <div className="ul-write-line-row">
                                    <input
                                      id="ul-new-entry-input"
                                      type="text"
                                      className="ul-ruled-input"
                                      value={newTitle}
                                      onChange={(e) => setNewTitle(e.target.value)}
                                      placeholder="A new experience to add together..."
                                      maxLength={180}
                                    />
                                    <button
                                      type="submit"
                                      className="ul-ink-submit"
                                      disabled={!newTitle.trim() || adding}
                                    >
                                      {adding ? '...' : 'Add'}
                                    </button>
                                  </div>
                                </form>

                                <p className="ul-margin-whisper">
                                  Tapikin ang bilog sa tabi ng entry para ilipat sa Pangarap → Plano → Alaala.
                                </p>
                              </div>

                              <div className="ul-sheet-foot">
                                <button
                                  type="button"
                                  className="ul-corner-link"
                                  onClick={() => goToTab(TABS[currentTabIndex - 1].id)}
                                >
                                  ← Nakaraan
                                </button>
                                <span className="ul-folio">p. {currentTab.leftFolio}</span>
                              </div>
                            </article>

                            {/* RIGHT PAGE: Ruled Notebook Paper with Handwritten Entries */}
                            <article className="ul-sheet ul-sheet-right ul-ruled-sheet">
                              <div className="ul-running-head">
                                <span>{activeChapter.title.toUpperCase()}</span>
                                <span>{visibleChapterEntries.length} ENTRIES</span>
                              </div>

                              <div className="ul-sheet-scroll">
                                <ul className="ul-ruled-entries">
                                  {visibleChapterEntries.length === 0 ? (
                                    <li className="ul-empty-line">
                                      Wala pang nakasulat sa yugtong ito. May blank space pa rito para sa susunod nating maisip.
                                    </li>
                                  ) : (
                                    visibleChapterEntries.map((entry) => {
                                      const stageMeta = STAGE_MAP[entry.stage] || STAGE_MAP.pangarap;
                                      const originMeta = ORIGIN_MAP[entry.origin] || ORIGIN_MAP.new;
                                      const hasOriginQuote = Boolean(entry.sourceQuote);
                                      const originOpen = Boolean(expandedOriginIds[entry.id]);

                                      return (
                                        <li key={entry.id} className={`ul-line-entry is-${entry.stage}`}>
                                          <button
                                            type="button"
                                            className={`ul-ink-check is-${entry.stage}`}
                                            onClick={() => handleQuickCycleStage(entry)}
                                            title={`Palitan ang yugto (ngayon: ${stageMeta.label})`}
                                            aria-label={`${entry.title} — ${stageMeta.label}. Pindutin para ilipat sa susunod na yugto.`}
                                          >
                                            <StageIcon stage={entry.stage} />
                                          </button>

                                          <div className="ul-line-content">
                                            <h3 className="ul-entry-title">{entry.title}</h3>
                                            {entry.description && (
                                              <p className="ul-entry-desc">{entry.description}</p>
                                            )}

                                            <div className="ul-entry-meta">
                                              <span className={`ul-stage-stamp is-${entry.stage}`}>
                                                {stageMeta.label}
                                              </span>
                                              <span className={`ul-origin-stamp is-${entry.origin}`}>
                                                {originMeta.short}
                                              </span>
                                              <span className={`ul-author-ink is-${entry.addedBy}`}>
                                                {entry.addedBy === 'chica' ? 'ni Chica' : 'ni Chico'}
                                              </span>
                                              {entry.memoryDate && (
                                                <span className="ul-date-ink">
                                                  {formatDisplayDate(entry.memoryDate)}
                                                </span>
                                              )}
                                            </div>

                                            {(entry.memoryNote || entry.photoUrl) && (
                                              <div className="ul-memory-scrap">
                                                {entry.photoUrl && (
                                                  <figure className="ul-polaroid">
                                                    <span className="ul-washi-tape is-mini" aria-hidden="true" />
                                                    <img src={entry.photoUrl} alt={entry.title} loading="lazy" />
                                                    {entry.memoryDate && (
                                                      <figcaption>{formatDisplayDate(entry.memoryDate)}</figcaption>
                                                    )}
                                                  </figure>
                                                )}
                                                {entry.memoryNote && (
                                                  <p className="ul-memory-note">“{entry.memoryNote}”</p>
                                                )}
                                              </div>
                                            )}

                                            <div className="ul-entry-actions">
                                              {hasOriginQuote && (
                                                <button
                                                  type="button"
                                                  className={`ul-where-link ${originOpen ? 'is-open' : ''}`}
                                                  aria-expanded={originOpen}
                                                  onClick={() => toggleOrigin(entry.id)}
                                                >
                                                  {originOpen ? 'Itago ang pinagmulan' : 'Where it began · Saan nagsimula'}
                                                </button>
                                              )}

                                              <button
                                                type="button"
                                                className="ul-edit-link"
                                                onClick={() => setEditingEntryId(entry.id)}
                                              >
                                                {entry.stage === 'alaala' ? 'I-edit ang alaala' : 'Plano / Alaala'}
                                              </button>
                                            </div>

                                            <AnimatePresence initial={false}>
                                              {hasOriginQuote && originOpen && (
                                                <motion.div
                                                  className="ul-where-drawer"
                                                  initial={{ opacity: 0, height: 0 }}
                                                  animate={{ opacity: 1, height: 'auto' }}
                                                  exit={{ opacity: 0, height: 0 }}
                                                  transition={{ duration: 0.22 }}
                                                >
                                                  <div className="ul-sticky-slip">
                                                    <div className="ul-where-meta">
                                                      <span>{entry.sourceDate}</span>
                                                      <span>·</span>
                                                      <span>{entry.sourceRef}</span>
                                                      {entry.speaker && (
                                                        <>
                                                          <span>·</span>
                                                          <span>{entry.speaker}</span>
                                                        </>
                                                      )}
                                                    </div>
                                                    <p className="ul-where-quote">{entry.sourceQuote}</p>
                                                    {entry.relatedRegalo && (
                                                      <Link to={entry.relatedRegalo.href} className="ul-related-link">
                                                        Kaugnay na Regalo: {entry.relatedRegalo.label} →
                                                      </Link>
                                                    )}
                                                  </div>
                                                </motion.div>
                                              )}
                                            </AnimatePresence>
                                          </div>
                                        </li>
                                      );
                                    })
                                  )}
                                </ul>

                                <div className="ul-blank-lines" aria-hidden="true">
                                  <span />
                                  <span />
                                </div>
                              </div>

                              <div className="ul-sheet-foot">
                                <span className="ul-folio">p. {currentTab.rightFolio}</span>
                                <button
                                  type="button"
                                  className="ul-corner-link is-next"
                                  onClick={() => goToTab(TABS[currentTabIndex + 1].id)}
                                >
                                  Susunod →
                                </button>
                              </div>
                            </article>
                          </motion.div>
                        )}

                        {activeTabId === 'letter' && (
                          <motion.div
                            key="spread-letter"
                            className="ul-spread ul-spread-letter"
                            custom={direction}
                            variants={pageTurnVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                          >
                            {/* LEFT LETTER PAGE */}
                            <article className="ul-sheet ul-sheet-left ul-letter-page">
                              <div className="ul-running-head">
                                <span>DEDICATION LETTER</span>
                                <span>DECEMBER 9, 2026</span>
                              </div>

                              <div className="ul-sheet-scroll">
                                <p className="ul-page-eyebrow">{DEDICATION_LETTER.eyebrow}</p>
                                <h2 className="ul-letter-salutation">{DEDICATION_LETTER.salutation}</h2>

                                <div className="ul-letter-body">
                                  {letterFirstHalf.map((para, idx) => (
                                    <p key={idx}>{para}</p>
                                  ))}
                                </div>
                              </div>

                              <div className="ul-sheet-foot">
                                <button
                                  type="button"
                                  className="ul-corner-link"
                                  onClick={() => goToTab(TABS[currentTabIndex - 1].id)}
                                >
                                  ← Nakaraan
                                </button>
                                <span className="ul-folio">p. {currentTab.leftFolio}</span>
                              </div>
                            </article>

                            {/* RIGHT LETTER PAGE */}
                            <article className="ul-sheet ul-sheet-right ul-letter-page">
                              <div className="ul-running-head">
                                <span>PARA SA ATING DALAWA</span>
                                <span>11:11 PM</span>
                              </div>

                              <div className="ul-sheet-scroll">
                                <div className="ul-letter-body">
                                  {letterSecondHalf.map((para, idx) => (
                                    <p key={idx}>{para}</p>
                                  ))}
                                </div>

                                <div className="ul-letter-closing">
                                  {DEDICATION_LETTER.closing.map((line, idx) => (
                                    <p key={idx}>{line}</p>
                                  ))}
                                </div>

                                <p className="ul-letter-sign">{DEDICATION_LETTER.signature}</p>
                              </div>

                              <div className="ul-sheet-foot">
                                <span className="ul-folio">p. {currentTab.rightFolio}</span>
                                <button
                                  type="button"
                                  className="ul-corner-link is-next"
                                  onClick={handleCloseNotebook}
                                >
                                  Isara ang Cover ✓
                                </button>
                              </div>
                            </article>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* DESKTOP PHYSICAL SIDE INDEX TABS PROTRUDING FROM RIGHT BOOK EDGE */}
                  <aside className="ul-side-tabs" aria-label="Book index tabs">
                    {TABS.map((tab) => {
                      const active = activeTabId === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          className={`ul-side-tab ${active ? 'is-active' : ''}`}
                          style={{ '--tab-tint': tab.tabTint, '--tab-accent': tab.accent }}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => goToTab(tab.id)}
                          title={`${tab.number} · ${tab.short}`}
                        >
                          <span className="ul-side-tab-no">{tab.number}</span>
                          <span className="ul-side-tab-name">{tab.sideLabel}</span>
                        </button>
                      );
                    })}
                  </aside>
                </div>

                {/* MOBILE HANDHELD BOTTOM BOOK-EDGE PAGER */}
                <footer className="ul-mobile-pager">
                  <button
                    type="button"
                    className="ul-turn-btn"
                    disabled={currentTabIndex === 0}
                    onClick={() => goToTab(TABS[currentTabIndex - 1].id)}
                  >
                    ← Prev
                  </button>

                  <button
                    type="button"
                    className="ul-close-book-btn"
                    onClick={handleCloseNotebook}
                  >
                    Cover · p. {currentTab.rightFolio}
                  </button>

                  <button
                    type="button"
                    className="ul-turn-btn"
                    disabled={currentTabIndex === TABS.length - 1}
                    onClick={() => goToTab(TABS[currentTabIndex + 1].id)}
                  >
                    Next →
                  </button>
                </footer>
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        <AnimatePresence>
          {editingEntry && (
            <EntryEditorModal
              entry={editingEntry}
              activeAuthor={activeAuthor}
              onClose={() => setEditingEntryId(null)}
              onSave={handleSaveEntry}
              onDelete={handleDeleteEntry}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {toast && (
            <motion.div
              className="ul-toast"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
