'use client';

/**
 * Atomic coordinator for downward-only sticky catch sections on the CDMO page.
 *
 * - Scrolling DOWN: every upcoming CDMO section keeps its CSS sticky runway so
 *   each section gently catches at top=136px (40px below header).
 * - Scrolling UP (mouse wheel / trackpad / keyboard / touch): all CDMO runways
 *   collapse synchronously in a single frame with exact pixel-anchored scroll
 *   compensation (0px visual jump), letting the user glide smoothly upward with
 *   zero sticky catch.
 */

export interface CdmoCatchEntry {
  id: string;
  getRunway: () => HTMLElement | null;
  getSticky: () => HTMLElement | null;
  getStickyTop: () => number;
  /** Minimum runway.getBoundingClientRect().top required before re-expanding full scroll animation on downward scroll */
  getReexpandMinTop?: () => number;
  /** Optional sticky-catch mode when scrolling down while the revealed content is already visible above getReexpandMinTop */
  applyCatchMode?: () => void;
  /** Optional check for whether entry is already in full expanded mode (vs lightweight catch/collapsed) */
  isFullMode?: () => boolean;
  applyMode: (expanded: boolean) => void;
  isExpanded: () => boolean;
}

const entries = new Map<string, CdmoCatchEntry>();
let currentDirection: 'down' | 'up' = 'down';
let navLockUntil = 0;
let listenersAttached = false;
let lastTouchY: number | null = null;

function getSortedEntries(): CdmoCatchEntry[] {
  return Array.from(entries.values())
    .filter((entry) => entry.getRunway() && entry.getSticky())
    .sort((a, b) => {
      const elA = a.getRunway();
      const elB = b.getRunway();
      if (!elA || !elB || elA === elB) return 0;
      const pos = elA.compareDocumentPosition(elB);
      if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
      if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
      return 0;
    });
}

/** Pick the topmost visible sticky section (or footer/last section) to lock to 0px visual shift */
function pickViewportAnchor(sorted: CdmoCatchEntry[]): HTMLElement | null {
  for (const entry of sorted) {
    const sticky = entry.getSticky();
    if (!sticky) continue;
    const rect = sticky.getBoundingClientRect();
    if (rect.bottom > 104) {
      return sticky;
    }
  }
  const footer = document.querySelector('footer');
  if (footer instanceof HTMLElement) {
    return footer;
  }
  const last = sorted[sorted.length - 1];
  return last?.getSticky() ?? null;
}

function collapseAllForUpwardScroll() {
  const sorted = getSortedEntries();
  if (sorted.length === 0) {
    currentDirection = 'up';
    return;
  }

  const anyExpanded = sorted.some((entry) => entry.isExpanded());
  currentDirection = 'up';
  if (!anyExpanded) return;

  const anchor = pickViewportAnchor(sorted);
  const beforeTop = anchor ? anchor.getBoundingClientRect().top : 0;

  // Collapse every registered CDMO runway in one synchronous pass
  for (const entry of sorted) {
    if (entry.isExpanded()) {
      entry.applyMode(false);
    }
  }

  if (anchor) {
    const afterTop = anchor.getBoundingClientRect().top;
    const delta = afterTop - beforeTop;
    if (Math.abs(delta) > 0.5) {
      window.scrollTo({
        top: Math.max(0, window.scrollY + delta),
        behavior: 'instant',
      });
    }
  }
}

function restoreUpcomingForDownwardScroll() {
  const sorted = getSortedEntries();
  currentDirection = 'down';
  if (sorted.length === 0) return;

  // Only re-expand sections whose runway top is still at/below its re-expand threshold,
  // guaranteeing 0px jump for content currently at or above the sticky catch line.
  for (const entry of sorted) {
    if (entry.isExpanded()) continue;
    const runway = entry.getRunway();
    if (!runway) continue;
    const top = runway.getBoundingClientRect().top;
    const stickyMinTop = entry.getStickyTop() - 4;
    const fullMinTop = entry.getReexpandMinTop
      ? entry.getReexpandMinTop()
      : stickyMinTop;
    if (top >= fullMinTop) {
      entry.applyMode(true);
    } else if (entry.applyCatchMode && top >= stickyMinTop) {
      entry.applyCatchMode();
    }
  }
}

