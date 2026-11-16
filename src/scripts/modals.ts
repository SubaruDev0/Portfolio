import { $, $$ } from './dom';

/**
 * Modals built on native <dialog> elements: project, certificate, CV and
 * contact. Project/certificate content is cloned from inert <template>
 * elements so nothing inside them loads until the modal is opened.
 */

const CLOSE_ANIMATION_MS = 150;
const openDialogs = new Set<HTMLDialogElement>();

export const isAnyModalOpen = (): boolean => openDialogs.size > 0;

/** Locks page scroll while any modal is open (same properties the React version set). */
function syncScrollLock(): void {
  const locked = isAnyModalOpen();
  const { documentElement: html, body } = document;
  html.style.overflow = locked ? 'hidden' : '';
  body.style.overflow = locked ? 'hidden' : '';
  body.style.touchAction = locked ? 'none' : '';
  body.style.overscrollBehavior = locked ? 'none' : '';
}

function openDialog(dialog: HTMLDialogElement): void {
  if (dialog.open) return;
  dialog.classList.remove('is-closing');
  dialog.showModal();
  openDialogs.add(dialog);
  syncScrollLock();
}

function closeDialog(dialog: HTMLDialogElement, animate = false): void {
  if (!dialog.open) return;
  const finish = () => {
    dialog.classList.remove('is-closing');
    dialog.close();
  };
  if (animate) {
    dialog.classList.add('is-closing');
    setTimeout(finish, CLOSE_ANIMATION_MS);
  } else {
    finish();
  }
}

function getDialog(name: string): HTMLDialogElement | null {
  return $<HTMLDialogElement>(`dialog[data-modal="${name}"]`);
}

/** Fills a shared dialog from the template of the selected item, then opens it. */
function openFromTemplate(dialogName: string, templateSelector: string): HTMLDialogElement | null {
  const dialog = getDialog(dialogName);
  const template = document.querySelector<HTMLTemplateElement>(templateSelector);
  if (!dialog || !template) return null;
  dialog.replaceChildren(template.content.cloneNode(true));
  openDialog(dialog);
  return dialog;
}

// ── Project modal: gallery, lightbox and collapsible description ─────────────

function initProjectModalContent(dialog: HTMLDialogElement): void {
  const root = $('[data-gallery]', dialog);
  if (!root) return;

  const images = JSON.parse(root.dataset.gallery ?? '[]') as string[];
  const mainImage = $<HTMLImageElement>('[data-gallery-main]', dialog);
  const thumbs = $$('[data-gallery-thumb]', dialog);
  let current = 0;
  let lightbox: HTMLElement | null = null;

  const show = (index: number): void => {
    if (images.length === 0) return;
    current = (index + images.length) % images.length;
    if (mainImage) mainImage.src = images[current]!;
    thumbs.forEach((thumb, i) => thumb.setAttribute('aria-pressed', String(i === current)));
    if (lightbox) renderLightboxImage();
  };

  const renderLightboxImage = (): void => {
    if (!lightbox) return;
    const slot = $('[data-lightbox-slot]', lightbox)!;
    const image = document.createElement('img');
    image.src = images[current]!;
    image.alt = `Gallery image ${current + 1}`;
    image.decoding = 'async';
    image.className = 'absolute inset-0 w-full h-full object-contain rounded-xl shadow-2xl animate-lightbox-in';
    slot.replaceChildren(image);
    $('[data-lightbox-counter]', lightbox)!.textContent = `${current + 1} / ${images.length}`;
  };

  const closeLightbox = (): void => {
    lightbox?.remove();
    lightbox = null;
  };

  const openLightbox = (): void => {
    if (lightbox || images.length === 0) return;
    lightbox = document.createElement('div');
    lightbox.className =
      'fixed inset-0 z-[700] flex items-center justify-center bg-black/95 backdrop-blur-2xl p-4 animate-fade-in animate-duration-300';
    lightbox.innerHTML = LIGHTBOX_MARKUP;
    lightbox.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      if (target.closest('[data-lightbox-prev]')) show(current - 1);
      else if (target.closest('[data-lightbox-next]')) show(current + 1);
      else if (!target.closest('[data-lightbox-stage]') || target.closest('[data-lightbox-close]')) closeLightbox();
    });
    dialog.append(lightbox);
    renderLightboxImage();
  };

  thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => show(i)));
  $('[data-open-lightbox]', dialog)?.addEventListener('click', openLightbox);

  // Keyboard: arrows move through the gallery; Escape closes the lightbox first.
  const onKeyDown = (event: KeyboardEvent): void => {
    if (!lightbox) return;
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  };
  const onCancel = (event: Event): void => {
    if (!lightbox) return;
    event.preventDefault();
    closeLightbox();
  };
  dialog.addEventListener('keydown', onKeyDown);
  dialog.addEventListener('cancel', onCancel);
  dialog.addEventListener(
    'close',
    () => {
      dialog.removeEventListener('keydown', onKeyDown);
      dialog.removeEventListener('cancel', onCancel);
    },
    { once: true },
  );

  // Long descriptions start collapsed.
  const description = $('[data-description]', dialog);
  const toggle = $('[data-toggle-description]', dialog);
  toggle?.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(expanded));
    if (description) description.dataset.expanded = String(expanded);
  });
}

