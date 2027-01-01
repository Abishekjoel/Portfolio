// =============================================================================
// Background motion: videos play only while their scene is on screen, download
// only when the visitor gets close (phones get a smaller, upright cut; with data
// saver on, only the still picture shows), and can be paused from the nav (WCAG 2.2.2).
// Everything else that moves by itself asks siteMotion.off before running.
// =============================================================================
const siteMotion = (function () {
    const KEY = 'aj-motion';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stored = null;
    try { stored = localStorage.getItem(KEY); } catch { /* storage blocked */ }
    const state = { off: stored ? stored === 'off' : reduced };

    const videos = [...document.querySelectorAll(
        '.hero-video, .about-video, .skills-video, .proj-video, .contact-video'
    )];
    const near = new Set();
    const phone = matchMedia('(max-width: 768px) and (orientation: portrait)');
    const saveData = !!navigator.connection?.saveData;
    let loaded = document.readyState === 'complete';    // the page itself goes first
    if (!loaded) addEventListener('load', () => { loaded = true; sync(); watchPosters(); }, { once: true });

    function source(v) {
        const src = `assets/video/${v.dataset.video}${phone.matches ? '-phone' : ''}.mp4`;
        if (v.getAttribute('src') !== src) v.src = src;
    }
    phone.addEventListener('change', () => { videos.forEach(v => { if (v.hasAttribute('src')) source(v); }); sync(); });

    function sync() {
        videos.forEach(v => {
            if (near.has(v) && !state.off && !document.hidden && loaded && !saveData) {
                source(v);
                if (!v.paused) return;
                v.muted = true;
                v.play().catch(() => { /* autoplay blocked: retried on the first gesture */ });
            } else if (!v.paused) v.pause();
        });
    }

    const io = new IntersectionObserver(entries => {
        entries.forEach(e => near[e.isIntersecting ? 'add' : 'delete'](e.target));
        sync();
    }, { rootMargin: '-4% 0px' });
    videos.forEach(v => io.observe(v));

    // still pictures: fetched one screen before they are needed, after the first screen is done
    function watchPosters() {
        const posters = new IntersectionObserver((entries, obs) => entries.forEach(e => {
            if (!e.isIntersecting) return;
            e.target.classList.add('has-poster');
            obs.unobserve(e.target);
        }), { rootMargin: '150% 0px' });
        videos.forEach(v => posters.observe(v));
    }
    if (loaded) watchPosters();

    ['click', 'keydown', 'touchstart'].forEach(type =>
        document.addEventListener(type, sync, { passive: true, once: true }));
    document.addEventListener('visibilitychange', sync);

    const buttons = document.querySelectorAll('[data-motion-toggle]');
    function paint() {
        document.documentElement.classList.toggle('motion-off', state.off);
        const label = state.off ? 'Play background motion' : 'Pause background motion';
        buttons.forEach(b => {
            b.setAttribute('aria-pressed', String(state.off));
            b.setAttribute('aria-label', label);
            if (b.title) b.title = label;
        });
    }
    buttons.forEach(b => b.addEventListener('click', () => {
        state.off = !state.off;
        try { localStorage.setItem(KEY, state.off ? 'off' : 'on'); } catch { /* storage blocked */ }
        paint();
        sync();
    }));
    paint();
    return state;
})();