function resetAllAtTop() {
  const sorted = getSortedEntries();
  if (sorted.length === 0) return;

  currentDirection = 'down';
  for (const entry of sorted) {
    const isFull = entry.isFullMode ? entry.isFullMode() : entry.isExpanded();
    if (!isFull) {
      entry.applyMode(true);
    }
  }
}

function handleScroll() {
  if (Date.now() < navLockUntil) return;
  if (window.scrollY <= 4) {
    resetAllAtTop();
  }
}

function handleWheel(e: WheelEvent) {
  if (Date.now() < navLockUntil) return;
  if (Math.abs(e.deltaY) < 2) return;
  if (e.deltaY < 0) {
    // Already at the very top of the page: keep sections ready for fresh downward scroll
    if (window.scrollY <= 4) {
      resetAllAtTop();
      return;
    }
    collapseAllForUpwardScroll();
  } else {
    restoreUpcomingForDownwardScroll();
  }
}

function handleKeyDown(e: KeyboardEvent) {
  if (Date.now() < navLockUntil) return;
  const target = e.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  ) {
    return;
  }

  if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Home') {
    collapseAllForUpwardScroll();
  } else if (
    e.key === 'ArrowDown' ||
    e.key === 'PageDown' ||
    e.key === 'End' ||
    (e.key === ' ' && !e.shiftKey)
  ) {
    restoreUpcomingForDownwardScroll();
  } else if (e.key === ' ' && e.shiftKey) {
    collapseAllForUpwardScroll();
  }
}

function handleTouchStart(e: TouchEvent) {
  lastTouchY = e.touches[0]?.clientY ?? null;
}

function handleTouchMove(e: TouchEvent) {
  if (Date.now() < navLockUntil) return;
  const y = e.touches[0]?.clientY;
  if (y == null || lastTouchY == null) return;
  const dy = y - lastTouchY;
  if (Math.abs(dy) < 4) return;
  lastTouchY = y;
  // Finger dragging DOWN scrolls the page UP
  if (dy > 0) {
    collapseAllForUpwardScroll();
  } else {
    restoreUpcomingForDownwardScroll();
  }
}

function attachListeners() {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('wheel', handleWheel, { passive: true });
  window.addEventListener('keydown', handleKeyDown, { passive: true });
  window.addEventListener('touchstart', handleTouchStart, { passive: true });
  window.addEventListener('touchmove', handleTouchMove, { passive: true });
}

function detachListenersIfEmpty() {
  if (!listenersAttached || entries.size > 0 || typeof window === 'undefined') return;
  listenersAttached = false;
  window.removeEventListener('scroll', handleScroll);
  window.removeEventListener('wheel', handleWheel);
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('touchstart', handleTouchStart);
  window.removeEventListener('touchmove', handleTouchMove);
  currentDirection = 'down';
}

export function registerCdmoCatch(entry: CdmoCatchEntry): () => void {
  entries.set(entry.id, entry);
  attachListeners();

  // Sync newly registered entry to current direction
  if (currentDirection === 'up') {
    entry.applyMode(false);
  }

  return () => {
    entries.delete(entry.id);
    detachListenersIfEmpty();
  };
}

export function getCdmoScrollDirection(): 'down' | 'up' {
  return currentDirection;
}

/**
 * Called by CdmoScrollNav right before programmatic smooth scrolling to a dot section:
 * restores all CDMO runways (with 0px anchor jump) and locks direction-switching briefly
 * so the smooth scroll lands cleanly at the exact sticky catch position.
 */
export function prepareCdmoForNavScroll(lockMs = 900): void {
  navLockUntil = Date.now() + lockMs;
  currentDirection = 'down';

  const sorted = getSortedEntries();
  if (sorted.length === 0) return;

  const anyCollapsed = sorted.some((entry) => !entry.isExpanded());
  if (!anyCollapsed) return;

  const anchor = pickViewportAnchor(sorted);
  const beforeTop = anchor ? anchor.getBoundingClientRect().top : 0;

  for (const entry of sorted) {
    if (!entry.isExpanded()) {
      entry.applyMode(true);
    }
  }

  if (anchor) {
    const afterTop = anchor.getBoundingClientRect().top;
    const delta = afterTop - beforeTop;
    if (Math.abs(delta) > 0.5) {
      window.scrollTo({
        top: Math.max(0, window.scrollY + delta),
        behavior: 'instant',
      });
    }
  }
}
