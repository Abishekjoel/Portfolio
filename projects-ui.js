/**
 * Projects UI
 *  - renders the featured projects as coffees on the counter (before script.js runs)
 *  - builds the "All Projects" shelf (a cup per project) and the full order ticket
 *  - generates a cover image for any featured project whose screenshot is missing
 */
(function () {
    if (typeof projectsData === 'undefined') return;

    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const imagePath = p => p.image || `assets/projects/${p.slug}.jpg`;
    const bySlug = Object.fromEntries(projectsData.map(p => [p.slug, p]));

    /* ------------------------------------------------------------------ */
    /* Generated cover (used until a real screenshot is added)            */
    /* ------------------------------------------------------------------ */
    const coverCache = {};
    function makeCover(p) {
        if (coverCache[p.slug]) return coverCache[p.slug];
        const W = 1600, H = 1000, h = p.hue ?? 150;
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const x = c.getContext('2d');

        const g = x.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, `hsl(${h}, 32%, 12%)`);
        g.addColorStop(1, `hsl(${(h + 35) % 360}, 38%, 22%)`);
        x.fillStyle = g; x.fillRect(0, 0, W, H);

        const r = x.createRadialGradient(W * 0.78, H * 0.22, 0, W * 0.78, H * 0.22, W * 0.7);
        r.addColorStop(0, `hsla(${h}, 70%, 70%, 0.28)`);
        r.addColorStop(1, 'hsla(0,0%,0%,0)');
        x.fillStyle = r; x.fillRect(0, 0, W, H);

        x.strokeStyle = 'rgba(255,255,255,0.045)'; x.lineWidth = 1;
        for (let i = 0; i <= W; i += 80) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
        for (let j = 0; j <= H; j += 80) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }

        x.fillStyle = 'rgba(255,255,255,0.65)';
        x.font = '600 30px Montserrat, sans-serif';
        if ('letterSpacing' in x) x.letterSpacing = '8px';
        x.fillText(`${p.category === 'company' ? 'COMPANY PROJECT' : 'PERSONAL PROJECT'}  ·  ${p.type.toUpperCase()}`, 120, H - 330);
        if ('letterSpacing' in x) x.letterSpacing = '0px';

        x.fillStyle = 'rgba(255,255,255,0.94)';
        let size = 132;
        x.font = `italic 400 ${size}px "Playfair Display", serif`;
        while (x.measureText(p.title).width > W - 240 && size > 60) { size -= 6; x.font = `italic 400 ${size}px "Playfair Display", serif`; }
        x.fillText(p.title, 120, H - 190);

        x.fillStyle = `hsla(${h}, 60%, 75%, 0.9)`;
        x.fillRect(120, H - 140, 90, 3);

        return (coverCache[p.slug] = c.toDataURL('image/jpeg', 0.86));
    }

    // <img> that falls back to the generated cover when the screenshot is missing
    function imgTag(p, extra = '') {
        return `<img src="${esc(imagePath(p))}" alt="${esc(p.title)}" data-cover="${esc(p.slug)}" ${extra}>`;
    }
    function wireCovers(root) {
        root.querySelectorAll('img[data-cover]').forEach(img => {
            if (img._coverWired) return;
            img._coverWired = true;
            const loaded = () => img.parentElement?.classList.add('is-loaded');
            img.addEventListener('load', loaded);
            if (img.complete && img.naturalWidth) loaded();
            const useCover = () => {
                const p = bySlug[img.dataset.cover];
                if (!p) return;
                const apply = () => { img.src = makeCover(p); };
                document.fonts && document.fonts.ready ? document.fonts.ready.then(apply) : apply();
            };
            img.addEventListener('error', useCover, { once: true });
            if (img.complete && img.naturalWidth === 0) useCover();
        });
    }

    /* ------------------------------------------------------------------ */
    /* The coffee cup: every project has its own colour                    */
    /* ------------------------------------------------------------------ */
    const cupColour = {};
    {
        const counter = ['#a94a28', '#65497f', '#2c7a70', '#34557f', '#b17d26'];       // featured 1-5
        const rest = ['#96404f', '#5c7434', '#6d4c38', '#34557f', '#a94a28', '#5c7434', '#65497f', '#2c7a70', '#96404f'];
        let i = 0;
        projectsData.forEach(p => { cupColour[p.slug] = counter[p.featured - 1] || rest[i++ % rest.length]; });
    }
    const cupArt = p => `
                <svg class="cup-steam" viewBox="0 0 100 100" aria-hidden="true"><path d="M34 98C20 78 48 66 34 44S42 14 34 4"/><path d="M52 98C66 76 38 62 54 40S46 12 54 0"/><path d="M70 98C58 80 82 68 68 48S76 20 70 10"/></svg>
                <svg class="cup-art" viewBox="0 0 160 240" aria-hidden="true">
                    <path class="cup-body" d="M14 36 31 228Q32 235 40 236.5 80 241 120 236.5 128 235 129 228L146 36Z"/>
                    <path class="cup-sleeve" d="M15.5 84Q80 96 144.5 84L135.5 184Q80 197 24.5 184Z"/>
                    <path class="cup-seam" d="M17 89.5Q80 101.5 143 89.5M24.5 178.5Q80 191.5 135.5 178.5"/>
                    <path class="cup-lid" d="M22 25 27 8Q28 4 34 4H126Q132 4 133 8L138 25Z"/>
                    <rect class="cup-lid" x="7" y="24" width="146" height="14" rx="6"/>
                    <path class="cup-line" d="M30 13H130M66 7.5H94"/>
                    <path class="cup-light" d="M14 36 31 228Q32 235 40 236.5 80 241 120 236.5 128 235 129 228L146 36Z"/>
                    <path class="cup-glint" d="M30 46 34 82M42 198 45 226"/>
                </svg>
                <span class="cup-name"><b>${esc(p.title)}</b><i>${esc(p.type)}</i></span>`;

    /* ------------------------------------------------------------------ */
    /* 1. Coffees on the counter (featured projects) and the pictures for  */
    /*    their order ticket; script.js serves them                        */
    /* ------------------------------------------------------------------ */
    const cups = document.getElementById('projCups');
    if (cups) {
        const featured = projectsData.filter(p => p.featured).sort((a, b) => a.featured - b.featured);
        cups.innerHTML = featured.map(p => `
            <li><button type="button" class="cup" style="--cup:${cupColour[p.slug]}" aria-pressed="false" data-slug="${esc(p.slug)}" data-title="${esc(p.title)}" data-type="${esc(p.type)}" data-short="${esc(p.short)}">
                ${cupArt(p)}
            </button></li>`).join('');
        const pics = document.getElementById('ticketPics');
        pics.innerHTML = featured.map(p => `<span class="ticket-pic">${imgTag(p, 'draggable="false" loading="lazy" decoding="async"')}</span>`).join('');
        wireCovers(pics);
    }

    /* ------------------------------------------------------------------ */
    /* 2. Inside the cafe: every project on the shelves, and the full      */
    /*    order ticket of the chosen one on the counter                    */
    /* ------------------------------------------------------------------ */
    const count = f => projectsData.filter(p => f === 'all' || p.category === f).length;
    const filterButton = (f, label) => `<button type="button" data-filter="${f}" aria-pressed="false">${label} <span>${count(f)}</span></button>`;

    const gallery = document.createElement('div');
    gallery.className = 'pg';
    gallery.id = 'projectGallery';
    gallery.setAttribute('role', 'dialog');
    gallery.setAttribute('aria-modal', 'true');
    gallery.setAttribute('aria-hidden', 'true');
    gallery.innerHTML = `
        <img class="pg-scene" alt="">
        <div class="pg-shelf" id="pgShelf">
            <header class="pg-head">
                <div>
                    <h2 class="pg-title" id="pgTitle">All <em>Projects</em></h2>
                    <p class="pg-sub">Client work from my time in industry and personal builds in AI and full stack development.</p>
                </div>
                <div class="pg-tools">
                    <div class="pg-filters" role="group" aria-label="Filter projects">
                        ${filterButton('all', 'All')}${filterButton('company', 'Company')}${filterButton('personal', 'Personal')}
                    </div>
                    <a class="pg-gh" href="${GITHUB_PROFILE}" target="_blank" rel="noopener"><i class="fa-brands fa-github"></i> All repositories</a>
                </div>
            </header>
            <div class="pg-shelf-scroll" id="pgShelfScroll" data-lenis-prevent><ul class="pg-cups" id="pgList"></ul></div>
        </div>
        <div class="pg-order" id="pgOrder">
            <button type="button" class="pg-back" data-pg-back><span>&#8592;</span> All projects</button>
            <div class="pg-mycup" id="pgCup" aria-hidden="true"></div>
            <div class="pg-ticket" id="pgTicket">
                <div class="pg-ticket-scroll" id="pgScroll" data-lenis-prevent tabindex="-1"><article class="pg-sheet" id="pgSheet"></article></div>
            </div>
            <nav class="pg-turn" id="pgTurn" aria-label="More projects"></nav>
        </div>
        <button type="button" class="pg-close" data-pg-close aria-label="Close">&times;</button>`;
    document.body.appendChild(gallery);

    const $ = id => gallery.querySelector('#' + id);
    const list = $('pgList'), shelf = $('pgShelf'), order = $('pgOrder'), myCup = $('pgCup'), ticket = $('pgTicket'),
        scroller = $('pgScroll'), sheet = $('pgSheet'), turns = $('pgTurn');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const still = () => reduced.matches || document.documentElement.classList.contains('motion-off');
    const EASE = 'cubic-bezier(.16,1,.3,1)';
    let shown = [];            // projects in the current filter
    let current = null;        // slug on the ticket
    let turn = 0;              // latest choice wins when clicking quickly
    let direct = false;        // opened straight on a ticket, not from the shelf
    let lastFocus = null;

    const isOpen = () => gallery.classList.contains('open');
    const isOrder = () => gallery.classList.contains('is-order');

    function renderShelf(filter) {
        shown = projectsData.filter(p => filter === 'all' || p.category === filter);
        gallery.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === filter));
        const rows = shown.length > 5 ? 2 : 1;       // wide screens: two full shelves, or one with bigger cups
        list.style.setProperty('--n', Math.ceil(shown.length / rows));
        list.style.setProperty('--r', rows);
        list.innerHTML = shown.map((p, i) => `
            <li style="--d:${i}"><button type="button" class="cup" style="--cup:${cupColour[p.slug]}" data-slug="${esc(p.slug)}">${cupArt(p)}</button></li>`).join('');
        $('pgShelfScroll').scrollTop = 0;
    }

    // "Frontend — React + Vite" reads as a step name and its detail
    const step = s => {
        const [head, ...rest] = s.split(' — ');
        return rest.length ? `<b>${esc(head)}:</b> ${esc(rest.join(' — '))}` : esc(s);
    };
    function sheetHtml(p, img) {
        return `
            <div class="ticket-top"><span>${p.category === 'company' ? 'Company project' : 'Personal project'}</span><span>${esc(p.type)}</span></div>
            <header class="pg-d-head">
                ${img ? '<figure class="pg-print"></figure>' : ''}
                <div>
                    <h3 class="pg-d-title" id="pgDetailTitle">${esc(p.title)}</h3>
                    <p class="pg-d-desc">${esc(p.description)}</p>
                    ${p.live || p.github ? `<div class="pg-d-links">
                        ${p.live ? `<a class="pg-btn" href="${esc(p.live)}" target="_blank" rel="noopener">Visit live site <span>&#8599;</span></a>` : ''}
                        ${p.github ? `<a class="pg-btn" href="${esc(p.github)}" target="_blank" rel="noopener"><i class="fa-brands fa-github"></i> View on GitHub</a>` : ''}
                    </div>` : '<p class="pg-d-note">Source code available on request.</p>'}
                </div>
            </header>
            <div class="pg-d-cols">
                ${p.highlights ? `<div><h4 class="pg-d-label">Highlights</h4><ul class="pg-highlights">${p.highlights.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
                ${p.flow ? `<div><h4 class="pg-d-label">How it works</h4><ol class="pg-flow">${p.flow.map(s => `<li><p>${step(s)}</p></li>`).join('')}</ol></div>` : ''}
                <div><h4 class="pg-d-label">Tech &amp; scope</h4><ul class="sm-tech">${(p.stack || p.tags).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
            </div>`;
    }
    function turnHtml(p) {
        const at = shown.indexOf(p), n = shown.length;
        if (n < 2) return '';
        const prev = shown[(at - 1 + n) % n], next = shown[(at + 1) % n];
        return `
            <button type="button" data-turn="-1" aria-label="Previous project: ${esc(prev.title)}"><span>&#8592;</span><b>${esc(prev.title)}</b></button>
            <button type="button" data-turn="1" aria-label="Next project: ${esc(next.title)}"><b>${esc(next.title)}</b><span>&#8594;</span></button>`;
    }

    // Screenshot, or null when the file does not exist (the ticket is then only text)
    const shots = {};
    function loadShot(p) {
        return shots[p.slug] ||= new Promise(done => {
            const img = new Image();
            img.alt = `Screenshot of ${p.title}`;
            img.onload = () => done(img);
            img.onerror = () => done(null);
            img.src = imagePath(p);
        });
    }

    // from: the cup on the shelf that was picked, or the direction (1 / -1) when stepping
    async function serve(slug, from) {
        const p = bySlug[slug];
        if (!p) return;
        const mine = ++turn;
        const start = from instanceof Element ? from.getBoundingClientRect() : null;
        const turned = turns.contains(document.activeElement) ? document.activeElement.dataset.turn : null;
        current = slug;
        const img = await loadShot(p);
        if (mine !== turn || !isOpen()) return;       // another project was picked meanwhile, or closed

        sheet.innerHTML = sheetHtml(p, img);
        sheet.classList.toggle('is-text', !img);
        if (img) sheet.querySelector('.pg-print').append(img);
        myCup.innerHTML = `<div class="cup is-served" style="--cup:${cupColour[slug]}">${cupArt(p)}</div>`;
        turns.innerHTML = turnHtml(p);
        if (turned) turns.querySelector(`[data-turn="${turned}"]`)?.focus({ preventScroll: true });
        scroller.scrollTop = 0;
        setScreen(true);

        if (!still()) {
            ticket.animate([{ transform: 'translateY(55%)' }, { transform: 'none' }], { duration: 750, easing: EASE });
            const cup = myCup.firstElementChild, end = cup.getBoundingClientRect();
            if (start && end.width) {                 // the picked cup comes down to the counter
                cup.animate([{ transform: `translate(${start.left + start.width / 2 - end.left - end.width / 2}px, ${start.bottom - end.bottom}px) scale(${start.width / end.width})` }, { transform: 'none' }], { duration: 800, easing: EASE });
            } else if (from) {
                cup.animate([{ transform: `translateX(${70 * from}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: EASE });
            }
        }
        const next = shown[(shown.indexOf(p) + 1) % shown.length];
        if (next && next.image) loadShot(next);
    }
    const turnTo = by => {
        const at = shown.findIndex(p => p.slug === current);
        serve(shown[(at + by + shown.length) % shown.length].slug, by);
    };

    function setScreen(onOrder) {
        gallery.classList.toggle('is-order', onOrder);
        gallery.setAttribute('aria-labelledby', onOrder ? 'pgDetailTitle' : 'pgTitle');
        shelf.inert = onOrder;
        order.inert = !onOrder;
    }

    function openGallery(slug) {
        gallery.querySelector('.pg-scene').src = 'assets/posters/projects.webp';   // fetched on first use
        direct = typeof slug === 'string' && !!bySlug[slug];
        lastFocus = document.activeElement;
        current = null;
        gallery.classList.add('open');
        gallery.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        renderShelf('all');
        setScreen(false);
        gallery.classList.toggle('is-direct', direct);       // keeps the shelf from flashing first
        if (direct) serve(slug);
        gallery.querySelector('.pg-close').focus({ preventScroll: true });
    }

    function closeGallery() {
        if (!isOpen()) return;
        turn++;
        gallery.classList.remove('open');
        gallery.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    function backToShelf() {
        turn++;
        direct = false;
        gallery.classList.remove('is-direct');
        setScreen(false);
        const cup = list.querySelector(`[data-slug="${current}"]`);
        cup?.focus({ preventScroll: true });
        cup?.scrollIntoView({ block: 'nearest' });
    }

    // events
    gallery.addEventListener('click', e => {
        if (e.target.closest('[data-pg-close]')) return closeGallery();
        if (e.target.closest('[data-pg-back]')) return backToShelf();
        const f = e.target.closest('[data-filter]');
        if (f) return renderShelf(f.dataset.filter);
        const by = e.target.closest('[data-turn]');
        if (by) return turnTo(+by.dataset.turn);
        const cup = e.target.closest('.pg-cups .cup');
        if (!cup) return;
        serve(cup.dataset.slug, cup).then(() => { if (isOrder()) gallery.querySelector('.pg-back').focus({ preventScroll: true }); });
    });
    document.addEventListener('keydown', e => {
        if (!isOpen()) return;
        if (e.key === 'Escape') isOrder() && !direct ? backToShelf() : closeGallery();
        else if (e.key === 'ArrowRight' && isOrder()) turnTo(1);
        else if (e.key === 'ArrowLeft' && isOrder()) turnTo(-1);
        else if (e.key === 'Tab') {      // keep focus inside the dialog
            const stops = [...gallery.querySelectorAll('button, a[href]')].filter(el => !el.closest('[inert]') && el.getClientRects().length);
            const first = stops[0], last = stops[stops.length - 1];
            if (document.activeElement === (e.shiftKey ? first : last)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
        }
    });

    document.querySelectorAll('[data-open-projects]').forEach(el => el.addEventListener('click', e => {
        e.preventDefault();
        openGallery();
    }));

    // public API (the order ticket opens its page)
    window.openProjectGallery = () => openGallery();
    window.openProjectDetail = slug => openGallery(slug);
})();