// =============================================================================
// Navigation: active link, gliding underline, fullscreen menu
// =============================================================================
(function () {
    const nav = document.querySelector('.nav');
    const list = document.querySelector('.nav-links');
    const links = [...document.querySelectorAll('.nav-links a, .menu-list a')];
    const sections = [...document.querySelectorAll('body > section')];
    const menu = document.getElementById('siteMenu');
    const toggle = document.getElementById('navToggle');
    let current = '';

    function underline(link) {
        if (!link) return;
        list.style.setProperty('--x', link.offsetLeft + 'px');
        list.style.setProperty('--w', link.offsetWidth);
    }
    const activeLink = () => list.querySelector('a.active');

    function update() {
        nav.classList.toggle('is-scrolled', window.scrollY > 20);
        const y = window.scrollY + window.innerHeight / 3;
        // between two scenes the last one stays active
        const hit = sections.filter(s => y >= s.offsetTop).pop();
        if (!hit || hit.id === current) return;
        current = hit.id;
        links.forEach(a => {
            const on = a.getAttribute('href') === '#' + current;
            a.classList.toggle('active', on);
            on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
        });
        underline(activeLink());
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', () => { underline(activeLink()); if (innerWidth > 1000) setMenu(false); });
    document.fonts?.ready.then(() => underline(activeLink()));
    update();

    list.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a) underline(a); });
    list.addEventListener('focusin', e => underline(e.target.closest('a')));
    list.addEventListener('pointerleave', () => underline(activeLink()));
    list.addEventListener('focusout', () => underline(activeLink()));

    // fullscreen menu: closed = inert, so its links are never in the tab order
    const isOpen = () => document.documentElement.classList.contains('menu-open');
    function setMenu(open) {
        if (open === isOpen()) return;
        document.documentElement.classList.toggle('menu-open', open);
        document.body.classList.toggle('modal-open', open);
        menu.inert = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        // keep keyboard focus inside the nav bar + menu
        document.querySelectorAll('body > section, body > footer, .joe-root').forEach(el => { el.inert = open; });
        if (!open && menu.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    }
    toggle.addEventListener('click', () => setMenu(!isOpen()));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    // the menu itself covers the jump, so the page moves underneath it at once
    document.querySelectorAll('.menu-list a, .nav-actions a, .logo').forEach(a => a.addEventListener('click', e => {
        if (!isOpen()) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        const target = document.querySelector(a.getAttribute('href'));
        setMenu(false);
        if (window.lenis) { window.lenis.start(); window.lenis.scrollTo(target.offsetTop, { immediate: true, force: true }); }
        else window.scrollTo({ top: target.offsetTop, behavior: 'instant' });
        history.pushState(null, '', a.getAttribute('href'));
    }));
})();

// =============================================================================
// Glass cards: light follows the pointer
// =============================================================================
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', e => {
        const card = e.target.closest?.('.about-card');
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
    }, { passive: true });
}

// =============================================================================
// Counters: totals come from projects-data.js / skills-data.js, never typed in
// =============================================================================
(function () {
    const box = document.getElementById('siteStats');
    if (!box || typeof projectsData === 'undefined' || typeof skillsData === 'undefined') return;
    const tools = new Set(Object.values(skillsData).flatMap(s => s.technologies || []));
    const stats = [
        [projectsData.length, 'Projects'],
        [projectsData.filter(p => p.category === 'company').length, 'Company builds'],
        [tools.size, 'Tools & methods']
    ];
    box.innerHTML = stats.map(([n, label]) => `<div><dt>${label.replace('&', '&amp;')}</dt><dd data-count="${n}">${n}</dd></div>`).join('');
    box.hidden = false;
})();

// Skills section: reveal cards when scrolled into view
const skillsSection = document.getElementById('Skills');
if (skillsSection) {
    const skillsObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                skillsSection.classList.add('in-view');
                setTimeout(() => skillsSection.classList.add('is-settled'), 1900);
                skillsObserver.disconnect();
            }
        });
    }, { threshold: 0.2 });
    skillsObserver.observe(skillsSection);
}

// Skills section: click a card to open its detail modal
const skillModal = document.getElementById('skillModal');
let lastFocusedCard = null;

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const skillCards = [...document.querySelectorAll('.skill-card[data-skill]')];
// each skill gets one of the site's own scenes as its cover
const skillScenes = { 'fullstack': 'projects', 'ai-ml': 'about', 'project-mgmt': 'hero', 'ui-ux': 'contact' };
let skillIndex = 0;

