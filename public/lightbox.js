// The lightbox of the docs: shows an image or a screencast larger, over the page. Esc, a
// click beside it or its close button closes it. Loaded on every page (astro.config.mjs);
// its styles are in src/styles/custom.css.
//
// - An image in a page's text opens in it when clicked.
// - A screencast opens in it through window.hgLightbox.open (src/components/Screencast.astro).
(() => {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	// The images of the pages: /_astro/ in the built site, /_image in the dev server.
	const IMAGES = '.sl-markdown-content img[src*="/_astro/"], .sl-markdown-content img[src^="/_image"]';

	let dialog;
	function lightbox() {
		if (dialog) return dialog;
		dialog = document.createElement('dialog');
		dialog.className = 'hg-lightbox';
		dialog.innerHTML = `
			<figure>
				<img alt="" hidden>
				<video controls loop muted playsinline hidden></video>
				<figcaption></figcaption>
			</figure>
			<button type="button" class="hg-lightbox-close" autofocus aria-label="Close" title="Close (Esc)">
				<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
			</button>`;
		// A click beside the media (on the backdrop), on an image, or on the close button closes it.
		dialog.addEventListener('click', (e) => {
			const t = e.target;
			if (t === dialog || t.closest('.hg-lightbox-close') || t.matches('img')) dialog.close();
		});
		dialog.addEventListener('close', () => {
			const v = dialog.querySelector('video');
			v.pause();
			v.removeAttribute('src');
			v.load();
			dialog.querySelector('img').removeAttribute('src');
		});
		document.body.appendChild(dialog);
		return dialog;
	}

	// kind: 'image' or 'video'; src; caption (also the label); poster, for a video.
	function open({ kind, src, caption = '', poster }) {
		const d = lightbox();
		const img = d.querySelector('img');
		const video = d.querySelector('video');
		img.hidden = kind !== 'image';
		video.hidden = kind !== 'video';
		if (kind === 'image') {
			img.src = src;
			img.alt = caption;
		} else {
			video.poster = poster ?? '';
			video.src = src;
			video.setAttribute('aria-label', caption);
		}
		const figcaption = d.querySelector('figcaption');
		figcaption.textContent = kind === 'video' ? caption : '';
		figcaption.hidden = kind !== 'video';
		d.showModal();
		if (kind === 'video' && !reduced) video.play().catch(() => {});
	}

	window.hgLightbox = { open };

	document.addEventListener('click', (e) => {
		const img = e.target.closest(IMAGES);
		if (!img || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
		e.preventDefault();
		open({ kind: 'image', src: img.currentSrc || img.src, caption: img.alt });
	});
})();
