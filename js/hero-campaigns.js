/* Homepage lead area as a slider (staging review, 6 December 2026).
   The welcome is the first slide in the row. After it come the campaigns and events in data/coming-up.json
   that carry a "slide" (js/coming-up.js hands them over, and keeps them out of the gold strip), in their "order".
   Swiper 11.2.10 does the sliding. With nothing current, without Swiper or without JavaScript, the welcome shows alone.
   Nothing moves by itself (9 Dec 2026): Qasim did not want someone reading the Gift Aid slide pulled away from it. An
   arrow on each side of the picture shows there is more, and a label for each slide at its foot says what; the
   arrows, the labels, a swipe or the keyboard's arrow keys move between slides. Each visit opens on one of the
   campaigns, picked at random (nothing is stored on the device), with the welcome one tap away (9 Dec 2026).

   A slide's fields, all optional:
     kind     "poster" (the item's poster, shown whole), "giftaid" (the £5 and £1.25 picture from the masjid's TV) or
              "envelope" (an envelope from HMRC, holding tax you've already paid, to Ghousia Masjid) or "giftaidtick"
              (tick Gift Aid and the gold £1.25 joins the £5, with the sign-up button in the picture: "cta" { "label", "url" }
              and "note", the line under the button; give it "button": false so the words carry no second button).
              "course" (10 Dec 2026): a course poster's look made for the screen (its arch, title and subject
              tabs), from "panel": { "title": [two lines], "tagline", "subjects": [...], "teachers" }.
              "facts" (9 Dec 2026): a few big numbers with their words on the ivory panel, from "picture":
              { "kicker", "title", "facts": [{ "value", "label" }] } (up to four facts).
              Without it, an item with a poster makes a poster slide; an item with neither is left out.
     poster   optional slide-only { "url", "alt", "link" }; keeps its details destination on the existing course page.
              With any kind but "poster", the slide gets a "See the poster" button that opens it whole in the
              picture viewer (10 Dec 2026): a print poster drawn inside the slide is too small to read on a phone.
     order    lower comes first (default 50).
     tab      its label at the foot of the picture (default: its eyebrow, else the item's title). Keep it short.
     eyebrow  the small line above the title (default: the item's label, "Coming up").
     title    (default: the item's title).
     meta     the line under the title (default: the item's line, or its when). "" for none.
     text     (default: the item's place, then the first paragraph of its text). "" for none.
     button   { "label", "url" } (default: "See details" to the item's post, or the item's link). */
