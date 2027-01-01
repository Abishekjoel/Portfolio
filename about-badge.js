/**
 * About section — hanging developer ID badge
 * ------------------------------------------
 * Motion model based on the Framer "HangingCard" component:
 *  - the card hangs a fixed rope length below an anchor at the top
 *  - you can grab and drag it anywhere; it follows the pointer directly
 *  - on release it springs back to rest (stiffness / damping / mass spring)
 *  - the lanyard is a quadratic Bézier from the anchor to the card that sags
 *    as the card moves away from straight-down
 *  - the card rotates with its horizontal offset (max ±12°)
 * Additions for this portfolio: a drop-in entrance (same spring), release
 * velocity ("throw"), a faint idle sway and a 3D cursor tilt.
 */
(function () {
    const section = document.getElementById('About');
    const stage = document.getElementById('idbStage');
    const card = document.getElementById('idbCard');
    const pivot = document.getElementById('idbPivot');
    if (!section || !stage || !card || !pivot) return;

    const holder = pivot.querySelector('.idb-holder');
    const ropeBase = document.getElementById('idbRopeBase');
    const ropeFace = document.getElementById('idbRopePath');
    const ropeShine = document.getElementById('idbRopeShine');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---- spring (reference "bouncy" = 55) ---------------------------------
    const BOUNCY = 55;
    const STIFFNESS = 180 + BOUNCY * 4;                 // 400
    const DAMPING = Math.max(10, 32 - BOUNCY * 0.18);    // 22.1
    const MASS = 0.9 + (100 - BOUNCY) * 0.002;          // 0.99
    const MAX_ANGLE = 12;                                // degrees
    const ANCHOR_Y = -30;                                // rope starts just above the section

    let ropeLength = 220;
    let x = 0, y = -4000, vx = 0, vy = 0;   // card offset from its resting point
    let dragging = false;
    let dragOffX = 0, dragOffY = 0;
    let samples = [];                        // recent pointer positions for throw velocity
    let started = false, running = false, t = 0;

    // cursor tilt / lean
    let tiltX = 0, tiltY = 0, targetTiltX = 0, targetTiltY = 0, lean = 0;

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const stageScale = () => (stage.getBoundingClientRect().width / stage.offsetWidth) || 1;

    function measure() {
        ropeLength = clamp(window.innerHeight * 0.26, 150, 290);
        card.style.top = ropeLength + ANCHOR_Y + 'px';
    }

    function angleFor(dx) {
        return clamp(dx / Math.max(window.innerWidth * 0.28, 1), -1, 1) * MAX_ANGLE;
    }

    function render() {
        const angle = angleFor(x);
        card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${angle.toFixed(3)}deg)`;
        pivot.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
        holder.style.setProperty('--gloss', `${50 - tiltY * 3}%`);

        // lanyard: anchor -> top of the clip, quadratic curve with sag
        const ax = stage.offsetWidth / 2, ay = ANCHOR_Y;
        const bx = ax + x, by = ANCHOR_Y + ropeLength + y + 2;
        const dist = Math.hypot(bx - ax, by - ay);
        const sag = Math.min(260, dist * 0.35 + ropeLength * 0.25);
        const cx = (ax + bx) / 2, cy = (ay + by) / 2 + sag;
        // when the rope is straight down the control point is collinear -> straight strap
        const d = `M ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
        ropeBase.setAttribute('d', d);
        ropeFace.setAttribute('d', d);
        ropeShine.setAttribute('d', d);
    }

    function step(dt) {
        t += dt;
        if (!dragging) {
            // rest target: 0,0 plus a faint organic sway and a small lean toward the cursor
            const idle = started && !reduceMotion
                ? 3.2 * Math.sin(t * 0.9) + 1.6 * Math.sin(t * 1.7 + 1.3)
                : 0;
            const tx = idle + lean, ty = 0;
            const ax = (-STIFFNESS * (x - tx) - DAMPING * vx) / MASS;
            const ay = (-STIFFNESS * (y - ty) - DAMPING * vy) / MASS;
            vx += ax * dt; vy += ay * dt;
            x += vx * dt; y += vy * dt;
        }
        const k = 1 - Math.exp(-dt * 6);
        tiltX += (targetTiltX - tiltX) * k;
        tiltY += (targetTiltY - tiltY) * k;
    }

    let last = 0;
    function loop(now) {
        if (!running) return;
        const dt = Math.min((now - last) / 1000, 1 / 30);
        last = now;
        for (let i = 0; i < 4; i++) step(dt / 4);
        render();
        requestAnimationFrame(loop);
    }
    function start() {
        if (running) return;
        running = true;
        last = performance.now();
        requestAnimationFrame(loop);
    }
    function stop() { running = false; }

    function entrance() {
        measure();
        // drop in from above, slightly off to one side, so the spring
        // overshoots, swings across and settles
        x = -160;
        y = -(ropeLength + holder.offsetHeight + 160);
        vx = 0; vy = 0;
        started = true;
        start();
    }

    // ---- drag (pointer follows directly, spring on release) --------------
    holder.addEventListener('pointerdown', e => {
        e.preventDefault();
        dragging = true;
        holder.setPointerCapture(e.pointerId);
        holder.classList.add('is-dragging');
        const s = stageScale();
        const r = stage.getBoundingClientRect();
        dragOffX = (e.clientX - r.left) / s - x;
        dragOffY = (e.clientY - r.top) / s - y;
        vx = vy = 0;
        samples = [{ x, y, t: performance.now() }];
        start();
    });
    holder.addEventListener('pointermove', e => {
        if (!dragging) return;
        const s = stageScale();
        const r = stage.getBoundingClientRect();
        x = (e.clientX - r.left) / s - dragOffX;
        y = (e.clientY - r.top) / s - dragOffY;
        const now = performance.now();
        samples.push({ x, y, t: now });
        while (samples.length > 2 && now - samples[0].t > 80) samples.shift();
    });
    function release() {
        if (!dragging) return;
        dragging = false;
        holder.classList.remove('is-dragging');
        // throw velocity from the last ~80ms of movement
        const a = samples[0], b = samples[samples.length - 1];
        const dt = (b.t - a.t) / 1000;
        if (dt > 0.005) {
            vx = clamp((b.x - a.x) / dt, -2500, 2500);
            vy = clamp((b.y - a.y) / dt, -2500, 2500);
        }
    }
    holder.addEventListener('pointerup', release);
    holder.addEventListener('pointercancel', release);

    // ---- cursor tilt ------------------------------------------------------
    section.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || dragging) return;
        const r = holder.getBoundingClientRect();
        const nx = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.35), -1, 1);
        const ny = clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.45), -1, 1);
        targetTiltY = nx * 14;
        targetTiltX = -ny * 9;
        lean = nx * 10;
    });
    section.addEventListener('pointerleave', () => { targetTiltX = targetTiltY = 0; lean = 0; });

    window.addEventListener('resize', () => { measure(); render(); });

    // ---- reduced motion: hang at rest, no entrance / idle -----------------
    measure();
    if (reduceMotion) {
        x = 0; y = 0;
        started = true;
        render();
        return;
    }

    render();
    new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { if (!started) entrance(); else start(); }
        else if (!dragging) stop();
    }, { threshold: 0.3 }).observe(section);
})();
