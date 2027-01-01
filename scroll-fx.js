/**
 * Scroll experience — modelled on era-residence.com
 * --------------------------------------------------
 * Same toolset and timing as the reference site:
 *  - Lenis smooth scroll (duration 1.2, expo-out easing) driving GSAP ScrollTrigger
 *  - section snapping on desktop (snap to the section that is > 50% in view)
 *  - walking through places: the leaving scene pushes in toward its focal point and
 *    darkens, while the next one opens like an aperture until it fills the screen
 *  - background video parallax (scrubbed)
 *  - curtain with the section name for jumps of two or more sections
 *  - reveals fired once when an element enters the viewport:
 *      h    -> heading chars: opacity 0, yPercent 50, rotateY 90  -> 0   (stagger .05)
 *      p    -> paragraph lines rise from a mask: yPercent 110 -> 0    (stagger .1)
 *      ctn  -> block fades up 3.333rem                                 (stagger .1)
 *      line -> clip-path inset wipe
 *      slide-> diagonal polygon clip unveil + inner zoom-out
 *      drop -> the polaroid swings in from its tape and the photo develops
 *      count-> number counts up to the value already in the markup
 *    durations .4 / 1.2s, delay .3s, ease cubic-bezier(.25,1,.5,1)
 */
(function () {
    const html = document.documentElement;
    const done = () => html.classList.remove('fx-pending');

    if (!window.gsap || !window.ScrollTrigger || !window.SplitText || !window.Lenis) { done(); return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }

    gsap.registerPlugin(ScrollTrigger, SplitText, window.CustomEase || {});
    const hasCE = !!window.CustomEase;
    if (hasCE) {
        CustomEase.create('fxOut', '0.25,1,0.5,1');
        CustomEase.create('fxInOut', '0.75,0,0.25,1');
        CustomEase.create('fxEase', '0.25,0.1,0.25,1');
    }
    const OUT = hasCE ? 'fxOut' : 'expo.out';
    const INOUT = hasCE ? 'fxInOut' : 'power3.inOut';
    const DUR_L = 1.2, STAGGER = 0.1, DELAY = 0.3;
    const DESKTOP = 992;

    /* ------------------------------------------------------------------ */
    /* 1. Lenis smooth scroll                                              */
    /* ------------------------------------------------------------------ */
    const lenis = new Lenis({
        duration: 1.2,
        smoothWheel: true,
        touchMultiplier: 2,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // let scrollable overlays scroll natively
    document.querySelectorAll('.skill-modal-dialog').forEach(el => el.setAttribute('data-lenis-prevent', ''));

    // pause smooth scroll while the skill modal is open
    new MutationObserver(() => {
        document.body.classList.contains('modal-open') ? lenis.stop() : lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    // in-page links: neighbours glide, longer jumps go behind a curtain so the
    // visitor is not dragged through every scene in between
    const pageSections = [...document.querySelectorAll('body > section')];
    const sectionIndexAt = y => pageSections.filter(sec => y >= sec.offsetTop - window.innerHeight / 2).length - 1;
    const curtain = document.getElementById('curtain');
    let jumping = false;

    function curtainTo(target, label) {
        jumping = true;
        const text = curtain.firstElementChild;
        text.textContent = label;
        const split = new SplitText(text, { type: 'chars', aria: 'none' });
        lenis.stop();
        gsap.timeline({ onComplete() { split.revert(); jumping = false; } })
            .set(curtain, { visibility: 'visible', yPercent: 100 })
            .set(split.chars, { yPercent: 60, opacity: 0 })
            .to(curtain, { yPercent: 0, duration: 0.6, ease: INOUT })
            .to(split.chars, { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.025, ease: OUT }, 0.3)
            .add(() => {
                lenis.start();
                lenis.scrollTo(target.offsetTop, { immediate: true, force: true });
                updateSectionFx();
                ScrollTrigger.update();
            }, 0.85)
            .to(split.chars, { yPercent: -60, opacity: 0, duration: 0.35, stagger: 0.012, ease: 'power2.in' }, 0.9)
            .to(curtain, { yPercent: -100, duration: 0.7, ease: INOUT }, 1.0)
            .set(curtain, { visibility: 'hidden' });
    }

    // back / forward: go straight to that entry's section, no curtain
    window.addEventListener('popstate', () => {
        const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
        lenis.scrollTo(target ? target.offsetTop : 0, { immediate: true, force: true });
    });

    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const id = a.getAttribute('href');
            if (id.length < 2) return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            if (jumping) return;
            history.pushState(null, '', id);
            // keyboard users continue from the section they jumped to
            if (e.detail === 0) { target.tabIndex = -1; target.focus({ preventScroll: true }); }
            const to = pageSections.indexOf(target);
            if (curtain && to > -1 && Math.abs(to - sectionIndexAt(window.scrollY)) > 1) {
                const link = document.querySelector('.nav-links a[href="' + id + '"]');
                curtainTo(target, link ? link.textContent : target.id);
                return;
            }
            lenis.scrollTo(target.offsetTop, { duration: 1.4, easing: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
        });
    });

    /* ------------------------------------------------------------------ */
    /* 2. Reveal animations                                                */
    /* ------------------------------------------------------------------ */
    const reveal = {
        h(el, delay) {
            const split = new SplitText(el, { type: 'words,chars', wordsClass: 'fx-word', charsClass: 'fx-char' });
            const chars = split.chars;
            gsap.set(chars, { opacity: 0, yPercent: 50, rotateY: 90, transformPerspective: 600 });
            return () => gsap.to(chars, {
                opacity: 1, yPercent: 0, rotateY: 0,
                duration: DUR_L, delay,
                stagger: Math.min(STAGGER * 0.5, 1 / Math.max(chars.length, 1)),
                ease: OUT,
                onComplete: () => split.revert()
            });
        },
        p(el, delay) {
            const split = new SplitText(el, { type: 'lines', linesClass: 'fx-line', mask: 'lines' });
            gsap.set(split.lines, { yPercent: 110 });
            return () => gsap.to(split.lines, {
                yPercent: 0, duration: DUR_L, delay, stagger: STAGGER, ease: OUT,
                onComplete: () => split.revert()
            });
        },
        ctn(el, delay) {
            const y = window.innerWidth >= DESKTOP ? '3.333rem' : '2.4rem';
            gsap.set(el, { opacity: 0, y, transition: 'none' });
            return () => gsap.to(el, {
                opacity: 1, y: 0, duration: DUR_L, delay, ease: OUT,
                onComplete: () => gsap.set(el, { clearProps: 'opacity,transform,transition' })
            });
        },
        line(el, delay) {
            gsap.set(el, { clipPath: 'inset(0% 100% 0% 0%)' });
            return () => gsap.to(el, {
                clipPath: 'inset(0% 0% 0% 0%)', duration: DUR_L, delay, ease: OUT,
                onComplete: () => gsap.set(el, { clearProps: 'clipPath' })
            });
        },
        drop(el, delay) {
            const photo = el.querySelector('.polaroid-photo');
            gsap.set(el, { opacity: 0, y: -90, rotation: 11 });
            gsap.set(photo, { '--film': 1 });
            return () => {
                gsap.to(el, { opacity: 1, duration: 0.35, delay, ease: 'none' });
                gsap.to(el, { y: 0, duration: 0.9, delay, ease: OUT });
                // one swing past rest, then settle: it hangs from tape
                gsap.timeline({ delay, onComplete: () => polaroidTilt(el) })
                    .to(el, { rotation: -8, duration: 0.75, ease: 'power2.inOut' })
                    .to(el, { rotation: -5, duration: 0.7, ease: 'sine.inOut' });
                gsap.to(photo, { '--film': 0, duration: 2.4, delay: delay + 0.45, ease: 'power1.inOut' });
            };
        },
        count(el, delay) {
            const end = +el.dataset.count, n = { v: 0 };
            el.textContent = 0;
            return () => gsap.to(n, {
                v: end, duration: 1.4, delay, ease: 'power3.out',
                onUpdate: () => { el.textContent = Math.round(n.v); }
            });
        },
        slide(el, delay, inner) {
            gsap.set(el, { clipPath: 'polygon(100% 0%, 100% 0%, 101% 100%, 125% 100%)' });
            if (inner) gsap.set(inner, { scale: 1.4, xPercent: 15 });
            return () => {
                gsap.to(el, {
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                    duration: DUR_L * 1.15, delay, ease: INOUT,
                    onComplete: () => gsap.set(el, { clearProps: 'clipPath' })
                });
                if (inner) gsap.to(inner, {
                    scale: 1, xPercent: 0, duration: DUR_L * 1.15, delay, ease: INOUT,
                    onComplete: () => gsap.set(inner, { clearProps: 'transform' })
                });
            };
        }
    };

    // polaroid leans toward the pointer while the hero is under it
    function polaroidTilt(el) {
        if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        const hero = document.getElementById('Hero');
        const rx = gsap.quickTo(el, 'rotationX', { duration: 0.9, ease: 'power3.out' });
        const ry = gsap.quickTo(el, 'rotationY', { duration: 0.9, ease: 'power3.out' });
        hero.addEventListener('pointermove', e => {
            ry((e.clientX / window.innerWidth - 0.5) * 16);
            rx((0.5 - e.clientY / window.innerHeight) * 10);
        }, { passive: true });
        hero.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }

    // [type, selector, optional inner selector] in reading order per section
    const plan = {
        Hero: [
            ['ctn', '.eyebrow'],
            ['h', 'h1'],
            ['p', '.hero-text'],
            ['ctn', '.hero-buttons'],
            ['drop', '.polaroid-card'],
            ['ctn', '.scroll-hint']
        ],
        About: [
            ['ctn', '.about-eyebrow'],
            ['h', '.title-greeting'],
            ['h', '.title-name'],
            ['h', '.title-role'],
            ['p', '.about-bio'],
            ['ctn', '.about-cta'],
            ['ctn', '.about-card']
        ],
        Skills: [
            ['ctn', '.skills-eyebrow'],
            ['h', '.skills-heading'],
            ['p', '.skills-sub'],
            ['ctn', '.stats'],
            ['count', '.stats dd'],
            ['ctn', '.skills-cta']
        ],
        Projects: [
            ['ctn', '.proj-eyebrow'],
            ['h', '.proj-heading'],
            ['p', '.proj-lead'],
            ['ctn', '.proj-more'],
            ['ctn', '.ticket-slot'],
            ['ctn', '.cups li']
        ],
        Contact: [
            ['ctn', '.contact-eyebrow'],
            ['ctn', '.contact-card'],
            ['h', '.contact-heading-top'],
            ['ctn', '.contact-heading em'],
            ['line', '.contact-left .contact-rule'],
            ['p', '.contact-lead'],
            ['ctn', '.contact-chips'],
            ['ctn', '.contact-socials'],
            ['ctn', '.contact-card .contact-field'],
            ['ctn', '.contact-send']
        ],
        Footer: [
            ['p', '.foot-line'],
            ['ctn', '.foot-top .btn']
        ]
    };

    // Contact used its own CSS fade; hand those elements over to GSAP
    document.querySelectorAll('#Contact .reveal').forEach(el => el.classList.remove('reveal'));

    function setupReveals(only) {
        Object.entries(plan).filter(([id]) => only(id)).forEach(([id, steps]) => {
            const section = document.getElementById(id);
            if (!section) return;
            let order = 0;
            steps.forEach(([type, sel, innerSel]) => {
                section.querySelectorAll(sel).forEach(el => {
                    if (!el.textContent.trim() && (type === 'h' || type === 'p')) return;
                    const inner = innerSel ? section.querySelector(innerSel) : null;
                    // Measure before the reveal offsets the element. Anything inside a scene's
                    // first screen plays with the scene itself: waiting for its own position
                    // left low elements (scroll hint, About cards) hidden once the page snapped.
                    const r = el.getBoundingClientRect(), s = section.getBoundingClientRect();
                    const withScene = id === 'Hero' || (window.innerWidth >= DESKTOP && id !== 'Footer' && r.top - s.top < window.innerHeight);
                    const y = Math.round(r.top - s.top);
                    // a scene plays as one sequence; items met one by one answer straight away
                    const delay = withScene ? DELAY + Math.min(order++ * 0.08, 0.7) : 0.05;
                    const play = reveal[type](el, delay, inner);
                    ScrollTrigger.create({
                        trigger: section,
                        start: withScene ? 'top 45%' : `top+=${y} 92%`,
                        once: true,
                        onEnter: play
                    });
                });
            });
        });
    }

    /* ------------------------------------------------------------------ */
    /* 3 + 4. Video parallax and section hand-off                          */
    /* ------------------------------------------------------------------ */
    // Both effects are computed every scroll frame from where each section
    // really is on screen (getBoundingClientRect), not from positions measured
    // earlier. Stale measurements (reload mid-page, restored scroll position,
    // late layout changes) can therefore never leave a section sunk or dimmed:
    // a section that is resting in view always computes progress 0.
    const clamp01 = v => Math.max(0, Math.min(1, v));
    const fxSections = [];

    function setupSectionFx() {
        const sections = [...document.querySelectorAll('body > section')];
        sections.forEach((sec, i) => {
            const video = sec.querySelector('.hero-video, .about-video, .skills-video, .proj-video, .contact-video');
            let shade = null;
            if (i < sections.length - 1) {              // last section has nothing sliding after it
                shade = document.createElement('div');
                shade.className = 'fx-shade';
                sec.appendChild(shade);
            }
            fxSections.push({ sec, video, shade, first: i === 0, last: '' });
        });
        updateSectionFx();
    }

    function updateSectionFx() {
        const vh = window.innerHeight;
        fxSections.forEach(fx => {
            const r = fx.sec.getBoundingClientRect();   // section boxes are never transformed
            if (r.bottom < -50 || r.top > vh + 50) return; // off screen: nothing to update

            // parallax: -8% while entering from below, +8% when leaving at the top
            const pPar = clamp01((vh - r.top) / (vh + r.height));
            // hand-off: 0 until the section's bottom edge starts leaving the viewport
            const pOut = fx.shade ? clamp01((vh - r.bottom) / vh) : 0;

            // aperture: 0 while the scene is below, 1 once it covers most of the screen
            const pIn = fx.first ? 1 : clamp01((vh - r.top) / (vh * 0.9));

            const key = pPar.toFixed(3) + '|' + pOut.toFixed(3) + '|' + pIn.toFixed(3);
            if (key === fx.last) return;
            fx.last = key;

            // the scale only ever grows, so the taller-than-section video never shows an edge
            const push = 1 + pOut * pOut * (fx.first ? 0.55 : 0.28);
            if (fx.video) fx.video.style.transform = `translate3d(0, ${(-8 + 16 * pPar).toFixed(2)}%, 0) scale(${push.toFixed(4)})`;
            fx.sec.style.setProperty('--fx-drift', (pOut * vh * 0.3).toFixed(1) + 'px');
            if (fx.shade) fx.shade.style.opacity = (pOut * 0.6).toFixed(3);

            const open = 1 - Math.pow(1 - pIn, 2);
            fx.sec.style.clipPath = pIn >= 1 ? '' :
                `inset(0 ${((1 - open) * (window.innerWidth >= DESKTOP ? 14 : 7)).toFixed(2)}% round ${((1 - open) * 56).toFixed(1)}px)`;
        });
        updateBand(vh);
    }

    // type band: travels sideways exactly as far as the page scrolls past it
    const band = document.querySelector('.band');
    const track = document.getElementById('bandTrack');
    if (track) {
        const leaf = '<svg viewBox="0 0 40 48"><path d="M6 46C6 26 14 8 36 2c2 20-8 36-28 40" fill="#a8dfa4"/><path d="M6 46C12 32 20 20 32 8" stroke="#1d6b34" stroke-width="1.6" fill="none"/></svg>';
        track.innerHTML = [...document.querySelectorAll('.skill-card h3')]
            .map((h, i) => (i % 2 ? '<em>' + h.innerHTML + '</em>' : '<span>' + h.innerHTML + '</span>') + leaf).join('');
    }
    function updateBand(vh) {
        if (!track) return;
        const r = band.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = (vh - r.top) / (vh + r.height);
        const travel = track.offsetWidth - window.innerWidth;
        track.style.transform = `translate3d(${(window.innerWidth * 0.06 - p * (Math.max(travel, 0) + window.innerWidth * 0.12)).toFixed(1)}px, 0, 0)`;
    }

    // footer: the name rises letter by letter with the scroll
    function footerMark() {
        const mark = document.querySelector('.foot-mark');
        if (!mark) return;
        const split = new SplitText(mark.children, { type: 'chars', aria: 'none' });
        gsap.from(split.chars, {
            yPercent: 105, ease: 'power3.out', stagger: 0.05,
            scrollTrigger: { trigger: '#Footer', start: 'top 90%', end: 'max', scrub: 0.6 }
        });
    }

    /* ------------------------------------------------------------------ */
    /* 5. Snap to sections on desktop (page-to-page feel)                  */
    /* ------------------------------------------------------------------ */
    function setupSnap() {
        const sections = [...document.querySelectorAll('body > section')];
        let timer = null;
        let pointerHeld = false;
        let heading = 0, lastY = window.scrollY;   // 1 while moving down, -1 while moving up

        // Only hold off snapping while a button is really pressed. Every way a press can end
        // (release, cancel, native drag, leaving the window) clears the flag and re-checks,
        // so the page never stays parked between two sections.
        const release = () => { if (pointerHeld) { pointerHeld = false; schedule(160); } };
        window.addEventListener('pointerdown', e => { if (e.button === 0) pointerHeld = true; });
        window.addEventListener('pointerup', release);
        window.addEventListener('pointercancel', release);
        window.addEventListener('mouseup', release);
        window.addEventListener('dragend', release);
        window.addEventListener('blur', release);
        window.addEventListener('pointermove', e => { if (pointerHeld && e.buttons === 0) release(); });

        function snap() {
            if (window.innerWidth < DESKTOP || document.body.classList.contains('modal-open')) return;
            if (pointerHeld || document.querySelector('.idb-holder.is-dragging')) return;
            const vh = window.innerHeight;
            const sy = window.scrollY;
            // scrolling down past the last scene: finish at the footer instead of pulling back
            const end = document.documentElement.scrollHeight - vh;
            const foot = document.getElementById('Footer');
            const last = sections[sections.length - 1];
            const past = sy - (last.offsetTop + last.offsetHeight - vh);
            if (foot && past > 40 && (heading > 0 || end - sy < 40)) {
                if (end - sy > 2) lenis.scrollTo(end, { duration: DUR_L, easing: t => 1 - Math.pow(1 - t, 3) });
                return;
            }
            let best = null, bestRatio = 0, offset = 0;
            // use layout positions (offsetTop), not transformed boxes: sections move during hand-off
            sections.forEach(sec => {
                const h = sec.offsetHeight;
                const top = sec.offsetTop - sy, bottom = top + h;
                if (h <= vh * 1.05) {
                    const ratio = (Math.min(bottom, vh) - Math.max(top, 0)) / Math.min(h, vh);
                    if (ratio >= 0.36 && ratio > bestRatio) { bestRatio = ratio; best = sec; offset = 0; }
                } else if (top > 0 && top < vh * 0.5) {
                    best = sec; bestRatio = 1; offset = 0;           // snap to the top of a tall section
                } else if (bottom < vh && bottom > vh * 0.5) {
                    best = sec; bestRatio = 1; offset = h - vh;      // or align its bottom
                }
            });
            if (!best) return;
            const target = Math.min(best.offsetTop + offset, document.documentElement.scrollHeight - vh);
            if (Math.abs(target - sy) < 2) return;
            lenis.scrollTo(target, { duration: DUR_L, easing: t => 1 - Math.pow(1 - t, 3) });
        }

        function schedule(ms) {
            clearTimeout(timer);
            timer = setTimeout(snap, ms);
        }

        lenis.on('scroll', () => {
            const y = window.scrollY;
            if (Math.abs(y - lastY) > 1) { heading = Math.sign(y - lastY); lastY = y; }
            schedule(140);
        });
        window.addEventListener('resize', () => schedule(300));
        // page restored mid-scroll (reload / back button): settle onto a section
        window.addEventListener('load', () => schedule(400));
    }

    // Split text only once the real fonts are in: lines measured on a fallback font wrap
    // differently. The hero scene is already visible meanwhile. On slow networks the hero
    // text goes ahead after 1.2s; scenes further down can wait longer.
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const fontsOr = ms => Promise.race([fontsReady, new Promise(r => setTimeout(r, ms))]);
    fontsOr(6000).then(() => {
        setupReveals(id => id !== 'Hero');
        footerMark();
    });
    // the hero only needs the two fonts it is set in
    const heroFonts = document.fonts ? Promise.all(['500 1em Montserrat', 'italic 400 1em "Playfair Display"'].map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve();
    Promise.race([heroFonts, new Promise(r => setTimeout(r, 1200))]).then(() => {
        setupReveals(id => id === 'Hero');
        gsap.from('.nav > *', { opacity: 0, y: -14, duration: 0.9, delay: 0.5, stagger: 0.08, ease: OUT, clearProps: 'opacity,transform' });
        done();
    });
    setupSectionFx();
    lenis.on('scroll', updateSectionFx);
    window.addEventListener('scroll', updateSectionFx, { passive: true });
    window.addEventListener('resize', () => { fxSections.forEach(f => { f.last = ''; }); updateSectionFx(); });
    window.addEventListener('load', updateSectionFx);
    setupSnap();

    // Keep every trigger measured against the real layout: re-measure after load,
    // after web fonts swap in, and whenever the page height changes.
    let refreshTimer = null;
    const refreshSoon = () => { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150); };
    window.addEventListener('load', refreshSoon);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshSoon);
    let lastHeight = document.documentElement.scrollHeight;
    new ResizeObserver(() => {
        const h = document.documentElement.scrollHeight;
        if (Math.abs(h - lastHeight) > 1) { lastHeight = h; refreshSoon(); }
    }).observe(document.body);
})();