/** Icons reference the page sprite (src/components/IconSprite.astro). */
const icon = (name: string) =>
  `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

const LIGHTBOX_MARKUP = `
  <button type="button" data-lightbox-close aria-label="Close" class="absolute top-8 right-8 text-white/50 hover:text-white transition-colors p-2">${icon('x')}</button>
  <div data-lightbox-stage class="relative w-full h-full flex items-center justify-center max-w-7xl">
    <button type="button" data-lightbox-prev aria-label="Previous" class="absolute left-4 p-4 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all z-10">${icon('chevron-left')}</button>
    <div data-lightbox-slot class="relative w-full h-full max-h-[85vh]"></div>
    <button type="button" data-lightbox-next aria-label="Next" class="absolute right-4 p-4 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all z-10">${icon('chevron-right')}</button>
    <div data-lightbox-counter class="absolute bottom-8 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-black tracking-[0.3em] text-white/40 uppercase"></div>
  </div>
`;

// ── CV modal ─────────────────────────────────────────────────────────────────

function initCvModal(): void {
  const dialog = getDialog('cv');
  if (!dialog) return;

  $('[data-cv-fullscreen]', dialog)?.addEventListener('click', (event) => {
    const button = event.currentTarget as HTMLElement;
    const win = window.open();
    if (!win) return;
    const frame = win.document.createElement('iframe');
    frame.src = button.dataset.cvFullscreen ?? '';
    frame.allowFullscreen = true;
    frame.style.cssText = 'border:0; position:fixed; inset:0; width:100%; height:100%;';
    win.document.body.style.margin = '0';
    win.document.body.append(frame);
    win.document.title = button.dataset.cvTitle ?? 'CV';
  });
}

/** The PDF preview is requested only the first time the CV modal opens. */
function loadCvPreview(dialog: HTMLDialogElement): void {
  const frame = $<HTMLIFrameElement>('iframe[data-src]', dialog);
  if (frame?.dataset.src) {
    frame.src = frame.dataset.src;
    delete frame.dataset.src;
  }
}

// ── Contact modal ────────────────────────────────────────────────────────────

function initContactForm(): void {
  const dialog = getDialog('contact');
  const form = dialog ? $<HTMLFormElement>('[data-contact-form]', dialog) : null;
  if (!dialog || !form) return;

  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const setStatus = (status: 'idle' | 'sent' | 'error'): void => {
    for (const element of $$('[data-contact-status]', dialog)) {
      element.classList.toggle('hidden', element.dataset.contactStatus !== status);
    }
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submit.disabled = true;
    setStatus('idle');
    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('send failed');
      form.reset();
      setStatus('sent');
    } catch (error) {
      console.error(error);
      setStatus('error');
    } finally {
      submit.disabled = false;
    }
  });
}

// ── Wiring ───────────────────────────────────────────────────────────────────

/** Direct-contact buttons. Addresses are assembled at click time to keep them out of the markup. */
function openContactLink(kind: string): void {
  if (kind === 'email') {
    window.location.href = `mailto:${['subaru0.dev', 'gmail.com'].join('@')}`;
  } else if (kind === 'whatsapp') {
    window.location.href = `https://wa.me/${['56', '9', '5497', '1044'].join('')}`;
  }
}

export function initModals(): void {
  for (const dialog of $$<HTMLDialogElement>('dialog.modal')) {
    dialog.addEventListener('close', () => {
      openDialogs.delete(dialog);
      syncScrollLock();
      // Template-backed dialogs drop their content so media stops loading/playing.
      if (dialog.dataset.modal === 'project' || dialog.dataset.modal === 'certificate') {
        dialog.replaceChildren();
      }
    });
  }

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;

    // Close buttons and overlays
    const closer = target.closest<HTMLElement>('[data-close-modal]');
    if (closer) {
      // A backdrop that wraps the panel only closes when the backdrop itself is clicked.
      if (closer.dataset.closeModal === 'backdrop' && target !== closer) return;
      const dialog = closer.closest<HTMLDialogElement>('dialog.modal');
      if (dialog) closeDialog(dialog, dialog.dataset.modal === 'contact');
      return;
    }

    const contactLink = target.closest<HTMLElement>('[data-contact-link]');
    if (contactLink) {
      openContactLink(contactLink.dataset.contactLink ?? '');
      return;
    }

    const opener = target.closest<HTMLElement>('[data-open-modal]');
    if (opener) {
      const dialog = getDialog(opener.dataset.openModal ?? '');
      if (!dialog) return;
      if (dialog.dataset.modal === 'cv') loadCvPreview(dialog);
      openDialog(dialog);
      return;
    }

    // Links inside a card (GitHub / live demo) must not open the modal.
    if (target.closest('[data-stop-card-click]')) return;

    const projectCard = target.closest<HTMLElement>('[data-open-project]');
    if (projectCard) {
      const dialog = openFromTemplate('project', `template[data-project-template="${CSS.escape(projectCard.dataset.openProject ?? '')}"]`);
      if (dialog) initProjectModalContent(dialog);
      return;
    }

    const certificateCard = target.closest<HTMLElement>('[data-open-certificate]');
    if (certificateCard && !certificateCard.closest('[data-dragging="true"]')) {
      openFromTemplate(
        'certificate',
        `template[data-certificate-template="${CSS.escape(certificateCard.dataset.openCertificate ?? '')}"]`,
      );
    }
  });

  // Cards are focusable: Enter / Space opens them like a click.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target as HTMLElement;
    if (target.matches('[data-open-project], [data-open-certificate]')) {
      event.preventDefault();
      target.click();
    }
  });

  initCvModal();
  initContactForm();
}
