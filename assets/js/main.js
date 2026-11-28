(function () {
    var loader = document.getElementById('lvLoader');
    if (!loader) return;

    var MIN_TIME = 1650;
    var MAX_TIME = 3200;
    var start = performance.now();
    var done = false;

    function hideLoader() {
        if (done) return;
        done = true;
        var wait = Math.max(0, MIN_TIME - (performance.now() - start));
        setTimeout(function () {
            loader.classList.add('is-done');
            setTimeout(function () {
                if (loader.parentNode) loader.parentNode.removeChild(loader);
            }, 1050);
        }, wait);
    }

    if (document.readyState === 'complete') {
        hideLoader();
    } else {
        window.addEventListener('load', hideLoader, { once: true });
        setTimeout(hideLoader, MAX_TIME);
    }
})();

(function () {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var targets = document.querySelectorAll('.hero h1, .sec h2, .worth h2, .footer-top h2');
    if (!targets.length || reduced) return;

    function splitWords(root, startDelay) {
        if (!root.getAttribute('aria-label')) {
            root.setAttribute('aria-label', root.textContent.replace(/\s+/g, ' ').trim());
        }
        var idx = 0;
        var words = [];
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        var nodes = [];
        while (walker.nextNode()) {
            if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
        }
        nodes.forEach(function (node) {
            var frag = document.createDocumentFragment();
            node.nodeValue.split(/(\s+)/).forEach(function (part) {
                if (!part) return;
                if (/^\s+$/.test(part)) {
                    frag.appendChild(document.createTextNode(part));
                } else {
                    var w = document.createElement('v-w');
                    w.className = 'vw';
                    w.setAttribute('aria-hidden', 'true');
                    w.textContent = part;
                    w.style.transitionDelay = (startDelay + idx * 0.05).toFixed(2) + 's';
                    w.addEventListener('transitionend', function (e) {
                        if (e.propertyName === 'transform') w.style.willChange = 'auto';
                    }, { once: true });
                    frag.appendChild(w);
                    words.push(w);
                    idx++;
                }
            });
            node.parentNode.replaceChild(frag, node);
        });
        return words;
    }

    var scroller = document.querySelector('main');
    var observer = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target._vw.forEach(function (w) { w.classList.add('is-in'); });
            observer.unobserve(entry.target);
        });
    }, { root: scroller, threshold: 0.3 }) : null;

    targets.forEach(function (el) {
        var isHero = el.tagName === 'H1';
        var words = splitWords(el, isHero ? 0.15 : 0);
        el._vw = words;
        if (isHero || !observer) {
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    words.forEach(function (w) { w.classList.add('is-in'); });
                });
            });
        } else {
            observer.observe(el);
        }
    });

    var cardsSec = document.querySelector('.cards');
    if (cardsSec) {
        cardsSec.classList.add('anim-ready');
        var revealCards = function () {
            cardsSec.classList.add('is-in');
            setTimeout(function () {
                cardsSec.classList.remove('anim-ready', 'is-in');
            }, 1250);
        };
        if ('IntersectionObserver' in window) {
            var cardsObs = new IntersectionObserver(function (entries) {
                if (!entries[0].isIntersecting) return;
                revealCards();
                cardsObs.unobserve(cardsSec);
            }, { root: scroller, threshold: 0.2 });
            cardsObs.observe(cardsSec);
        } else {
            revealCards();
        }
    }
})();

