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

(function () {
    var modal = document.getElementById('consultModal');
    var backdrop = document.getElementById('cmodalBackdrop');
    var closeBtn = document.getElementById('cmodalClose');
    var form = document.getElementById('consultForm');
    var successBox = document.getElementById('cmodalSuccess');
    var doneBtn = document.getElementById('cmDoneBtn');
    var payIdEl = document.getElementById('cmPayId');
    var alertEl = document.getElementById('cmFormAlert');
    var submitBtn = document.getElementById('cmSubmit');
    var phoneInput = document.getElementById('cmPhone');
    var brandWrap = document.getElementById('cmBrandWrap');
    var brandNameInput = document.getElementById('cmBrandName');
    if (!modal || !form) return;

    // Replace with your live Razorpay Key ID (e.g. 'rzp_live_xxxxxxxxxxxxxx')
    var RAZORPAY_KEY_ID = 'rzp_test_YourKeyHere';
    var AMOUNT_PAISE = 399 * 100;

    var triggers = document.querySelectorAll(
        '.side .cta, .hero .cta, .sec .cta, .worth .cta, .brand-sec .brand-btn, .footer-box .f-cta, .footer-bottom .f-link, .spop-cta'
    );

    function showAlert(msg) {
        if (!alertEl) return;
        if (msg) {
            alertEl.textContent = msg;
            alertEl.hidden = false;
        } else {
            alertEl.textContent = '';
            alertEl.hidden = true;
        }
    }

    function setFieldError(name, msg) {
        var err = form.querySelector('[data-err="' + name + '"]');
        if (!err) return;
        var field = err.closest('.cm-field');
        err.textContent = msg || '';
        if (field) {
            if (msg) field.classList.add('is-invalid');
            else field.classList.remove('is-invalid');
        }
    }

    function clearAllErrors() {
        form.querySelectorAll('.cm-field.is-invalid').forEach(function (f) {
            f.classList.remove('is-invalid');
        });
        form.querySelectorAll('.cm-err').forEach(function (e) {
            e.textContent = '';
        });
        showAlert('');
    }

    function openModal() {
        clearAllErrors();
        if (successBox) successBox.hidden = true;
        form.hidden = false;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        var spop = document.getElementById('stickyPopup');
        if (spop) spop.classList.remove('is-open');
        setTimeout(function () {
            var nameEl = document.getElementById('cmName');
            if (nameEl) nameEl.focus();
        }, 120);
    }

    function closeModal() {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
    }

    triggers.forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            openModal();
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    if (doneBtn) doneBtn.addEventListener('click', function () {
        form.reset();
        if (brandWrap) brandWrap.hidden = true;
        closeModal();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
            closeModal();
        }
    });

    // Strict numeric-only enforcement on Contact No.
    if (phoneInput) {
        phoneInput.addEventListener('keydown', function (e) {
            var allowed = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
            if (allowed.indexOf(e.key) !== -1 || e.ctrlKey || e.metaKey) return;
            if (!/^[0-9]$/.test(e.key)) {
                e.preventDefault();
            }
        });
        phoneInput.addEventListener('input', function () {
            var digits = phoneInput.value.replace(/\D/g, '').slice(0, 10);
            if (phoneInput.value !== digits) phoneInput.value = digits;
            if (digits.length === 10) setFieldError('phone', '');
        });
        phoneInput.addEventListener('paste', function (e) {
            e.preventDefault();
            var pasted = (e.clipboardData || window.clipboardData).getData('text') || '';
            phoneInput.value = pasted.replace(/\D/g, '').slice(0, 10);
            setFieldError('phone', '');
        });
    }

    // Toggle Brand Name input when "Yes" is selected
    form.querySelectorAll('input[name="hasBrand"]').forEach(function (radio) {
        radio.addEventListener('change', function () {
            setFieldError('hasBrand', '');
            var isYes = radio.value === 'Yes' && radio.checked;
            if (brandWrap) brandWrap.hidden = !isYes;
            if (brandNameInput) {
                brandNameInput.required = isYes;
                if (!isYes) {
                    brandNameInput.value = '';
                    setFieldError('brandName', '');
                } else {
                    brandNameInput.focus();
                }
            }
        });
    });

    // Clear errors live on input/change
    form.addEventListener('input', function (e) {
        if (e.target && e.target.name) setFieldError(e.target.name, '');
        showAlert('');
    });
    form.addEventListener('change', function (e) {
        if (e.target && e.target.name) setFieldError(e.target.name, '');
        showAlert('');
    });

    function validateForm() {
        clearAllErrors();
        var firstBad = null;
        var mark = function (fieldName, msg, el) {
            setFieldError(fieldName, msg);
            if (!firstBad && el) firstBad = el;
        };

        var nameEl = document.getElementById('cmName');
        var emailEl = document.getElementById('cmEmail');
        var cityEl = document.getElementById('cmCity');
        var launchEl = document.getElementById('cmLaunch');
        var budgetEl = document.getElementById('cmBudget');
        var catEl = form.querySelector('input[name="category"]:checked');
        var hasBrandEl = form.querySelector('input[name="hasBrand"]:checked');

        var name = nameEl.value.trim();
        var phone = phoneInput.value.replace(/\D/g, '');
        var email = emailEl.value.trim();
        var city = cityEl.value.trim();
        var launch = launchEl.value;
        var budget = budgetEl.value;
        var category = catEl ? catEl.value : '';
        var hasBrand = hasBrandEl ? hasBrandEl.value : '';
        var brandName = brandNameInput ? brandNameInput.value.trim() : '';

        if (name.length < 2) mark('name', 'Please enter your full name.', nameEl);
        if (!/^[6-9][0-9]{9}$/.test(phone)) mark('phone', 'Enter a valid 10-digit mobile number.', phoneInput);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) mark('email', 'Please enter a valid email address.', emailEl);
        if (city.length < 2) mark('city', 'Please enter your city.', cityEl);
        if (!category) mark('category', 'Please select a brand category.', form.querySelector('input[name="category"]'));
        if (!launch) mark('launch', 'Please select your launch timeline.', launchEl);
        if (!budget) mark('budget', 'Please select your budget range.', budgetEl);
        if (!hasBrand) mark('hasBrand', 'Please select Yes or No.', form.querySelector('input[name="hasBrand"]'));
        if (hasBrand === 'Yes' && brandName.length < 2) {
            mark('brandName', 'Please enter your brand name.', brandNameInput);
        }

        if (firstBad) {
            firstBad.focus();
            return null;
        }

        return {
            name: name,
            phone: phone,
            email: email,
            city: city,
            category: category,
            launch: launch,
            budget: budget,
            hasBrand: hasBrand,
            brandName: hasBrand === 'Yes' ? brandName : 'Not decided yet'
        };
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = validateForm();
        if (!data) return;

        if (typeof window.Razorpay !== 'function') {
            showAlert('Razorpay Checkout could not load. Please check your internet connection and try again.');
            return;
        }

        if (!RAZORPAY_KEY_ID || RAZORPAY_KEY_ID.indexOf('YourKeyHere') !== -1) {
            showAlert('Add your Razorpay Key ID (RAZORPAY_KEY_ID) in assets/js/main.js to open live Razorpay Checkout.');
            return;
        }

        submitBtn.disabled = true;

        var options = {
            key: RAZORPAY_KEY_ID,
            amount: AMOUNT_PAISE,
            currency: 'INR',
            name: 'LaunchVeda',
            description: '2-Hour 1:1 Brand Strategy Consultation (' + data.category + ')',
            image: 'assets/img/logo.png',
            prefill: {
                name: data.name,
                email: data.email,
                contact: data.phone
            },
            notes: {
                category: data.category,
                city: data.city,
                launch_timeline: data.launch,
                budget: data.budget,
                has_brand_name: data.hasBrand,
                brand_name: data.brandName
            },
            theme: {
                color: '#7d2dfd'
            },
            handler: function (response) {
                submitBtn.disabled = false;
                form.hidden = true;
                if (payIdEl) {
                    payIdEl.textContent = 'Payment ID: ' + (response.razorpay_payment_id || 'Confirmed');
                }
                if (successBox) successBox.hidden = false;
            },
            modal: {
                ondismiss: function () {
                    submitBtn.disabled = false;
                }
            }
        };

        var rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp) {
            submitBtn.disabled = false;
            var reason = resp && resp.error && resp.error.description ? resp.error.description : 'Payment failed. Please try again.';
            showAlert(reason);
        });
        rzp.open();
    });
})();