function fillSkillModal(i) {
    const n = skillCards.length;
    skillIndex = (i + n) % n;
    const card = skillCards[skillIndex];
    const data = skillsData[card.dataset.skill];
    const $ = id => document.getElementById(id);
    lastFocusedCard = card;

    $('smScene').src = `assets/posters/${skillScenes[card.dataset.skill] || 'skills'}.webp`;
    $('smIcon').innerHTML = card.querySelector('.skill-card-icon')?.innerHTML || '';
    $('smBadge').textContent = data.badge || '';
    $('smTitle').textContent = data.detailTitle || data.screenTitle || '';
    $('smSubtitle').textContent = data.subtitle || data.detailDesc || '';
    $('smNextName').textContent = skillCards[(skillIndex + 1) % n].querySelector('h3').textContent;
    $('smNext').setAttribute('aria-label', 'Next skill: ' + $('smNextName').textContent);

    $('smSkills').innerHTML = (data.skills || []).map(s => `
        <div class="sm-skill"><h5>${escapeHtml(s.name)}</h5><p>${escapeHtml(s.description || '')}</p></div>`).join('');
    $('smTech').innerHTML = (data.technologies || []).map(t => `<li>${escapeHtml(t)}</li>`).join('');
    $('smProjects').innerHTML = (data.projects || []).map(p => `
        <div class="sm-project">
            <h5>${escapeHtml(p.title)}</h5>
            <p>${escapeHtml(p.description || '')}<small>${(p.tags || []).map(escapeHtml).join(', ')}</small></p>
        </div>`).join('');
    $('smProjectsBlock').hidden = !(data.projects || []).length;
    skillModal.classList.toggle('is-short', $('smProjectsBlock').hidden);
    $('smInfo').textContent = data.additionalInfo || '';
    $('smInfo').hidden = !data.additionalInfo;
    $('smBody').scrollTop = 0;
    skillModal.querySelector('.skill-modal-dialog').scrollTop = 0;
}

