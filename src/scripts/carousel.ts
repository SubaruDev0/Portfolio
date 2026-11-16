import { $, $$ } from './dom';
import { isAnyModalOpen } from './modals';

/**
 * Certificates carousel: endless auto-scroll with pause, prev/next and
 * drag-with-momentum. The track holds four copies of the certificate set and
 * the offset wraps by one set width, so the loop is seamless.
 */

const AUTO_SPEED = -60; // px per second
const COPIES = 4;
const DRAG_THRESHOLD = 5; // px before a press counts as a drag (suppresses the click)
const STEP_DURATION_MS = 450;
const MOMENTUM_TIME_CONSTANT_MS = 200;
const MOMENTUM_POWER = 0.8;

export function initCarousel(): void {
  const container = $('[data-carousel]');
  const track = $('[data-carousel-track]');
  if (!container || !track) return;

  const originals = $$('[data-carousel-item]', track);
  if (originals.length === 0) return;

  // The server renders one set; the remaining copies are clones (inert to assistive tech).
  for (let copy = 1; copy < COPIES; copy++) {
    for (const item of originals) {
      const clone = item.cloneNode(true) as HTMLElement;
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelector<HTMLElement>('[tabindex]')?.setAttribute('tabindex', '-1');
      track.append(clone);
    }
  }

  let setWidth = 0;
  let x = 0;
  let paused = false;
  let inView = true;
  let dragging = false;
  let lastFrame = 0;
  /** Active eased movement (arrow step or drag momentum). */
  let glide: { from: number; delta: number; start: number; duration: number; ease: (t: number) => number } | null = null;

  const measure = (): void => {
    const first = originals[0]!;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    setWidth = (first.offsetWidth + gap) * originals.length;
  };

  const apply = (): void => {
    // Keep the offset inside [-2 sets, -0.5 set) so there is always content on both sides.
    if (setWidth > 0) {
      while (x <= -setWidth * 2) {
        x += setWidth;
        if (glide) glide.from += setWidth;
      }
      while (x >= -setWidth / 2) {
        x -= setWidth;
        if (glide) glide.from -= setWidth;
      }
    }
    track.style.transform = `translate3d(${x}px, 0, 0)`;
  };

  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
  const easeOutExpo = (t: number) => 1 - Math.exp(-5 * t);

  const startGlide = (delta: number, duration: number, ease: (t: number) => number): void => {
    glide = { from: x, delta, start: performance.now(), duration, ease };
  };

  const frame = (now: number): void => {
    const delta = lastFrame ? Math.min(now - lastFrame, 100) : 0;
    lastFrame = now;

    if (glide) {
      const progress = Math.min((now - glide.start) / glide.duration, 1);
      x = glide.from + glide.delta * glide.ease(progress);
      if (progress >= 1) glide = null;
      apply();
    } else if (!paused && !dragging && inView && !isAnyModalOpen()) {
      x += AUTO_SPEED * (delta / 1000);
      apply();
    }

    requestAnimationFrame(frame);
  };

  // Step size matches the previous implementation: one card (340px on small screens).
  const stepSize = () => (window.innerWidth < 768 ? 340 : 420);
  $('[data-carousel-prev]')?.addEventListener('click', () => startGlide(stepSize(), STEP_DURATION_MS, easeOutCubic));
  $('[data-carousel-next]')?.addEventListener('click', () => startGlide(-stepSize(), STEP_DURATION_MS, easeOutCubic));

  const toggle = $('[data-carousel-toggle]');
  toggle?.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-pressed', String(paused));
  });

  // Drag with momentum
  let pointerId: number | null = null;
  let startPointerX = 0;
  let startX = 0;
  let lastPointerX = 0;
  let lastPointerTime = 0;
  let velocity = 0; // px per ms

  container.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerId = event.pointerId;
    startPointerX = lastPointerX = event.clientX;
    lastPointerTime = event.timeStamp;
    startX = x;
    velocity = 0;
  });

  container.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return;
    const distance = event.clientX - startPointerX;

    if (!dragging) {
      if (Math.abs(distance) < DRAG_THRESHOLD) return;
      dragging = true;
      glide = null;
      container.dataset.dragging = 'true';
      container.setPointerCapture(event.pointerId);
    }

    const elapsed = event.timeStamp - lastPointerTime;
    if (elapsed > 0) velocity = (event.clientX - lastPointerX) / elapsed;
    lastPointerX = event.clientX;
    lastPointerTime = event.timeStamp;

    // Re-anchor when the offset wraps so the drag stays continuous.
    const before = startX + distance;
    x = before;
    apply();
    startX += x - before;
  });

  const endDrag = (event: PointerEvent): void => {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    if (!dragging) return;

    dragging = false;
    if (container.hasPointerCapture(event.pointerId)) container.releasePointerCapture(event.pointerId);

    const throwDistance = velocity * MOMENTUM_TIME_CONSTANT_MS * MOMENTUM_POWER;
    if (Math.abs(throwDistance) > 1) startGlide(throwDistance, MOMENTUM_TIME_CONSTANT_MS * 4, easeOutExpo);

    // Short delay so the click that ends the drag does not open a certificate.
    setTimeout(() => delete container.dataset.dragging, 50);
  };
  container.addEventListener('pointerup', endDrag);
  container.addEventListener('pointercancel', endDrag);

  // Do not burn frames while the carousel is off screen.
  new IntersectionObserver(([entry]) => (inView = entry?.isIntersecting ?? true)).observe(container);

  window.addEventListener('resize', () => {
    const previous = setWidth;
    measure();
    if (previous > 0 && setWidth !== previous) x = (x / previous) * setWidth;
    apply();
  });

  measure();
  x = -setWidth;
  apply();
  requestAnimationFrame(frame);
}