(() => {
    'use strict';

    const section = document.querySelector('.hero-campaigns');
    if (!section) return;
    const swiperEl = section.querySelector('.hero-campaigns-swiper');
    const wrapper = section.querySelector('.swiper-wrapper');
    const controls = section.querySelector('.hero-campaigns-controls');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

    function picture(item, kind) {
        if (kind === 'giftaidtick') {
            return `
                        <figure class="hero-photo hero-visual hero-visual--tick">
                            <div class="hero-photo-frame">
                                <div class="gtk">
                                    <p class="gtk-kicker">One tick can unlock thousands</p>
                                    <p class="gtk-tick"><span class="gtk-box" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg></span><span>Gift Aid</span></p>
                                    <p class="visually-hidden">With Gift Aid, every £5 donation becomes £6.25: the extra £1.25 comes from tax you’ve already paid.</p>
                                    <div class="gtk-bar" aria-hidden="true"><span class="gtk-gift">£5</span><span class="gtk-aid">£1.25</span></div>
                                    <div class="gtk-labels" aria-hidden="true"><span>your donation</span><span>from tax you’ve already paid</span></div>
                                </div>
                            </div>
                        </figure>`;
        }
        if (kind === 'envelope') {
            // Decorative: the words beside it say the same.
            return `
                        <figure class="hero-photo hero-visual hero-visual--envelope" aria-hidden="true">
                            <div class="hero-photo-frame">
                                <div class="hc-env">
                                    <svg class="hc-env-flap" viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M0 0 L50 30 L100 0"/></svg>
                                    <div class="hc-env-from"><span class="hc-env-label">From</span><span class="hc-env-sender">HMRC</span><span class="hc-env-contents">Tax you’ve already paid</span></div>
                                    <div class="hc-env-stamp"><span class="hc-env-stamp-value">25p</span><span class="hc-env-stamp-note">per £1</span></div>
                                    <div class="hc-env-address"><span class="hc-env-label">To</span><span class="hc-env-new">Ghousia Masjid</span></div>
                                </div>
                            </div>
                        </figure>`;
        }
        if (kind === 'giftaid') {
            // Decorative: the words beside it say the same.
            return `
                        <figure class="hero-photo hero-visual hero-visual--giftaid" aria-hidden="true">
                            <div class="hero-photo-frame">
                                <div class="ga-visual">
                                    <p class="ga-visual-kicker">Gift Aid</p>
                                    <div class="ga-visual-bar"><span class="ga-visual-gift">£5</span><span class="ga-visual-aid">£1.25</span></div>
                                    <div class="ga-visual-labels"><span>your gift</span><span>from tax you’ve already paid</span></div>
                                    <p class="ga-visual-total">= <b>£6.25</b> for the masjid</p>
                                </div>
                            </div>
                        </figure>`;
        }
        if (kind === 'course') {
            // The course panel (10 Dec 2026): the course poster's own look made for the screen: its green arch with the
            // GMT medallion, its gold-and-white title, its subject tabs either side and its teachers, readable on a phone,
            // without the poster's small print or QR code. "See the poster" opens the poster itself.
            const p = (item.slide && item.slide.panel) || {};
            const [first = item.title, second = ''] = p.title || [];
            const subjects = p.subjects || [];
            const half = Math.ceil(subjects.length / 2);
            const tabs = list => list.map(subject => `<li>${escape(subject)}</li>`).join('');
            return `
                        <figure class="hero-photo hero-visual hero-visual--course">
                            <div class="hero-photo-frame">
                                <div class="hcv">
                                    <svg class="hcv-sprig hcv-sprig--l" viewBox="0 0 140 100" aria-hidden="true"><path d="M-4 4C28 6 54 18 74 38S104 70 120 74" fill="none" stroke="#4FA878" stroke-width="1.6" stroke-linecap="round"/><g fill="#4FA878"><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(14 6) rotate(-26)"/><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(30 10) rotate(38)"/><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(48 22) rotate(-16)"/><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(62 33) rotate(60)"/><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(86 53) rotate(2)"/><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(98 64) rotate(64)"/></g><g transform="translate(121 75)"><g fill="#FFFDF6"><ellipse cy="-6" rx="3.4" ry="6"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(72)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(144)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(216)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(288)"/></g><circle r="2.3" fill="#E9C463"/></g><g transform="translate(77 41) scale(0.72)"><g fill="#FFFDF6"><ellipse cy="-6" rx="3.4" ry="6"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(72)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(144)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(216)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(288)"/></g><circle r="2.3" fill="#E9C463"/></g><g transform="translate(40 15) scale(0.55)"><g fill="#FFFDF6"><ellipse cy="-6" rx="3.4" ry="6"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(72)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(144)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(216)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(288)"/></g><circle r="2.3" fill="#E9C463"/></g></svg>
                                    <svg class="hcv-sprig hcv-sprig--r" viewBox="0 0 140 100" aria-hidden="true"><path d="M-4 4C28 6 54 18 74 38S104 70 120 74" fill="none" stroke="#4FA878" stroke-width="1.6" stroke-linecap="round"/><g fill="#4FA878"><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(14 6) rotate(-26)"/><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(30 10) rotate(38)"/><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(48 22) rotate(-16)"/><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(62 33) rotate(60)"/><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(86 53) rotate(2)"/><path d="M0 0C6-5 15-5 20 0C15 5 6 5 0 0Z" transform="translate(98 64) rotate(64)"/></g><g transform="translate(121 75)"><g fill="#FFFDF6"><ellipse cy="-6" rx="3.4" ry="6"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(72)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(144)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(216)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(288)"/></g><circle r="2.3" fill="#E9C463"/></g><g transform="translate(77 41) scale(0.72)"><g fill="#FFFDF6"><ellipse cy="-6" rx="3.4" ry="6"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(72)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(144)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(216)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(288)"/></g><circle r="2.3" fill="#E9C463"/></g><g transform="translate(40 15) scale(0.55)"><g fill="#FFFDF6"><ellipse cy="-6" rx="3.4" ry="6"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(72)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(144)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(216)"/><ellipse cy="-6" rx="3.4" ry="6" transform="rotate(288)"/></g><circle r="2.3" fill="#E9C463"/></g></svg>
                                    ${subjects.length ? `<ul class="hcv-tabs hcv-tabs--l" aria-label="Subjects">${tabs(subjects.slice(0, half))}</ul>` : ''}
                                    <div class="hcv-arch">
                                        <svg class="hcv-arch-line" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M6 300V126A126 126 0 0 1 100 6A126 126 0 0 1 194 126V300"/><path class="hcv-arch-inner" d="M15 300V129A117 117 0 0 1 100 17A117 117 0 0 1 185 129V300"/></svg>
                                        <span class="hcv-medal" aria-hidden="true"><img src="images/gemini-logo-final.png" alt=""></span>
                                        <p class="hcv-title"><span class="hcv-title-1">${escape(first)}</span>${second ? `<span class="hcv-title-2">${escape(second)}</span>` : ''}</p>
                                        ${p.tagline ? `<p class="hcv-tagline">${escape(p.tagline)}</p>` : ''}
                                        ${subjects.length ? `<p class="hcv-chips">${[subjects.slice(0, half), subjects.slice(half)].map(row => `<span class="hcv-chip-row">${row.map(subject => `<span class="hcv-chip">${escape(subject)}</span>`).join('')}</span>`).join('')}</p>` : ''}
                                        ${p.teachers ? `<p class="hcv-teachers">${escape(p.teachers)}</p>` : ''}
                                        <svg class="hcv-rehal" viewBox="0 0 120 72" aria-hidden="true"><path d="M33 47L87 69M87 47L33 69" stroke="#E2BE63" stroke-width="3.2" stroke-linecap="round"/><path d="M60 30C48 21 31 19 12 23V41C31 37 48 39 60 48C72 39 89 37 108 41V23C89 19 72 21 60 30Z" fill="rgba(3,30,20,0.55)" stroke="#E2BE63" stroke-width="2.2" stroke-linejoin="round"/><path d="M60 30V48" stroke="#E2BE63" stroke-width="1.6"/><path d="M20 28C32 26 45 27 54 33M20 33.500C32 31.500 45 32.500 54 38.500M100 28C88 26 75 27 66 33M100 33.500C88 31.500 75 32.500 66 38.500" fill="none" stroke="#E2BE63" stroke-opacity="0.55" stroke-width="1.1"/></svg>
                                    </div>
                                    ${subjects.length > half ? `<ul class="hcv-tabs hcv-tabs--r" aria-label="More subjects">${tabs(subjects.slice(half))}</ul>` : ''}
                                </div>
                            </div>
                        </figure>`;
        }
        if (kind === 'facts') {
            // A few big numbers with their words (9 Dec 2026), on the ivory panel; first used for the course.
            const p = (item.slide && item.slide.picture) || {};
            const facts = (p.facts || []).slice(0, 4)
                .map(f => `<span class="hfx-fact"><b>${escape(f.value)}</b><span>${escape(f.label)}</span></span>`).join('');
            return `
                        <figure class="hero-photo hero-visual hero-visual--facts">
                            <div class="hero-photo-frame">
                                <div class="hfx">
                                    ${p.kicker ? `<p class="hfx-kicker">${escape(p.kicker)}</p>` : ''}
                                    ${p.title ? `<p class="hfx-title">${escape(p.title)}</p>` : ''}
                                    ${facts ? `<div class="hfx-facts">${facts}</div>` : ''}
                                </div>
                            </div>
                        </figure>`;
        }
        // A slide-only poster does not create a second details post in Coming up.
        const poster = (item.slide && item.slide.poster) || item.poster || {};
        const image = `<img class="hero-visual-poster" src="${escape(poster.url)}" alt="${escape(poster.alt || item.title)}" decoding="async">`;
        return `
                        <figure class="hero-photo hero-visual hero-visual--poster">
                            <div class="hero-photo-frame">
                                <img class="hero-visual-backdrop" src="${escape(poster.url)}" alt="" aria-hidden="true" decoding="async">
                                ${poster.link ? `<a class="hero-poster-link" href="${escape(poster.link)}">${image}</a>` : image}
                            </div>
                        </figure>`;
    }

    function slideHtml(item) {
        const s = item.slide || {};
        const kind = s.kind || (item.poster && item.poster.url ? 'poster' : '');
        if (!['poster', 'giftaid', 'envelope', 'giftaidtick', 'facts', 'course'].includes(kind)) return '';
        const eyebrow = s.eyebrow ?? (item.label || 'Coming up');
        const tab = s.tab || s.eyebrow || item.title; // its label at the foot of the picture
        const title = s.title ?? item.title;
        const meta = s.meta ?? (item.line || item.when || '');
        const text = s.text ?? [item.place ? `${item.place}.` : '', (item.text || [])[0] || ''].filter(Boolean).join(' ');
        // The Gift Aid tick slide's sign-up button and note sit with its words, as the welcome's buttons do, so every
        // picture can be the same size (8 Dec 2026).
        const cta = kind === 'giftaidtick' ? (s.cta || { label: 'Sign up for Gift Aid', url: 'giftaid.html' }) : null;
        const note = kind === 'giftaidtick' && s.note ? s.note : '';
        const seePoster = kind !== 'poster' && s.poster && s.poster.url ? s.poster : null;
        const button = cta || (s.button === false ? null : s.button
            || (item.postUrl ? { label: 'See details', url: item.postUrl } : null)
            || (item.link ? { label: item.link_label || 'Find out more', url: item.link } : null));
        return `
                <div class="swiper-slide hero-slide hero-slide--${kind}" data-id="${escape(item.id)}" data-tab="${escape(tab)}">
                    <div class="container">
                        <div class="hero-grid">
                            <div class="hero-welcome">
                                ${eyebrow ? `<p class="welcome-eyebrow">${escape(eyebrow)}</p>` : ''}
                                <h2 class="welcome-title">${escape(title)}</h2>
                                ${meta ? `<p class="welcome-mosque-name">${escape(meta)}</p>` : ''}
                                ${text ? `<p class="welcome-subtitle">${escape(text)}</p>` : ''}
                                ${button || seePoster ? `<div class="welcome-buttons${seePoster ? ' welcome-buttons--stack' : ''}">${button ? `<a href="${escape(button.url)}" class="btn btn-primary">${escape(button.label)}</a>` : ''}${seePoster ? `<button type="button" class="btn btn-outline hero-see-poster" data-src="${escape(seePoster.url)}" data-alt="${escape(seePoster.alt || item.title)}">See the poster</button>` : ''}</div>` : ''}
                                ${note ? `<p class="welcome-note">${escape(note)}</p>` : ''}
                            </div>${picture(item, kind)}
                        </div>
                    </div>
                </div>`;
    }

    let started = false;
    function start(items) {
        if (started) return;
        started = true;
        // Without Swiper (its script blocked or failed), the welcome stays on its own rather than stacking the slides.
        if (typeof window.Swiper !== 'function') return;
        const order = item => (item.slide && Number.isFinite(item.slide.order) ? item.slide.order : 50);
        const html = (items || []).slice().sort((a, b) => order(a) - order(b)).map(slideHtml).join('');
        if (!html) return;
        wrapper.insertAdjacentHTML('beforeend', html);

        const slides = [...wrapper.children];
        const count = slides.length;
        // Each visit opens on one of the campaigns, picked at random (9 Dec 2026), so over a few visits a regular sees
        // each of them first; nothing is stored on their device. The welcome stays one tap away.
        const first = count > 1 ? 1 + Math.floor(Math.random() * (count - 1)) : 0;
        section.classList.add('is-slider');
        controls.hidden = false;
        const swiper = new window.Swiper(swiperEl, {
            loop: count >= 3, // two slides cannot loop; they rewind instead
            rewind: count < 3,
            speed: reduced ? 0 : 700,
            initialSlide: first,
            keyboard: { enabled: true, onlyInViewport: true },
            navigation: { prevEl: controls.querySelector('.hero-campaigns-prev'), nextEl: controls.querySelector('.hero-campaigns-next') },
            a11y: {
                enabled: true,
                containerMessage: 'Welcome, and what is on at the masjid',
                containerRoleDescriptionMessage: 'carousel',
                itemRoleDescriptionMessage: 'slide',
                slideLabelMessage: '{{index}} of {{slidesLength}}',
                prevSlideMessage: 'Previous slide',
                nextSlideMessage: 'Next slide',
            },
        });
        window.heroCampaigns = swiper; // for checks in the browser

        // "See the poster" (10 Dec 2026): the slide shows the course at a glance in the site's own style; its poster,
        // made for print and WhatsApp, opens whole in the picture viewer, where it can be read and zoomed.
        wrapper.addEventListener('click', event => {
            const opener = event.target.closest('.hero-see-poster');
            if (!opener) return;
            const slide = opener.closest('.hero-slide');
            const main = slide && slide.querySelector('.welcome-buttons .btn-primary');
            const picture = {
                src: opener.dataset.src,
                alt: opener.dataset.alt,
                kind: 'Poster',
                title: slide ? slide.querySelector('.welcome-title')?.textContent || '' : '',
                lines: [slide ? slide.querySelector('.welcome-mosque-name')?.textContent : ''].filter(Boolean),
                actions: main ? [{ label: main.textContent, href: main.getAttribute('href'), primary: true }] : [],
            };
            if (window.GMTViewer && typeof window.GMTViewer.open === 'function') window.GMTViewer.open(picture);
            else window.location.href = picture.src;
        });

        // A label for each slide at the foot of the picture (9 Dec 2026): it says what is on the other slides, not just
        // that there are more, and takes you straight there.
        const tabs = controls.querySelector('.hero-campaigns-tabs');
        tabs.innerHTML = slides.map((el, i) => `<button type="button" class="hero-campaigns-tab" data-index="${i}">${escape(el.dataset.tab || 'Welcome')}</button>`).join('');
        const buttons = [...tabs.children];
        const mark = () => buttons.forEach((button, i) => {
            const on = i === swiper.realIndex;
            button.classList.toggle('is-active', on);
            if (on) button.setAttribute('aria-current', 'true');
            else button.removeAttribute('aria-current');
        });
        tabs.addEventListener('click', event => {
            const button = event.target.closest('.hero-campaigns-tab');
            if (button) swiper.slideToLoop(Number(button.dataset.index));
        });
        swiper.on('slideChange', mark);
        mark();
    }

    // js/coming-up.js loads separately; take its list whether it arrived before this script or arrives after.
    if (window.comingUpSlides) start(window.comingUpSlides);
    else document.addEventListener('comingup:slides', event => start(event.detail), { once: true });
})();