// previous / next: the old page lifts at the spine, the new one settles in its place
let turning = false;
function turnSkillPage(step) {
    if (turning) return;
    const page = document.getElementById('smBody');
    const cover = [...skillModal.querySelectorAll('.sm-scene, .sm-icon, .sm-intro')];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return fillSkillModal(skillIndex + step);
    turning = true;
    const out = { duration: 180, easing: 'ease-in', fill: 'forwards' };
    const leaving = [
        page.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-24 * step}px)` }], out),
        ...cover.map(el => el.animate([{ opacity: 1 }, { opacity: 0 }], out))
    ];
    Promise.allSettled(leaving.map(a => a.finished)).then(() => {
        fillSkillModal(skillIndex + step);
        leaving.forEach(a => a.cancel());
        const settle = { duration: 550, easing: 'cubic-bezier(.16,1,.3,1)' };
        page.animate([{ opacity: 0, transform: `translateX(${32 * step}px)` }, { opacity: 1, transform: 'none' }], settle);
        cover.forEach(el => el.animate([{ opacity: 0 }, { opacity: 1 }], settle));
        turning = false;
    });
}

function openSkillModal(card) {
    if (!skillModal || typeof skillsData === 'undefined' || !skillsData[card.dataset.skill]) return;
    fillSkillModal(skillCards.indexOf(card));
    skillModal.classList.add('open');
    skillModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    skillModal.querySelector('.skill-modal-close').focus({ preventScroll: true });
}

function closeSkillModal() {
    if (!skillModal || !skillModal.classList.contains('open')) return;
    skillModal.classList.remove('open');
    skillModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocusedCard) lastFocusedCard.focus({ preventScroll: true });
}

skillCards.forEach(card => {
    card.addEventListener('click', () => openSkillModal(card));
    card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSkillModal(card); }
    });
});

if (skillModal) {
    skillModal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeSkillModal));
    document.getElementById('smPrev').addEventListener('click', () => turnSkillPage(-1));
    document.getElementById('smNext').addEventListener('click', () => turnSkillPage(1));
    document.addEventListener('keydown', e => {
        if (!skillModal.classList.contains('open')) return;
        if (e.key === 'Escape') closeSkillModal();
        else if (e.key === 'ArrowRight') turnSkillPage(1);
        else if (e.key === 'ArrowLeft') turnSkillPage(-1);
        else if (e.key === 'Tab') {   // keep focus inside the notebook
            const stops = [...skillModal.querySelectorAll('button')];
            const edge = e.shiftKey ? stops[0] : stops[stops.length - 1];
            if (document.activeElement === edge) { e.preventDefault(); stops[e.shiftKey ? stops.length - 1 : 0].focus(); }
        }
    });
}

// =============================================================================
// Projects: coffees on the cafe counter. Choosing a cup serves it: it steams and
// its order ticket comes up. The ticket, or the same cup again, opens the project.
// =============================================================================
(function () {
    const list = document.getElementById('projCups');
    const cups = list ? [...list.querySelectorAll('.cup')] : [];
    if (!cups.length) return;
    const el = id => document.getElementById(id);
    const ticket = el('projTicket');
    const pics = [...el('ticketPics').children];
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let served = null;

    function serve(cup) {
        const first = !served;
        served = cup;
        const n = cups.indexOf(cup);
        cups.forEach(c => {
            c.classList.toggle('is-served', c === cup);
            c.setAttribute('aria-pressed', c === cup);
        });
        pics.forEach((p, i) => p.classList.toggle('is-on', i === n));
        el('ticketNo').textContent = `Order ${n + 1} of ${cups.length}`;
        el('ticketType').textContent = cup.dataset.type;
        el('ticketTitle').textContent = cup.dataset.title;
        el('projShort').textContent = cup.dataset.short;
        if (first || still.matches || document.documentElement.classList.contains('motion-off')) return;
        ticket.animate([{ translate: '0 60%' }, { translate: '0 0' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    const open = () => window.openProjectDetail(served.dataset.slug);

    cups.forEach(cup => cup.addEventListener('click', () => cup === served ? open() : serve(cup)));
    el('projView').addEventListener('click', open);
    serve(cups[0]);
})();

// =============================================================================
// Contact section — reveal on scroll + form handling
// =============================================================================
(function () {
    const section = document.getElementById('Contact');
    if (!section) return;

    new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) {
            section.classList.add('in-view');
            obs.disconnect();
        }
    }, { threshold: 0.2 }).observe(section);

    const form = document.getElementById('contactForm');
    const status = document.getElementById('contactStatus');
    if (!form) return;

    const fields = [...form.querySelectorAll('.contact-field input, .contact-field textarea')];
    const button = form.querySelector('.contact-send');
    fields.forEach(el => {
        el.addEventListener('input', () => el.closest('.contact-field').classList.remove('is-invalid'));
    });

    // POST to our own server (api/contact.js), which e-mails the message
    async function send(data) {
        const post = url => fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
            signal: AbortSignal.timeout(25000)
        });
        let response = await post('/api/contact');
        // VS Code Live Server only serves files: ask dev-server.js instead
        const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.port !== '3000';
        if (local && (response.status === 404 || response.status === 405)) response = await post('http://localhost:3000/api/contact');
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.ok) throw Object.assign(new Error(result.error || 'Your message could not be sent right now.'), { retryOnly: response.status === 400 || response.status === 429 });
    }

    form.addEventListener('submit', async e => {
        e.preventDefault();
        if (button.disabled) return;
        let valid = true;
        fields.forEach(el => {
            const ok = el.value.trim() !== '' && el.checkValidity();
            el.closest('.contact-field').classList.toggle('is-invalid', !ok);
            if (!ok) valid = false;
        });
        if (!valid) {
            status.textContent = 'Please fill in all fields with a valid email.';
            return;
        }

        const data = Object.fromEntries(['name', 'email', 'message', 'website'].map(key => [key, form.elements.namedItem(key).value.trim()]));
        button.disabled = true;
        status.textContent = 'Sending your message...';
        try {
            await send(data);
            status.textContent = `Thanks, ${data.name}! Your message is on its way to me.`;
            form.reset();
        } catch (err) {
            // the text stays in the form, and the visitor can still send it from their own e-mail app
            status.textContent = err.retryOnly ? err.message : 'Your message could not be sent from here. ';
            if (!err.retryOnly) {
                const link = document.createElement('a');
                link.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(`Portfolio message from ${data.name}`)}&body=${encodeURIComponent(`${data.message}\n\n${data.name} (${data.email})`)}`;
                link.textContent = 'Send it with your email app instead';
                status.append(link);
            }
        } finally {
            button.disabled = false;
            if (document.activeElement === document.body) button.focus({ preventScroll: true });  // disabling it dropped the focus
        }
    });
})();