(function () {
    var container = document.getElementById('infSlider');
    if (!container) return;

    var ITEMS = [
        { name: 'Rouge Imperia', video: 'https://assets.mixkit.co/videos/20766/20766-720.mp4', tint: '#1e1633', review: '"Saved ₹1.8L in mistakes and launched in 45 days."', client: 'Aarav Mehta · Founder' },
        { name: 'Noir Obsidien', video: 'https://assets.mixkit.co/videos/21695/21695-720.mp4', tint: '#1b142d', review: '"Got direct verified manufacturers on day one."', client: 'Riya Sharma · Co-Founder' },
        { name: 'Ambre Obscur', video: 'https://assets.mixkit.co/videos/21980/21980-720.mp4', tint: '#22183a', review: '"Clear pricing & margin sheet changed everything."', client: 'Kabir Verma · Founder' },
        { name: 'Argent Eclate', video: 'https://assets.mixkit.co/videos/24161/24161-720.mp4', tint: '#19132a', review: '"Best ₹399 spent before starting my perfume line."', client: 'Neha Kapoor · Founder' },
        { name: 'Oud Majeste', video: 'https://assets.mixkit.co/videos/23437/23437-720.mp4', tint: '#201638', review: '"Zero fluff—walked away with a full launch plan."', client: 'Vikram Singh · Founder' }
    ];

    var ASPECT = 1.25;
    var speed = 0.35;
    var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

    var N = ITEMS.length * 2;
    var itemEls = [];
    var cardEls = [];
    var videoEls = [];
    var frag = document.createDocumentFragment();

    for (var i = 0; i < N; i++) {
        var item = ITEMS[i % ITEMS.length];
        var clone = i >= ITEMS.length;
        var el = document.createElement('div');
        el.className = 'inf-item';
        if (clone) el.setAttribute('aria-hidden', 'true');
        el.innerHTML =
            '<div class="inf-card" style="background:' + item.tint + '">' +
            '<video src="' + item.video + '" autoplay muted loop playsinline preload="auto"></video>' +
            '</div>' +
            '<div class="inf-rev">' +
            '<div class="inf-stars">★★★★★</div>' +
            '<p>' + item.review + '</p>' +
            '<small>' + item.client + '</small>' +
            '</div>';
        var card = el.querySelector('.inf-card');
        var vid = el.querySelector('video');
        vid.muted = true;
        frag.appendChild(el);
        itemEls.push(el);
        cardEls.push(card);
        videoEls.push(vid);
    }
    container.appendChild(frag);

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dims = { cw: 0, wMax: 230, gap: 14, pitch: 210 };
    var s = 0;
    var vel = speed;
    var dragging = false;
    var visible = true;
    var lastX = 0;
    var lastT = 0;

    function widthAt(a) {
        var wMin = dims.wMax * 0.68;
        return wMin + (dims.wMax - wMin) * Math.exp(-a / 2.2);
    }

    function mod(n) { return ((n % N) + N) % N; }

    function layout() {
        var cw = dims.cw;
        var gap = dims.gap;
        if (!cw) return;
        var half = N / 2;
        var dist = new Array(N);
        var ws = new Array(N);
        for (var i = 0; i < N; i++) {
            var d = (((i - s) % N) + N) % N;
            if (d >= half) d -= N;
            dist[i] = d;
            ws[i] = widthAt(Math.abs(d));
        }

        function spacing(j, k) { return (ws[j] + ws[k]) / 2 + gap; }

        var rounded = Math.round(s);
        var a = mod(rounded);
        var frac = s - rounded;
        var xs = new Array(N);
        xs[a] = frac >= 0
            ? -frac * spacing(a, mod(a + 1))
            : -frac * spacing(mod(a - 1), a);

        var right = Math.floor(N / 2);
        var left = N - 1 - right;
        for (var k = 1; k <= right; k++) {
            var idxR = mod(a + k);
            xs[idxR] = xs[mod(a + k - 1)] + spacing(mod(a + k - 1), idxR);
        }
        for (var k2 = 1; k2 <= left; k2++) {
            var idxL = mod(a - k2);
            xs[idxL] = xs[mod(a - k2 + 1)] - spacing(idxL, mod(a - k2 + 1));
        }

        var cx = cw / 2;
        for (var j = 0; j < N; j++) {
            var el = itemEls[j];
            var card = cardEls[j];
            var vid = videoEls[j];
            var w = ws[j];
            var h = w * ASPECT;
            var ad = Math.abs(dist[j]);
            var o = ad <= 2 ? clamp(1 - Math.max(0, ad - 1.5) * 0.35, 0.72, 1) : clamp(0.72 * (1 - (ad - 2) / 0.55), 0, 0.72);

            el.style.width = w + 'px';
            card.style.height = h + 'px';
            el.style.transform = 'translate3d(' + (cx + xs[j] - w / 2) + 'px,0,0)';
            el.style.opacity = o.toFixed(3);
            el.style.zIndex = String(Math.round(100 - ad * 10));

            if (o > 0.05 && visible) {
                if (vid.paused) vid.play().catch(function () { });
            } else if (!vid.paused) {
                vid.pause();
            }
        }
    }

    function measure() {
        var cw = container.clientWidth;
        var wMax = clamp(cw * 0.19, 170, 235);
        var gap = clamp(cw * 0.011, 10, 16);
        dims = { cw: cw, wMax: wMax, gap: gap, pitch: wMax * 0.9 + gap };
        container.style.height = Math.round(wMax * ASPECT + 120) + 'px';
        layout();
    }

    if ('ResizeObserver' in window) {
        new ResizeObserver(measure).observe(container);
    } else {
        window.addEventListener('resize', measure);
    }
    measure();

    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            visible = entries[0].isIntersecting;
            layout();
        }, { root: document.querySelector('main'), threshold: 0 }).observe(container);
    }

    var last = performance.now();
    function tick(now) {
        var dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (visible) {
            if (!dragging) {
                var target = reduce ? 0 : speed;
                vel += (target - vel) * Math.min(1, dt * 4);
                s += vel * dt;
            }
            s = ((s % N) + N) % N;
            layout();
        }
        requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    container.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragging = true;
        lastX = e.clientX;
        lastT = performance.now();
        vel = 0;
        if (container.setPointerCapture) container.setPointerCapture(e.pointerId);
    });
    container.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var now = performance.now();
        var dtm = Math.max(1, now - lastT) / 1000;
        var ds = -(e.clientX - lastX) / dims.pitch;
        s += ds;
        vel = clamp(0.6 * vel + 0.4 * (ds / dtm), -8, 8);
        lastX = e.clientX;
        lastT = now;
    });
    var onUp = function () { dragging = false; };
    container.addEventListener('pointerup', onUp);
    container.addEventListener('pointercancel', onUp);
})();

