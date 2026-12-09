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
              "facts" (9 Dec 2026): a few big numbers with their words on the ivory panel, from "picture":
              { "kicker", "title", "facts": [{ "value", "label" }] } (up to four facts).
              Without it, an item with a poster makes a poster slide; an item with neither is left out.
     poster   optional slide-only { "url", "alt", "link" }; keeps its details destination on the existing course page.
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
        if (!['poster', 'giftaid', 'envelope', 'giftaidtick', 'facts'].includes(kind)) return '';
        const eyebrow = s.eyebrow ?? (item.label || 'Coming up');
        const tab = s.tab || s.eyebrow || item.title; // its label at the foot of the picture
        const title = s.title ?? item.title;
        const meta = s.meta ?? (item.line || item.when || '');
        const text = s.text ?? [item.place ? `${item.place}.` : '', (item.text || [])[0] || ''].filter(Boolean).join(' ');
        // The Gift Aid tick slide's sign-up button and note sit with its words, as the welcome's buttons do, so every
        // picture can be the same size (8 Dec 2026).
        const cta = kind === 'giftaidtick' ? (s.cta || { label: 'Sign up for Gift Aid', url: 'giftaid.html' }) : null;
        const note = kind === 'giftaidtick' && s.note ? s.note : '';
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
                                ${button ? `<div class="welcome-buttons"><a href="${escape(button.url)}" class="btn btn-primary">${escape(button.label)}</a></div>` : ''}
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
