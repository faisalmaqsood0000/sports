// Slow & smooth scrolling engine (wheel + programmatic scroll)
// Uses compositor-safe RAF interpolation and respects prefers-reduced-motion.

let activeWheelTargetY = 0;
let activeWheelCurrentY = 0;
let wheelRafId: number | null = null;
let programmaticRafId: number | null = null;
let isInternalScrollUpdate = false;

const clampY = (y: number): number => {
  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.max(0, Math.min(y, maxY));
};

const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const hasScrollableAncestor = (target: EventTarget | null, deltaY: number): boolean => {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.dataset.nativeScroll === 'true') return true;
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollable = overflowY === 'auto' || overflowY === 'scroll';
    if (isScrollable && el.scrollHeight > el.clientHeight + 1) {
      const atTop = el.scrollTop <= 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
};

export const cancelProgrammaticScroll = () => {
  if (programmaticRafId !== null) {
    cancelAnimationFrame(programmaticRafId);
    programmaticRafId = null;
  }
};

export const syncScrollPosition = (y?: number) => {
  const pos = y !== undefined ? clampY(y) : window.scrollY;
  activeWheelCurrentY = pos;
  activeWheelTargetY = pos;
};

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const smoothScrollTo = (targetY: number, duration = 1050) => {
  const clampedTarget = clampY(targetY);

  if (prefersReducedMotion() || duration <= 0) {
    cancelProgrammaticScroll();
    if (wheelRafId !== null) {
      cancelAnimationFrame(wheelRafId);
      wheelRafId = null;
    }
    window.scrollTo({ top: clampedTarget, behavior: 'auto' });
    syncScrollPosition(clampedTarget);
    return;
  }

  // Stop any running wheel momentum so programmatic scroll takes clean control
  if (wheelRafId !== null) {
    cancelAnimationFrame(wheelRafId);
    wheelRafId = null;
  }
  cancelProgrammaticScroll();

  const startY = window.scrollY;
  const distance = clampedTarget - startY;

  if (Math.abs(distance) < 1) {
    syncScrollPosition(clampedTarget);
    return;
  }

  const startTime = performance.now();

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeInOutCubic(progress);
    const nextY = startY + distance * eased;

    isInternalScrollUpdate = true;
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    syncScrollPosition(nextY);
    isInternalScrollUpdate = false;

    if (progress < 1) {
      programmaticRafId = requestAnimationFrame(step);
    } else {
      programmaticRafId = null;
      syncScrollPosition(clampedTarget);
    }
  };

  programmaticRafId = requestAnimationFrame(step);
};

export const smoothScrollToTop = (duration = 850) => {
  smoothScrollTo(0, duration);
};

export const smoothScrollToId = (elementId: string, offset = 92, duration = 1150) => {
  const el = document.getElementById(elementId);
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const targetY = rect.top + window.scrollY - offset;
  smoothScrollTo(targetY, duration);
};

export const initSmoothWheelScroll = (): (() => void) => {
  syncScrollPosition();

  // Subtle, slower wheel multiplier & gentle lerp for calm, silky scrolling
  const SPEED_MULTIPLIER = 0.58;
  const LERP_EASE = 0.068;

  const animateWheel = () => {
    const diff = activeWheelTargetY - activeWheelCurrentY;

    if (Math.abs(diff) < 0.35) {
      activeWheelCurrentY = activeWheelTargetY;
      isInternalScrollUpdate = true;
      window.scrollTo({ top: activeWheelCurrentY, behavior: 'instant' as ScrollBehavior });
      isInternalScrollUpdate = false;
      wheelRafId = null;
      return;
    }

    activeWheelCurrentY += diff * LERP_EASE;
    isInternalScrollUpdate = true;
    window.scrollTo({ top: activeWheelCurrentY, behavior: 'instant' as ScrollBehavior });
    isInternalScrollUpdate = false;

    wheelRafId = requestAnimationFrame(animateWheel);
  };

  const handleWheel = (e: WheelEvent) => {
    if (prefersReducedMotion()) return;
    if (e.ctrlKey || e.metaKey) return;
    if (document.body.dataset.scrollLocked === 'true') return;

    let delta = e.deltaY;
    if (e.deltaMode === 1) delta *= 18;
    else if (e.deltaMode === 2) delta *= window.innerHeight * 0.85;

    if (Math.abs(delta) < 0.1) return;
    if (hasScrollableAncestor(e.target, delta)) return;

    e.preventDefault();
    cancelProgrammaticScroll();

    if (wheelRafId === null) {
      activeWheelCurrentY = window.scrollY;
      activeWheelTargetY = window.scrollY;
    }

    // Cap extreme single-frame wheel bursts while keeping responsive momentum
    const cappedDelta = Math.max(-180, Math.min(180, delta));
    activeWheelTargetY = clampY(activeWheelTargetY + cappedDelta * SPEED_MULTIPLIER);

    if (wheelRafId === null) {
      wheelRafId = requestAnimationFrame(animateWheel);
    }
  };

  const handleNativeScroll = () => {
    if (isInternalScrollUpdate) return;
    if (wheelRafId === null && programmaticRafId === null) {
      syncScrollPosition();
    }
  };

  const handleResize = () => {
    activeWheelTargetY = clampY(activeWheelTargetY);
    activeWheelCurrentY = clampY(activeWheelCurrentY);
  };

  window.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('scroll', handleNativeScroll, { passive: true });
  window.addEventListener('resize', handleResize, { passive: true });

  return () => {
    window.removeEventListener('wheel', handleWheel);
    window.removeEventListener('scroll', handleNativeScroll);
    window.removeEventListener('resize', handleResize);
    if (wheelRafId !== null) cancelAnimationFrame(wheelRafId);
    cancelProgrammaticScroll();
  };
};
