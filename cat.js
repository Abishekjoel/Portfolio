/**
 * Joe, the white cat who lives on the page. He strolls along the bottom of the
 * window, sits, looks at the pointer and naps. Pointing at him makes him stop and
 * talk, stroking makes him purr, and a click opens the chat (chatbot.js).
 */
(function () {
    const root = document.getElementById('joeRoot');
    const cat = document.getElementById('joeLauncher');
    if (!root || !cat) return;

    /* ── The drawing: one head, three poses (each drawn in a 200 x 150 box) ── */
    const head = `
        <g class="cat-ear cat-ear-l"><path d="M-29-3C-31-16-32-28-29-38-28-41-25-40-23-38-17-33-11-28-7-22Z"/><path class="cat-pink" d="M-25-15C-26-22-26-28-25-31-20-27-16-24-13-20Z"/></g>
        <g class="cat-ear cat-ear-r"><path d="M29-3C31-16 32-28 29-38 28-41 25-40 23-38 17-33 11-28 7-22Z"/><path class="cat-pink" d="M25-15C26-22 26-28 25-31 20-27 16-24 13-20Z"/></g>
        <path d="M-31 1C-31-16-18-24-3-24L0-27 2-24C18-24 31-16 31 1 31 5 33 7 34 10 31 10 30 11 28 13 23 21 13 24 0 24S-23 21-28 13C-30 11-31 10-34 10-33 7-31 5-31 1Z"/>
        <path class="cat-shade" d="M28 12C31 6 31-4 27-11 25 6 14 15-6 16-16 16-23 14-28 11-23 20-13 23 0 23S23 20 28 12Z"/>
        <g class="cat-face">
            <g class="cat-eyes"><ellipse cx="-13" cy="3" rx="4.3" ry="5"/><ellipse cx="13" cy="3" rx="4.3" ry="5"/><circle cx="-11.6" cy="1.6" r="1.6"/><circle cx="14.4" cy="1.6" r="1.6"/><path d="M-19 .8Q-14-4.4-8 .2M19 .8Q14-4.4 8 .2"/></g>
            <path class="cat-lids" d="M-18.5 2Q-13 7-7.5 2.5M18.5 2Q13 7 7.5 2.5"/>
            <path class="cat-happy" d="M-18 4.5Q-13-3-8 4.5M8 4.5Q13-3 18 4.5"/>
            <ellipse class="cat-blush" cx="-20.5" cy="10.5" rx="4.8" ry="2.6"/><ellipse class="cat-blush" cx="20.5" cy="10.5" rx="4.8" ry="2.6"/>
            <path class="cat-nose" d="M-2.5 8.5Q0 7.7 2.5 8.5L0 11.2Z"/><path class="cat-mouth" d="M0 11.2Q-.6 15-5 13.2M0 11.2Q.6 15 5 13.2"/>
        </g>`;
    const collar = '<path class="cat-collar" d="M-19 0Q0 9 19 0"/><circle class="cat-bell" cx="0" cy="7" r="4.2"/>';
    const tail = d => `<path class="cat-tail-line" d="${d}"/><path class="cat-tail-fill" d="${d}"/>`;
    const leg = 'M-7.5-8V22C-7.5 28-4 29.5 1 29.5H7C12 29.5 12 23 7.5 22V-8';
    const POSES = `
        <g class="pose pose-walk">
            <g class="walk-body">
                <g class="walk-tail">${tail('M50 82C30 82 22 66 27 48 30 38 24 33 19 34')}</g>
                <g class="is-far"><g transform="translate(70 104)"><path class="leg leg-b" d="${leg}"/></g><g transform="translate(124 104)"><path class="leg leg-a" d="${leg}"/></g></g>
                <g transform="translate(58 104)"><path class="leg leg-a" d="${leg}"/></g><g transform="translate(111 104)"><path class="leg leg-b" d="${leg}"/></g>
                <path d="M45 93C42 75 55 68 74 69 88 70 104 72 118 69 131 67 138 76 136 90 134 105 120 111 104 110 92 109 80 110 68 111 54 112 46 106 45 93Z"/>
                <path class="cat-patch" d="M46.5 96C58 102 74 100 92 101 112 102 128 99 135 86 134 103 120 109.5 104 109 92 108 80 109 68 110 55 111 47.5 105 46.5 96Z"/>
                <g transform="translate(141 80) rotate(-4) scale(.82)">${collar}</g>
                <g transform="translate(143 58)"><g class="cat-head">${head}</g></g>
            </g>
        </g>
        <g class="pose pose-sit">
            <g class="sit-tail">${tail('M124 126C150 134 166 122 160 104 157 95 163 90 168 92')}</g>
            <g class="sit-body">
                <path d="M80 80C66 94 56 112 60 126 62 134 70 135 80 135H120C130 135 138 134 140 126 144 112 134 94 120 80Z"/>
                <path class="cat-shade" d="M124 86C132 100 133 118 122 124 112 127 90 127 78 125 70 123 64 118 63 112 58 124 60 134 78 134H122C138 134 143 124 137 108 133 98 129 91 124 86Z"/>
                <path class="cat-fold" d="M72 131C64 122 68 108 78 104M128 131C136 122 132 108 122 104"/>
                <path d="M87 104C88 112 87 120 86.5 126 81 128 82 135.5 88 135.5H100V112 135.5H112C118 135.5 119 128 113.5 126 113 120 112 112 113 104"/>
                <path class="cat-fold" d="M93 97 96 103 100 99 104 103 107 97"/>
            </g>
            <g transform="translate(100 82)">${collar}</g>
            <g transform="translate(100 60)"><g class="cat-head">${head}</g></g>
        </g>
        <g class="pose pose-sleep">
            <g class="sleep-body">
                <path d="M44 124C42 98 70 86 104 87 140 88 164 104 161 124 160 134 150 135 140 135H62C50 135 45 133 44 124Z"/>
                <path class="cat-shade" d="M112 132H140C150 132 157 131 158.5 121 162 133 150 133.5 140 133.5H112Z"/>
                <path class="cat-fold" d="M128 104C146 108 150 122 142 131"/>
            </g>
            ${tail('M150 128C130 137 104 136 92 128')}
            <g transform="translate(74 109) rotate(-7)"><g class="cat-head">${head}</g></g>
            <g class="cat-zzz"><path d="M104 74H112L104 84H112"/><path d="M118 58H128L118 70H128"/><path d="M135 38H147L135 52H147"/></g>
        </g>`;
    root.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><linearGradient id="catFur" x1=".3" y1="0" x2=".6" y2="1"><stop stop-color="#fffdf6"/><stop offset=".55" stop-color="#f7f2ea"/><stop offset="1" stop-color="#dcd9e4"/></linearGradient></svg>`);
    cat.innerHTML = `
        <span class="cat-bubble" aria-hidden="true"><b></b><small>Click me to chat</small></span>
        <span class="cat-flip"><svg class="cat-svg" viewBox="0 0 200 150" aria-hidden="true"><ellipse class="cat-shadow" cx="100" cy="136" rx="56" ry="6"/>${POSES}</svg><span class="cat-hit"></span></span>`;
    root.querySelectorAll('[data-joe-cat]').forEach(el => { el.innerHTML = `<svg class="cat-svg" viewBox="-38 -42 76 72">${head}</svg>`; });

    /* ── What he says when you point at him, by section ── */
    const LINES = {
        Hero: ['Want to know about my master?', 'My master built this whole place. I supervised.'],
        About: ['My master has a good story. Ask me!', 'Want to know my master better?'],
        Skills: ['Curious what my master can do?', 'I know all my master\'s tricks. Ask me!'],
        Projects: ['My master made all of these. Want details?', 'Which one do you like? I can tell you more.'],
        Contact: ['Want to say hi to my master?', 'I can tell you how to reach my master.']
    };
    const HELLO = 'Meow! Want to know about my master?';
    const PURR = 'Prrr... right there.';
    const WOKEN = 'Mrrp? I was not asleep.';

    const bubble = cat.querySelector('.cat-bubble'), words = bubble.querySelector('b');
    const flip = cat.querySelector('.cat-flip');
    const html = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const still = () => reduced.matches || html.classList.contains('motion-off');
    const isOpen = () => root.classList.contains('is-open');
    const rand = (a, b) => a + Math.random() * (b - a);
    const SPEED = 62;                       // pixels a second, matched to his steps

    let x = 0, target = null, facing = 1;
    let next = 0, frame = 0, last = 0;      // next decision; walking loop
    let hovered = false, talking = 0;
    // stay put and quiet while a visitor is using the contact form
    const isWriting = () => !!document.activeElement?.closest('#contactForm');
    let awake = 0;                           // things done since his last nap
    let pointer = null, said = 0, stroke = 0;

    const width = () => cat.offsetWidth;
    const maxX = () => innerWidth - width() - 8;
    const place = () => { cat.style.transform = `translateX(${x.toFixed(1)}px)`; };
    const pose = name => { cat.dataset.pose = name; };
    const face = dir => { facing = dir; flip.style.transform = dir < 0 ? 'scaleX(-1)' : ''; };

    const section = () => {
        const mid = innerHeight / 2;
        const now = [...document.querySelectorAll('body > section[id]')].find(el => { const r = el.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
        return now ? now.id : 'Hero';
    };

    // he does not sit down on top of a button, a link or a form field
    function isClear(at) {
        const w = width(), box = cat.getBoundingClientRect();
        return [.2, .5, .8].every(fx => [.35, .8].every(fy => !document.elementsFromPoint(at + w * fx, box.top + box.height * fy)
            .some(el => !root.contains(el) && el.closest('a, button, input, textarea, label'))));
    }
    function pickSpot() {
        // now and then he comes over to where the pointer is
        if (pointer && Math.random() < .35) {
            const at = Math.min(maxX(), Math.max(8, pointer.x - width() / 2 + (pointer.x > x ? -90 : 90)));
            if (Math.abs(at - x) > 60 && isClear(at)) return at;
        }
        for (let i = 0; i < 12; i++) {
            const at = rand(8, maxX());
            if (Math.abs(at - x) > 90 && Math.abs(at - x) < 720 && isClear(at)) return at;
        }
        const corner = [maxX(), 8].find(at => Math.abs(at - x) > 90 && isClear(at));
        if (corner !== undefined) return corner;
        // nowhere free to sit (phones): a stroll across, and straight back
        return x > innerWidth / 2 ? rand(8, maxX() * .3) : maxX();
    }

    function walkTo(at) {
        target = Math.min(maxX(), Math.max(8, at));
        if (Math.abs(target - x) < 6) return sit();
        face(target > x ? 1 : -1);
        pose('walk');
        hush();
        clearTimeout(next);
        cancelAnimationFrame(frame);
        last = performance.now();
        frame = requestAnimationFrame(walk);
    }
    function walk(now) {
        const dt = Math.min(.05, (now - last) / 1000);
        last = now;
        // hurries when the chat opens and he has to sit next to it
        const step = SPEED * (isOpen() ? 4.5 : 1) * dt;
        x = Math.abs(target - x) <= step ? target : x + Math.sign(target - x) * step;
        place();
        if (x === target) sit();
        else frame = requestAnimationFrame(walk);
    }
    function sit() {
        cancelAnimationFrame(frame);
        target = null;
        pose('sit');
        look();
        plan(isClear(x) ? rand(3500, 8000) : 1200);
    }
    function plan(ms) {
        clearTimeout(next);
        if (!still()) next = setTimeout(decide, ms);
    }
    function decide() {
        if (hovered || isOpen() || isWriting() || still() || document.hidden || document.activeElement === cat) return plan(2500);
        const dice = Math.random();
        awake++;
        if (cat.dataset.pose === 'sleep') return sit();
        if (dice < .13 && awake > 2 && isClear(x)) { awake = 0; pose('sleep'); hush(); return plan(rand(12000, 20000)); }
        const at = dice < .9 ? pickSpot() : null;
        at === null ? sit() : walkTo(at);
    }

    // eyes and head follow the pointer
    function look() {
        let dx = 0, dy = 0;
        if (pointer && cat.dataset.pose === 'sit') {
            const r = cat.getBoundingClientRect();
            const vx = pointer.x - (r.left + r.width / 2), vy = pointer.y - (r.top + r.height * .4);
            const d = Math.hypot(vx, vy) || 1, k = Math.min(1, d / 160);
            dx = vx / d * k * 4.2 * facing;
            dy = vy / d * k * 3;
        } else if (cat.dataset.pose === 'walk') dx = 3;
        cat.style.setProperty('--ex', dx.toFixed(2) + 'px');
        cat.style.setProperty('--ey', dy.toFixed(2) + 'px');
    }

    function say(text, ms) {
        words.textContent = text;
        const w = bubble.offsetWidth, mid = x + width() / 2;
        const left = Math.min(innerWidth - w - 10, Math.max(10, mid - w / 2));
        bubble.style.left = `${left - x}px`;
        bubble.style.setProperty('--tip', `${mid - left}px`);
        cat.classList.add('is-talking');
        clearTimeout(talking);
        if (ms) talking = setTimeout(hush, ms);
    }
    function hush() { clearTimeout(talking); cat.classList.remove('is-talking'); }
    function hop() {
        if (!still()) flip.firstElementChild.animate([{ transform: 'none' }, { transform: 'translateY(-16px)', easing: 'ease-in' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    }
    function heart() {
        if (still()) return;
        const el = document.createElement('span');
        el.className = 'cat-heart';
        el.innerHTML = '<svg viewBox="0 0 20 18"><path d="M10 17C2 11 0 7 2 3.5 4 0 8 .5 10 4 12 .5 16 0 18 3.5 20 7 18 11 10 17Z"/></svg>';
        el.style.left = `${Math.random() < .5 ? rand(8, 22) : rand(74, 88)}%`;
        cat.append(el);
        el.animate([{ opacity: 0, transform: 'translateY(0) scale(.5)' }, { opacity: 1, offset: .25 }, { opacity: 0, transform: `translate(${rand(-16, 16)}px, -40px)` }], { duration: 1300, easing: 'ease-out' }).onfinish = () => el.remove();
    }

    // he stops and turns to you
    function greet() {
        if (isOpen()) return;
        const asleep = cat.dataset.pose === 'sleep';
        clearTimeout(next);
        sit();
        if (asleep) hop();
        const lines = LINES[section()] || LINES.Hero;
        say(asleep ? WOKEN : lines[said++ % lines.length]);
    }
    cat.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse') return;
        hovered = true;
        stroke = 0;
        greet();
    });
    cat.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || isOpen()) return;
        stroke += Math.min(30, Math.abs(e.movementX) + Math.abs(e.movementY));     // a quick pass is not a stroke
        if (stroke < 260) return;            // stroked back and forth
        stroke = 120;
        if (!cat.classList.contains('is-purring')) say(PURR);
        cat.classList.add('is-purring');
        heart();
    });
    cat.addEventListener('pointerleave', () => {
        if (!hovered) return;
        hovered = false;
        cat.classList.remove('is-purring');
        hush();
        plan(rand(2500, 5000));
    });
    cat.addEventListener('focus', () => { if (cat.matches(':focus-visible')) greet(); });
    cat.addEventListener('blur', hush);

    let looking = 0;
    addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        pointer = { x: e.clientX, y: e.clientY };
        looking ||= requestAnimationFrame(() => { looking = 0; look(); });
    }, { passive: true });

    // chat opened: he sits down beside the window (small screens have no room for him)
    function beside() {
        const left = document.getElementById('joeWindow').getBoundingClientRect().left;
        return Math.max(8, left - width() - 6);
    }
    let wasOpen = false;
    new MutationObserver(() => {
        if (isOpen() === wasOpen) return;
        wasOpen = isOpen();
        hush();
        cat.classList.remove('is-purring');
        if (!wasOpen) return sit();
        hop();
        if (still()) { x = beside(); place(); sit(); face(1); }
        else setTimeout(() => { if (isOpen()) walkTo(beside()); }, 260);
    }).observe(root, { attributes: true, attributeFilter: ['class'] });

    // the page moved under him: step onto the cafe counter in Projects, off any button
    let settle = 0;
    function arrive() {
        root.classList.toggle('on-counter', section() === 'Projects' && innerWidth > 1000);
        if (still() || hovered || isOpen() || target !== null) return;
        setTimeout(() => {
            if (cat.dataset.pose === 'sit' && !hovered && !isOpen() && target === null && !isClear(x)) walkTo(pickSpot());
        }, 500);
    }
    document.getElementById('contactForm')?.addEventListener('focusin', () => { if (!hovered) hush(); });
    addEventListener('scroll', () => { clearTimeout(settle); settle = setTimeout(arrive, 250); }, { passive: true });
    addEventListener('resize', () => {
        if (isOpen()) x = beside();
        x = Math.min(x, maxX());
        if (target !== null) target = Math.min(target, maxX());
        place();
        arrive();
    });

    // pause button or reduced motion: he sits in the corner
    function rest() {
        if (!still()) return plan(1500);
        clearTimeout(next);
        cancelAnimationFrame(frame);
        target = null;
        if (!isOpen()) { x = maxX(); place(); }
        pose('sit');
        face(1);
    }
    let wasStill = still();
    const check = () => { if (still() !== wasStill) { wasStill = still(); rest(); } };
    new MutationObserver(check).observe(html, { attributes: true, attributeFilter: ['class'] });
    reduced.addEventListener('change', check);

    x = maxX();
    place();
    pose('sit');
    arrive();
    if (still()) rest(); else plan(7000);
    setTimeout(() => { if (!hovered && !isOpen() && !isWriting() && target === null && !document.body.classList.contains('modal-open')) say(HELLO, 5000); }, 3800);
})();
