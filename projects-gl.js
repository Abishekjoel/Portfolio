/**
 * Projects carousel — WebGL (three.js) wave-fade transition
 * -----------------------------------------------------------
 * A single shared WebGL canvas is moved into whichever card becomes active
 * and renders a shader that dissolves the previous project image into the
 * next one along a noisy, rippling wave front with a soft green glow.
 *
 * Exposes window.projGL.play(fromCard, toCard) -> true if it handled the
 * transition, false if the caller should fall back to the CSS wave mask.
 */
(function () {
    if (typeof THREE === 'undefined') return;

    const DURATION = 1500; // ms

    const vertexShader = `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
        }
    `;

    const fragmentShader = `
        precision highp float;
        varying vec2 vUv;

        uniform sampler2D uFrom;
        uniform sampler2D uTo;
        uniform vec2  uFromSize;   // image pixel size
        uniform vec2  uToSize;
        uniform vec2  uRes;        // canvas pixel size
        uniform float uProgress;   // 0 -> 1
        uniform float uTime;

        // object-fit: cover
        vec2 coverUv(vec2 uv, vec2 img) {
            float rs = uRes.x / uRes.y;
            float ri = img.x / img.y;
            vec2 scale = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
            return (uv - 0.5) * scale + 0.5;
        }

        // value noise + fbm
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                       mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        float fbm(vec2 p) {
            float v = 0.0, a = 0.5;
            for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
            return v;
        }

        void main() {
            vec2 uv = vUv;
            float p = uProgress;

            // rippling wave front travelling left -> right
            float wave = sin(uv.y * 9.0 + p * 7.0 + uTime * 1.5) * 0.045
                       + sin(uv.y * 23.0 - p * 11.0) * 0.015
                       + (fbm(uv * 3.5 + vec2(0.0, uTime * 0.25)) - 0.5) * 0.22;
            float d = uv.x + wave;
            float front = mix(-0.35, 1.35, p);
            float soft = 0.16;
            float m = 1.0 - smoothstep(front - soft, front + soft, d); // 1 = show next image

            // distortion strongest along the wave edge
            float edge = m * (1.0 - m) * 4.0;
            vec2 push = vec2(edge * 0.07, sin(uv.y * 30.0 + uTime * 3.0) * edge * 0.012);

            vec2 uvFrom = coverUv(uv + push * 1.2, uFromSize);
            vec2 uvTo   = coverUv((uv - 0.5) * (1.0 - 0.08 * (1.0 - p)) + 0.5 - push * (1.0 - m) * 1.5, uToSize);

            // slight chromatic split on the edge
            vec2 ca = vec2(edge * 0.006, 0.0);
            vec3 fromCol = vec3(texture2D(uFrom, uvFrom + ca).r, texture2D(uFrom, uvFrom).g, texture2D(uFrom, uvFrom - ca).b);
            vec3 toCol   = vec3(texture2D(uTo,   uvTo + ca).r,   texture2D(uTo,   uvTo).g,   texture2D(uTo,   uvTo - ca).b);

            fromCol *= 1.0 - 0.35 * p;          // outgoing image dims
            vec3 col = mix(fromCol, toCol, m);
            col += edge * vec3(0.30, 0.75, 0.45) * 0.35; // soft green glow on the front

            gl_FragColor = vec4(col, 1.0);
        }
    `;

    let renderer, scene, camera, material, canvas;
    try {
        canvas = document.createElement('canvas');
        canvas.className = 'proj-gl';
        renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    } catch (e) {
        return; // no WebGL -> CSS fallback
    }

    scene = new THREE.Scene();
    camera = new THREE.Camera();
    material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
            uFrom: { value: null },
            uTo: { value: null },
            uFromSize: { value: new THREE.Vector2(1, 1) },
            uToSize: { value: new THREE.Vector2(1, 1) },
            uRes: { value: new THREE.Vector2(1, 1) },
            uProgress: { value: 0 },
            uTime: { value: 0 }
        }
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

    // texture cache keyed by image URL
    const loader = new THREE.TextureLoader();
    const textures = new Map();

    function getTexture(img) {
        const src = img.currentSrc || img.src;
        if (textures.has(src)) return textures.get(src);
        const entry = { tex: null, ok: false, failed: false };
        textures.set(src, entry);
        entry.tex = loader.load(src, t => {
            t.minFilter = THREE.LinearFilter;
            t.generateMipmaps = false;
            entry.ok = true;
            if (renderer.initTexture) renderer.initTexture(t); // upload now, not on the first click
        }, undefined, () => { entry.failed = true; });
        return entry;
    }

    // warm up all card images
    const cardImgs = [...document.querySelectorAll('#projCarousel .proj-card img')];
    window.addEventListener('load', () => cardImgs.forEach(getTexture));

    function sizeTo(card) {
        const w = card.offsetWidth, h = card.offsetHeight; // layout size, ignores 3D transform
        renderer.setSize(w, h, false);
        const buf = renderer.getDrawingBufferSize(new THREE.Vector2());
        material.uniforms.uRes.value.set(buf.x, buf.y);
    }

    let raf = null;
    let activeCard = null;

    function play(fromCard, toCard) {
        const fromImg = fromCard.querySelector('img');
        const toImg = toCard.querySelector('img');
        if (!fromImg || !toImg) return false;
        const a = getTexture(fromImg), b = getTexture(toImg);
        if (!a.ok || !b.ok || a.failed || b.failed) return false;

        const u = material.uniforms;
        u.uFrom.value = a.tex;
        u.uTo.value = b.tex;
        u.uFromSize.value.set(a.tex.image.width, a.tex.image.height);
        u.uToSize.value.set(b.tex.image.width, b.tex.image.height);
        u.uProgress.value = 0;

        // put the canvas inside the arriving card, right above its image
        toImg.after(canvas);
        sizeTo(toCard);
        activeCard = toCard;
        // draw the first frame before the canvas is shown, otherwise the card flashes blank
        u.uTime.value = performance.now() / 1000;
        renderer.render(scene, camera);
        canvas.classList.add('is-on');

        const start = performance.now();
        if (raf) cancelAnimationFrame(raf);
        const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        function frame(now) {
            const t = Math.min((now - start) / DURATION, 1);
            u.uProgress.value = ease(t);
            u.uTime.value = now / 1000;
            renderer.render(scene, camera);
            if (t < 1) {
                raf = requestAnimationFrame(frame);
            } else {
                raf = null;
                canvas.classList.remove('is-on'); // the real <img> underneath now matches
            }
        }
        raf = requestAnimationFrame(frame);
        return true;
    }

    window.addEventListener('resize', () => { if (raf && activeCard) sizeTo(activeCard); });

    window.projGL = { play, duration: DURATION };
})();