(function () {
    var popup = document.getElementById('stickyPopup');
    var closeBtn = document.getElementById('spopClose');
    var timeEl = document.getElementById('spopTime');
    var barEl = document.getElementById('spopBar');
    if (!popup || !timeEl || !barEl) return;

    var FIRST_SHOW_MS = 2800;
    var AUTO_REOPEN_MS = 5 * 1000;
    var CLOSE_REOPEN_MS = 10 * 1000;
    var TIMER_SEC = 60;

    var remaining = TIMER_SEC;
    var tickId = null;
    var reopenId = null;

    function formatTime(sec) {
        var m = Math.floor(sec / 60);
        var s = sec % 60;
        return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
    }

    function updateVisual(sec, animate) {
        var ratio = sec / TIMER_SEC;
        barEl.style.transition = animate ? 'transform .9s linear' : 'none';
        barEl.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
        timeEl.textContent = formatTime(sec);
        if (animate) {
            timeEl.classList.remove('tick');
            void timeEl.offsetWidth;
            timeEl.classList.add('tick');
        }
    }

    function stopTick() {
        if (tickId) {
            clearInterval(tickId);
            tickId = null;
        }
    }

    function scheduleShow(delay) {
        if (reopenId) clearTimeout(reopenId);
        reopenId = setTimeout(openPopup, delay);
    }

    function hidePopup(reopenDelay) {
        stopTick();
        popup.classList.remove('is-open');
        popup.setAttribute('aria-hidden', 'true');
        scheduleShow(reopenDelay);
    }

    function openPopup() {
        stopTick();
        remaining = TIMER_SEC;
        updateVisual(remaining, false);
        popup.classList.add('is-open');
        popup.setAttribute('aria-hidden', 'false');

        tickId = setInterval(function () {
            remaining--;
            if (remaining <= 0) {
                updateVisual(0, true);
                stopTick();
                setTimeout(function () {
                    hidePopup(AUTO_REOPEN_MS);
                }, 800);
                return;
            }
            updateVisual(remaining, true);
        }, 1000);
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', function () {
            hidePopup(CLOSE_REOPEN_MS);
        });
    }

    scheduleShow(FIRST_SHOW_MS);
})();
