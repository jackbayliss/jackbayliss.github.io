(function () {
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(pointer: fine)').matches;

    /*
     * Sizes and colours only change when the window's resized, the theme's switched or the page
     * finishes loading. Scenes ask for them every frame, so they're read once and kept until then,
     * rather than making the browser work out the page's styles again in the middle of a frame.
     */
    var era = 0;
    var unsettle = function () { era += 1; };

    window.addEventListener('resize', unsettle);
    window.addEventListener('load', unsettle);
    new MutationObserver(unsettle).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    var settled = function (read) {
        var value;
        var seen = -1;

        return function () {
            if (seen !== era) {
                value = read();
                seen = era;
            }

            return value;
        };
    };

    /*
     * The font swapping in and the fade between pages both keep a phone busy, so scenes hold
     * their first frame until those are done. They never wait longer than a second and a half.
     */
    var arriving = true;

    var faded = new Promise(function (resolve) {
        if (!('onpagereveal' in window)) return resolve();

        window.addEventListener('pagereveal', function (e) {
            e.viewTransition ? e.viewTransition.finished.then(resolve, resolve) : resolve();
        });
    });

    Promise.race([
        Promise.all([document.fonts.ready, faded]),
        new Promise(function (resolve) { setTimeout(resolve, 1500); }),
    ]).then(function () { arriving = false; });

    window.addEventListener('pageswap', function (e) {
        // Firefox logs an error when the page you're leaving is hidden mid-fade. The fade still plays.
        if (e.viewTransition) e.viewTransition.ready.catch(function () {});
    });

    /*
     * Mobile menu.
     */
    var menuToggle = document.getElementById('menu-toggle');

    function setMenu(open) {
        document.body.classList.toggle('menu-open', open);
        menuToggle.setAttribute('aria-expanded', open);
    }

    if (menuToggle) {
        menuToggle.addEventListener('click', function () {
            setMenu(!document.body.classList.contains('menu-open'));
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') setMenu(false);
        });
    }

    /*
     * On a phone the header gets out of the way as you read, and comes back when you scroll up.
     */
    var header = document.querySelector('.site-header');
    var scrolled = window.scrollY;

    onScroll(function () {
        // Safari bounces past both ends of the page, which isn't you changing direction.
        var end = document.documentElement.scrollHeight - window.innerHeight;
        var at = Math.max(0, Math.min(end, window.scrollY));

        header.classList.toggle('is-floating', at > 0);

        if (Math.abs(at - scrolled) < 8 && at > 0) return;

        header.classList.toggle('is-away', at > scrolled && at > 80);
        scrolled = at;
    });

    /*
     * "Hi, I'm Jack." letters lift towards the pointer.
     */
    var title = document.querySelector('[data-letters]');

    if (title) {
        var text = title.textContent;
        title.setAttribute('aria-label', text);
        title.textContent = '';

        var letters = Array.from(text).map(function (char) {
            if (char === ' ') {
                title.appendChild(document.createTextNode(' '));
                return null;
            }

            var letter = document.createElement('span');
            letter.className = 'letter';
            letter.style.setProperty('--i', title.children.length);
            letter.setAttribute('aria-hidden', 'true');
            letter.textContent = char;
            title.appendChild(letter);

            return letter;
        }).filter(Boolean);

        // Swapping the font in lays the page out again, so let that happen before the letters start moving.
        title.classList.add('is-waiting');

        Promise.race([
            document.fonts.ready,
            new Promise(function (resolve) { setTimeout(resolve, 600); }),
        ]).then(function () { title.classList.remove('is-waiting'); });

        if (finePointer && !reducedMotion) {
            title.addEventListener('pointermove', function (e) {
                var left = title.getBoundingClientRect().left;

                letters.forEach(function (letter) {
                    var centre = left + letter.offsetLeft + letter.offsetWidth / 2;
                    var lift = Math.max(0, 1 - Math.abs(e.clientX - centre) / 140);

                    letter.style.setProperty('--lift', lift.toFixed(3));
                });
            });

            title.addEventListener('pointerleave', function () {
                letters.forEach(function (letter) {
                    letter.style.setProperty('--lift', 0);
                });
            });
        }
    }

    /*
     * Header clock, always UK time.
     */
    var clocks = document.querySelectorAll('[data-clock]');

    if (clocks.length) {
        var time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });

        var tick = function () {
            clocks.forEach(function (clock) {
                clock.textContent = "It's " + time.format(new Date()) + ' for me';
                clock.hidden = false;
            });
        };

        tick();
        setInterval(tick, 1000 * 30);
    }

    // Say so when a link opens a new tab, for anyone who can't see it happen.
    document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
        var cue = document.createElement('span');
        cue.className = 'sr-only';
        cue.textContent = ' (opens in a new tab)';
        link.appendChild(cue);
    });

    /*
     * The footer is a little code editor that types itself out once you get to it.
     */
    var editor = document.querySelector('[data-editor]');

    var openEditor = function () {
        var source = [
            "<?php",
            "",
            "namespace App\\Models;",
            "",
            "class Jack extends Model",
            "{",
            "    protected $casts = [",
            "        'accent' => BlackCountry::class,",
            "        'beard' => 'ginger',",
            "    ];",
            "",
            "    public function morning(): void",
            "    {",
            "        Tea::make()->milk()->sugars(2);",
            "",
            "        if (now()->isMonday()) {",
            "            $this->coffee()->double();",
            "        }",
            "    }",
            "",
            "    public function work(): void",
            "    {",
            "        $this->standup()->keepItShort();",
            "",
            "        $this->tickets()->each->ship();",
            "    }",
            "",
            "    public function openSource(): void",
            "    {",
            "        $this->pullRequests()",
            "            ->where('repo', 'laravel/framework')",
            "            ->each->hopeTaylorMerges();",
            "    }",
            "",
            "    public function evening(): void",
            "    {",
            "        $this->gym()->skip(reason: 'leg day');",
            "",
            "        Swift::feed(); // he still won't care",
            "",
            "        $this->play(Game::random());",
            "    }",
            "",
            "    public function greet(Person $person): string",
            "    {",
            "        return \"Alright, bab? {$person->name}\";",
            "    }",
            "}",
        ].join('\n');

        var pattern = /(\/\/.*)|('[^'\n]*'?|"[^"\n]*"?)|(\$\w+)|(<\?php)|\b(namespace|use|class|extends|public|protected|function|return|if|void|string)\b|(->|::)(\w+)|\b([A-Z]\w*)\b|\b([a-z_]\w*)(?=\()|([()[\]{};,=>:])/g;
        var types = [null, 'comment', 'string', 'variable', 'keyword', 'keyword'];

        var tokenize = function (code) {
            var tokens = [];
            var last = 0;
            var match;

            pattern.lastIndex = 0;

            while ((match = pattern.exec(code))) {
                if (match.index > last) tokens.push({ text: code.slice(last, match.index) });

                if (match[6]) {
                    tokens.push({ text: match[6], type: 'punctuation' }, { text: match[7], type: 'method' });
                } else if (match[8]) {
                    tokens.push({ text: match[8], type: 'class' });
                } else if (match[9]) {
                    tokens.push({ text: match[9], type: 'method' });
                } else if (match[10]) {
                    tokens.push({ text: match[10], type: 'punctuation' });
                } else {
                    for (var i = 1; i <= 5; i++) {
                        if (match[i]) tokens.push({ text: match[i], type: types[i] });
                    }
                }

                last = pattern.lastIndex;
            }

            if (last < code.length) tokens.push({ text: code.slice(last) });

            return tokens;
        };

        var gutter = editor.querySelector('[data-gutter]');
        var code = editor.querySelector('[data-code]');
        var caret = document.createElement('span');
        caret.className = 'caret';

        // Every character gets its own span so it can be knocked about when the pointer gets close.
        // They only join the page as they're typed, as laying them all out at once makes a phone stutter.
        var chars = [];

        tokenize(source).forEach(function (token) {
            Array.from(token.text).forEach(function (char) {
                if (char === '\n') {
                    chars.push({ node: document.createTextNode('\n'), newline: true });
                    return;
                }

                var span = document.createElement('span');
                span.className = 'char' + (token.type ? ' tok-' + token.type : '');
                span.textContent = char;
                chars.push({ node: span });
            });
        });

        // Leave room for the whole file, so there's always somewhere to scroll to.
        code.style.minHeight = source.split('\n').length + 'lh';
        code.appendChild(caret);

        var lineCount = 1;
        var shown = 0;

        var reveal = function (length) {
            for (; shown < length; shown++) {
                if (chars[shown].newline) lineCount += 1;
                code.insertBefore(chars[shown].node, caret);
            }

            gutter.textContent = Array.from({ length: lineCount }, function (_, i) { return i + 1; }).join('\n');
            follow();
        };

        // Once the caret reaches the footer bar, scroll down two lines so it's never typing out of sight.
        var follow = function () {
            var lineHeight = parseFloat(getComputedStyle(code).lineHeight);
            var limit = editor.getBoundingClientRect().bottom - parseFloat(getComputedStyle(editor).paddingBottom);
            var overflow = caret.getBoundingClientRect().bottom - limit;

            if (overflow > 0) {
                editor.scrollTop += (Math.ceil(overflow / lineHeight) + 1) * lineHeight;
            }
        };

        var footer = editor.closest('.site-footer');

        footer.addEventListener('click', function (e) {
            if (!e.target.closest('a')) footer.classList.toggle('is-lit');
        });

        // Start with the first few lines already written, so the footer is never empty.
        var head = source.split('\n').slice(0, 9).join('\n').length;

        if (reducedMotion) {
            reveal(chars.length);
        } else {
            var length = head;

            var type = function () {
                length += 1;
                reveal(length);

                // Types the file out once, then rests, and the caret stops blinking soon after.
                if (length < chars.length) {
                    return setTimeout(type, chars[length - 1].newline ? 220 : 25 + Math.random() * 55);
                }

                setTimeout(function () { caret.classList.add('is-resting'); }, 4000);
            };

            reveal(head);

            new IntersectionObserver(function (entries, observer) {
                if (!entries[0].isIntersecting) return;
                observer.disconnect();
                type();
            }, { threshold: 0.3 }).observe(footer);
        }

        // Letters get knocked out of the way by the crosshair, then spring back.
        if (finePointer && !reducedMotion) {
            var pushed = [];
            var pending = null;
            var measured = 0;

            // Where each letter sits in the code never changes, so measure each one once (and again on resize).
            var measure = function () {
                var origin = code.getBoundingClientRect();

                chars.slice(measured, shown).forEach(function (char) {
                    if (char.newline) return;

                    var box = char.node.getBoundingClientRect();
                    char.x = box.left - origin.left + box.width / 2;
                    char.y = box.top - origin.top + box.height / 2;
                });

                measured = shown;
            };

            var release = function () {
                pushed.forEach(function (span) { span.style.transform = ''; });
                pushed = [];
            };

            var scatter = function (e, radius, strength) {
                if (measured < shown) measure();

                var origin = code.getBoundingClientRect();
                var px = e.clientX - origin.left;
                var py = e.clientY - origin.top;

                release();

                chars.forEach(function (char, i) {
                    if (char.newline || i >= shown) return;

                    var dx = char.x - px;
                    var dy = char.y - py;
                    var distance = Math.hypot(dx, dy);

                    if (distance > radius) return;

                    var force = (1 - distance / radius) * strength;
                    var angle = Math.atan2(dy, dx);
                    var spin = ((i * 37) % 60) - 30;

                    char.node.style.transform = 'translate(' + (Math.cos(angle) * force).toFixed(1) + 'px, ' + (Math.sin(angle) * force).toFixed(1) + 'px) rotate(' + (spin * force / strength).toFixed(1) + 'deg)';
                    pushed.push(char.node);
                });
            };

            window.addEventListener('resize', function () { measured = 0; });

            footer.addEventListener('pointermove', function (e) {
                if (!pending) requestAnimationFrame(function () {
                    scatter(pending, 64, 18);
                    pending = null;
                });

                pending = e;
            });

            footer.addEventListener('pointerdown', function (e) {
                if (e.target.closest('a')) return;

                scatter(e, 150, 46);
                setTimeout(release, 220);
            });

            footer.addEventListener('pointerleave', release);
        }
    };

    // That's hundreds of letters to lay out, so leave it until you're nearly there
    // rather than holding up the animations at the top of the page.
    if (editor) {
        new IntersectionObserver(function (entries, observer) {
            if (!entries[entries.length - 1].isIntersecting) return;
            observer.disconnect();
            openEditor();
        }, { rootMargin: '200px 0px' }).observe(editor);
    }

    /*
     * Highlight the section you're reading in a post's "On this page" list.
     */
    var toc = document.querySelector('[data-toc]');

    if (toc && 'IntersectionObserver' in window) {
        var links = {};

        toc.querySelectorAll('a[href^="#"]').forEach(function (link) {
            links[decodeURIComponent(link.hash.slice(1))] = link;
        });

        var current = null;

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting || !links[entry.target.id]) return;
                if (current) current.classList.remove('is-current');
                current = links[entry.target.id];
                current.classList.add('is-current');
            });
        }, { rootMargin: '0px 0px -70% 0px' });

        Object.keys(links).forEach(function (id) {
            var heading = document.getElementById(id);
            if (heading) observer.observe(heading);
        });
    }

    /*
     * Filter the blog list by topic.
     */
    var topics = document.querySelector('[data-topics]');

    if (topics) {
        var found = document.querySelector('[data-topic-count]');

        var filter = function (button) {
            var topic = button.dataset.topic;
            var total = 0;

            // The less common topics only show while they're the one picked.
            topics.querySelectorAll('[data-topic]').forEach(function (chip) {
                chip.classList.toggle('is-active', chip === button);
                chip.setAttribute('aria-pressed', chip === button);
                if (chip.hasAttribute('data-extra')) chip.hidden = chip !== button;
            });

            document.querySelectorAll('.archive-year').forEach(function (year) {
                var visible = 0;

                year.querySelectorAll('[data-tags]').forEach(function (row) {
                    var show = !topic || row.dataset.tags.split(' ').indexOf(topic) !== -1;
                    row.hidden = !show;
                    if (show) visible += 1;
                });

                year.hidden = visible === 0;
                total += visible;
            });

            found.textContent = topic
                ? total + (total === 1 ? ' post' : ' posts') + ' about ' + button.dataset.name
                : 'All ' + total + ' posts';

            // Kept in the address, so a refresh, the back button or a shared link lands on the same list.
            var url = new URL(window.location);
            topic ? url.searchParams.set('topic', topic) : url.searchParams.delete('topic');
            history.replaceState(null, '', url);
        };

        var all = topics.querySelector('[data-topic=""]');

        topics.addEventListener('click', function (e) {
            var button = e.target.closest('[data-topic]');
            if (!button) return;

            // Pressing a picked one-off topic again (it has a ×) takes it away.
            filter(button.hasAttribute('data-extra') && button.classList.contains('is-active') ? all : button);
        });

        var asked = (new URLSearchParams(window.location.search).get('topic') || '').toLowerCase();
        var chip = asked && topics.querySelector('[data-topic="' + CSS.escape(asked) + '"]');

        if (chip) filter(chip);
    }

    /*
     * Runs a callback once a frame while the page is scrolling.
     */
    function onScroll(callback) {
        var queued = false;

        var run = function () {
            queued = false;
            callback();
        };

        ['scroll', 'resize'].forEach(function (event) {
            window.addEventListener(event, function () {
                if (!queued) requestAnimationFrame(run);
                queued = true;
            }, { passive: true });
        });

        callback();
    }

    /*
     * Runs a scene once a frame, but only while it's on screen.
     */
    function animate(element, frame) {
        var last = null;
        var visible = false;

        // With reduced motion, let it settle and leave it as a still picture.
        if (reducedMotion) {
            window.addEventListener('load', function () {
                for (var i = 0; i < 240; i++) frame(1 / 30, i / 30, i === 239);
            });

            return;
        }

        var step = function (now) {
            if (!visible) return;

            // Nothing here moves fast enough to need 120 frames a second, so a phone that offers them gets 60.
            if (last && (arriving || now - last < 10)) return requestAnimationFrame(step);

            frame(Math.min(0.05, (now - (last || now)) / 1000), now / 1000, true);
            last = now;
            requestAnimationFrame(step);
        };

        new IntersectionObserver(function (entries) {
            var entered = entries[entries.length - 1].isIntersecting;

            if (entered && !visible) {
                last = null;
                requestAnimationFrame(step);
            }

            visible = entered;
        }).observe(element);
    }

    /*
     * A canvas kept at the size and colour of its CSS box.
     */
    function easel(canvas) {
        var context = canvas.getContext('2d');
        var ratio = Math.min(2, window.devicePixelRatio || 1);
        var board = { context: context };
        var ink = settled(function () { return getComputedStyle(canvas).color; });

        var fit = function () {
            // Phones call it a resize when the address bar slides away, and sizing a canvas wipes it.
            if (board.width === canvas.offsetWidth && board.height === canvas.offsetHeight) return;

            board.width = canvas.offsetWidth;
            board.height = canvas.offsetHeight;
            canvas.width = board.width * ratio;
            canvas.height = board.height * ratio;
        };

        board.clear = function () {
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            context.clearRect(0, 0, board.width, board.height);
            context.fillStyle = context.strokeStyle = ink();
        };

        fit();
        window.addEventListener('resize', fit);

        return board;
    }

    /*
     * Smoke drawn the way an engraver would: ruled lines that get fatter where it's thicker.
     */
    function engravedSmoke(board, fine) {
        var rule = 3;
        var puffs = [];

        return {
            puff: function (x, y, options) {
                puffs.push(Object.assign({ x: x, y: y, vx: -14, vy: -20, size: 4, grow: 7, life: 5, age: 0, weight: 1, seed: Math.random() * 7 }, options));
            },

            step: function (delta, gust) {
                puffs = puffs.filter(function (puff) {
                    puff.age += delta;

                    var push = gust ? gust(puff) : { x: 0, y: 0 };
                    puff.vx += push.x * delta;
                    puff.vy += push.y * delta + 2.4 * delta;
                    puff.x += (puff.vx + Math.sin(puff.age * 2 + puff.seed) * 4) * delta;
                    puff.y += (puff.vy + Math.cos(puff.age * 1.6 + puff.seed) * 3) * delta;
                    puff.size += puff.grow * delta;

                    return puff.age < puff.life;
                });
            },

            draw: function () {
                var columns = Math.ceil(board.width / rule);
                var rows = Math.ceil(board.height / rule);
                var density = new Float32Array(columns * rows);

                puffs.forEach(function (puff) {
                    var faded = puff.age / puff.life;
                    var weight = puff.weight * Math.min(1, puff.age * 5) * Math.pow(1 - faded, 1.2);
                    var reach = puff.size / rule;
                    var cx = puff.x / rule;
                    var cy = puff.y / rule;

                    for (var row = Math.max(0, Math.floor(cy - reach)); row <= Math.min(rows - 1, cy + reach); row++) {
                        for (var column = Math.max(0, Math.floor(cx - reach)); column <= Math.min(columns - 1, cx + reach); column++) {
                            var distance = (Math.pow(column - cx, 2) + Math.pow(row - cy, 2)) / (reach * reach);
                            if (distance < 1) density[row * columns + column] += (1 - distance) * weight;
                        }
                    }
                });

                for (var i = 0; i < density.length; i++) {
                    if (density[i] < (fine ? 0.05 : 0.16)) continue;

                    var thickness = Math.min(1, density[i]) * (fine ? 1.1 : 2.1);
                    var x = (i % columns) * rule;
                    var y = Math.floor(i / columns) * rule;

                    board.context.fillRect(x, y + Math.sin(x * 0.045 + y) * 0.7 - thickness / 2, rule + 0.3, thickness);
                }
            },
        };
    }

    /*
     * Gives somebody in an engraving an arm to wave, for a couple of seconds.
     */
    function waveArm(context, x, y, size, since) {
        if (since > 2.4) return;

        var raised = Math.min(1, since * 5, (2.4 - since) * 5);
        var shoulder = 1.3 - raised * 2.1;
        var elbow = shoulder - raised * (0.7 + Math.sin(since * 13) * 0.55);
        var elbowX = x + Math.cos(shoulder) * size;
        var elbowY = y + Math.sin(shoulder) * size;

        context.save();
        context.lineWidth = size * 0.42;
        context.lineCap = context.lineJoin = 'round';
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(elbowX, elbowY);
        context.lineTo(elbowX + Math.cos(elbow) * size * 1.15, elbowY + Math.sin(elbow) * size * 1.15);
        context.stroke();
        context.restore();
    }

    /*
     * Where the pointer is, measured from a scene's top left corner.
     */
    function pointerOver(element) {
        var pointer = { x: -999, y: -999, moved: 0 };

        var follow = function (e) {
            var box = element.getBoundingClientRect();

            pointer.moved = pointer.x > -999 ? e.clientY - box.top - pointer.y : 0;
            pointer.x = e.clientX - box.left;
            pointer.y = e.clientY - box.top;
        };

        window.addEventListener('pointermove', follow, { passive: true });

        // A finger is only there for a moment, so let the tap linger and then forget it.
        window.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'mouse') return;

            follow(e);
            pointer.tapped = true;
            clearTimeout(pointer.leaving);
            pointer.leaving = setTimeout(function () { pointer.x = pointer.y = -999; }, 700);
        }, { passive: true });

        return pointer;
    }

    /*
     * Scenery goes by slower the further away it is.
     */
    function landscape(scene) {
        var strips = [].map.call(scene.querySelectorAll('[data-speed]'), function (strip) {
            return { element: strip, speed: Number(strip.dataset.speed), span: settled(function () { return strip.offsetWidth - scene.offsetWidth; }) };
        });

        return function (journey) {
            strips.forEach(function (strip) {
                strip.element.style.transform = 'translateX(' + (-(journey * strip.speed) % strip.span()).toFixed(1) + 'px)';
            });
        };
    }

    /*
     * A line of ground with a few stones in it, and long grass if you want it.
     */
    function ground(board) {
        var noise = function (n) { return Math.abs(Math.sin(n * 127.1) * 43758.5) % 1; };
        var level = function () { return board.height - 14; };

        return {
            draw: function (travelled) {
                var context = board.context;
                var from = travelled || 0;
                var gap = 84;

                for (var row = 0; row < 3; row++) {
                    var y = level() + row * 5 + 0.5;

                    context.beginPath();
                    context.lineWidth = 1.2 - row * 0.2;

                    if (!row) {
                        context.moveTo(0, y);
                        context.lineTo(board.width, y);
                    }

                    for (var i = Math.floor(from / gap) - 1; row && i * gap - from < board.width; i++) {
                        var x = (i + noise(i + row * 0.3)) * gap - from;

                        context.moveTo(x, y);
                        context.lineTo(x + 8 + noise(i + row * 0.7) * 34, y);
                    }

                    context.stroke();
                }
            },

            grass: function () {
                var bends = [];

                return {
                    draw: function (now, push, travelled) {
                        var context = board.context;
                        var first = Math.floor((travelled || 0) / 4.5);
                        context.beginPath();
                        context.lineWidth = 0.9;

                        for (var i = first - 1; i * 4.5 - travelled < board.width; i++) {
                            var along = i * 4.5;
                            var x = along - travelled;
                            var root = x + noise(i) * 4;
                            var clump = 0.5 + 0.5 * Math.sin(along * 0.013 + 1) * Math.sin(along * 0.031);
                            var tall = 4 + clump * 13 * (0.5 + noise(i + 0.5) * 0.7);
                            var breeze = Math.sin(now * 1.1 - x * 0.012) * 2.2 + Math.sin(now * 2.3 + i) * 0.5;

                            var blade = ((i % 1024) + 1024) % 1024;

                            bends[blade] = (bends[blade] || 0) + (push(root) * tall / 15 - (bends[blade] || 0)) * 0.12;

                            var tip = (noise(i + 0.2) - 0.5) * 6 + breeze * tall / 12 + bends[blade];

                            context.moveTo(root, level());
                            context.quadraticCurveTo(root + tip * 0.2, level() - tall * 0.6, root + tip, level() - tall + Math.min(tall * 0.6, Math.abs(bends[blade]) * 0.5));
                        }

                        context.stroke();
                    },
                };
            },
        };
    }

    /*
     * Coal that falls off things, and ends up on the floor.
     */
    function coal(board) {
        var lumps = [];

        return {
            spill: function (x, y, width, push, many) {
                for (var i = 0; i < many; i++) {
                    lumps.push({ x: x + Math.random() * width, y: y, vx: push * (0.3 + Math.random()), vy: -50 - Math.random() * 100, size: 1.5 + Math.random() * 2, age: 0 });
                }
            },

            step: function (delta, drift) {
                var floor = board.height - 15;

                lumps = lumps.filter(function (lump) {
                    lump.vy += 420 * delta;
                    lump.x += (lump.vx - (drift || 0)) * delta;
                    lump.y += lump.vy * delta;

                    if (lump.y > floor - lump.size) {
                        lump.y = floor - lump.size;
                        lump.vy *= -0.35;
                        lump.vx *= 0.6;
                    }

                    return (lump.age += delta) < 5;
                });
            },

            draw: function () {
                lumps.forEach(function (lump) {
                    board.context.globalAlpha = Math.min(1, 5 - lump.age);
                    board.context.beginPath();
                    board.context.ellipse(lump.x, lump.y, lump.size * 1.25, lump.size, lump.x * 0.1, 0, 7);
                    board.context.fill();
                });

                board.context.globalAlpha = 1;
            },
        };
    }

    /*
     * A bird on the wing, a long way off.
     */
    function wings(context, flap) {
        context.beginPath();
        context.moveTo(-8, -3 - flap * 5);
        context.quadraticCurveTo(-3, -5, 0, -2);
        context.quadraticCurveTo(3, -5, 8, -3 - flap * 5);
        context.stroke();
    }

    /*
     * A spoked wheel that's turned as far as it's rolled.
     */
    function spokedWheel(context, x, y, radius, travelled) {
        context.lineWidth = radius * 0.26;
        context.beginPath();
        context.arc(x, y, radius * 0.87, 0, 7);
        context.stroke();

        context.lineWidth = radius * 0.13;
        context.beginPath();

        for (var spoke = 0; spoke < 4; spoke++) {
            var angle = travelled / radius + spoke * Math.PI / 4;
            var reachX = Math.cos(angle) * radius * 0.8;
            var reachY = Math.sin(angle) * radius * 0.8;

            context.moveTo(x - reachX, y - reachY);
            context.lineTo(x + reachX, y + reachY);
        }

        context.stroke();
    }

    /*
     * The chimneys on the home page. They puff as your pointer goes by, and belch if you click.
     */
    var works = document.querySelector('[data-works]');

    if (works) {
        var sky = easel(works.querySelector('canvas'));
        var smoke = engravedSmoke(sky, true);
        var waft = { x: -999, y: -999, vx: 0, vy: 0 };
        var chimneys = [[0.306, 0.56], [0.421, 0.05], [0.684, 0.55], [0.794, 0.29], [0.891, 0.44]];
        var due = chimneys.map(function () { return Math.random() * 0.2; });
        var belching = chimneys.map(function () { return 0; });

        var stoke = function (e, seconds) {
            var box = works.getBoundingClientRect();
            if (e.target.closest('a') || e.clientX < box.left || e.clientY < box.top || e.clientY > box.bottom) return;

            var at = (e.clientX - box.left) / box.width;
            var distances = chimneys.map(function (chimney) { return Math.abs(chimney[0] - at); });
            var nearest = distances.indexOf(Math.min.apply(null, distances));

            belching[nearest] = Math.max(belching[nearest], seconds);
        };

        works.parentElement.addEventListener('pointermove', function (e) { stoke(e, 0.25); });
        works.parentElement.addEventListener('click', function (e) { stoke(e, 0.9); });

        window.addEventListener('pointermove', function (e) {
            var box = works.querySelector('canvas').getBoundingClientRect();
            var x = e.clientX - box.left;
            var y = e.clientY - box.top;

            if (waft.x > -999) {
                waft.vx = Math.max(-60, Math.min(60, x - waft.x));
                waft.vy = Math.max(-60, Math.min(60, y - waft.y));
            }

            waft.x = x;
            waft.y = y;
        }, { passive: true });

        // Tap the smoke to blow it away.
        window.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'mouse') return;

            var box = works.querySelector('canvas').getBoundingClientRect();

            waft = { x: e.clientX - box.left, y: e.clientY - box.top, vx: -50, vy: -30 };
        }, { passive: true });

        var worksSize = settled(function () { return { width: works.offsetWidth, height: works.offsetHeight }; });

        animate(works, function (delta, now, draw) {
            var width = worksSize().width;
            var height = worksSize().height;
            var scale = Math.min(1, width / 560);
            var breeze = (1 + Math.sin(now * 0.4) * 0.35) * scale;

            chimneys.forEach(function (chimney, i) {
                due[i] -= delta;
                belching[i] -= delta;
                if (due[i] > 0) return;

                var belch = belching[i] > 0;

                due[i] = belch ? 0.04 : 0.13 + Math.random() * 0.1;
                smoke.puff(sky.width - width + chimney[0] * width, sky.height - height + chimney[1] * height, {
                    vx: -9 * breeze - Math.random() * 3 * scale + (belch ? (Math.random() - 0.5) * 12 * scale : 0),
                    vy: (-12 - Math.random() * 4) * scale * (belch ? 2 : 1),
                    size: (belch ? 5 : 3.3) * scale,
                    grow: (2.4 + Math.random()) * scale * (belch ? 2.2 : 1),
                    life: (4 + Math.random() * 2) * Math.sqrt(scale),
                    weight: 0.4,
                });
            });

            smoke.step(delta, function (puff) {
                var near = Math.max(0, 1 - Math.hypot(puff.x - waft.x, puff.y - waft.y) / 90);

                return { x: -3 * breeze + waft.vx * near * 14, y: waft.vy * near * 14 };
            });

            waft.vx *= 0.9;
            waft.vy *= 0.9;

            if (!draw) return;
            sky.clear();
            smoke.draw();
        });
    }

    /*
     * The about page: the Majesta's stuck behind a horse and cart. Tap it to overtake.
     */
    var road = document.querySelector('[data-road]');

    if (road) {
        var dust = easel(road.querySelector('canvas'));
        var tyreSmoke = engravedSmoke(dust, true);
        var lumps = coal(dust);
        var verge = ground(dust);
        var grass = verge.grass();
        var hand = pointerOver(road);
        var cartElement = road.querySelector('.cart');
        var carElement = road.querySelector('.majesta');
        var cartHead = road.querySelector('.cart-head');
        var cartWheel = road.querySelector('[data-cart-wheel]');
        var carWheels = road.querySelectorAll('[data-car-wheel]');

        // Any change inside an SVG lays the whole drawing out again, so only turn a part when it has actually moved.
        var turnPart = function (part, degrees) {
            var transform = 'rotate(' + degrees.toFixed(1) + ')';

            if (part.turned === transform) return;

            part.turned = transform;
            part.setAttribute('transform', transform);
        };

        // The order a horse puts its feet down: hind, fore, then the same on the other side.
        var legs = [['hind', false, 0], ['fore', false, 0.25], ['hind', true, 0.5], ['fore', true, 0.75]].map(function (leg) {
            var element = road.querySelector('.leg.is-' + leg[0] + (leg[1] ? '.is-far' : ':not(.is-far)'));

            return { hip: element.querySelector('[data-leg]'), shin: element.querySelector('[data-shin]'), knee: leg[0] === 'fore' ? 46 : -38, offset: leg[2] };
        });

        var passBy = landscape(road);
        var walk = 30;
        var pace = walk;
        var journey = 0;
        var stride = 0;
        var bolting = 99;
        var car = { x: null, speed: pace, rolled: 0, lean: 0, braking: false, overtaking: false, out: 0 };
        var size = settled(function () { return { road: road.offsetWidth, cart: cartElement.offsetWidth, car: carElement.offsetWidth }; });

        // The cart stays put and the world goes by, with room behind it for the car.
        var cartAt = function () {
            return Math.min(size().road - size().cart - 8, size().road / 2 + size().car * 0.42);
        };

        carElement.addEventListener('click', function () {
            if (car.x > -carElement.offsetWidth / 2) car.overtaking = true;
        });

        // Spook the horse and it rears up, then legs it, losing some coal on the way.
        cartElement.addEventListener('click', function () {
            if (bolting < 4) return;

            bolting = 0;
            lumps.spill(cartAt() + cartElement.offsetWidth * 0.15, dust.height - 14 - cartElement.offsetHeight * 0.85, cartElement.offsetWidth * 0.35, -60, 9);
        });

        // Creep up behind the cart, brake, wait for a gap, then do it all over again.
        var followCart = function (delta, gap) {
            if (car.braking) {
                car.speed = Math.max(0, car.speed - Math.max(70, car.speed * 1.6) * delta);
                if (!car.speed && gap > 46) car.braking = false;
            } else {
                car.speed += (Math.min(620, Math.max(pace * 1.6, pace + gap * 1.5)) - car.speed) * Math.min(1, delta * 1.5);
                if (gap < 15 + Math.max(0, car.speed - pace) * 0.35) car.braking = true;
            }
        };

        animate(road, function (delta, now, draw) {
            var length = size().car;
            var cartX = cartAt();
            var before = car.speed;

            if (car.x === null) car.x = cartX - length - 40;

            bolting += delta;
            pace += ((bolting > 0.5 && bolting < 3.4 ? 190 : walk) - pace) * Math.min(1, delta * 2.5);
            if (bolting < 0.5) pace = 0;

            if (car.overtaking) {
                car.braking = false;
                car.speed += (car.speed < 90 ? 170 : 330) * delta;

                if (car.speed < 260) {
                    tyreSmoke.puff(car.x + length * 0.22, dust.height - 20, {
                        vx: -20 - Math.random() * 70,
                        vy: -6 - Math.random() * 30,
                        size: 4,
                        grow: 14 + Math.random() * 14,
                        life: 1 + Math.random() * 1.6,
                        weight: 0.15,
                    });
                }

                // Round the block, and stuck again.
                if (car.x > size().road + 900) {
                    car.overtaking = false;
                    car.speed = 320;
                    car.x = -length - 260;
                }
            } else {
                followCart(delta, cartX - car.x - length);
            }

            car.x += (car.speed - pace) * delta;

            // Never into the back of it, however suddenly the horse stops.
            if (!car.overtaking && car.x > cartX - length - 10) {
                car.x = cartX - length - 10;
                car.speed = Math.min(car.speed, pace);
                car.braking = true;
            }

            car.rolled += car.speed * delta;
            car.lean += ((delta ? (car.speed - before) / delta : 0) / 420 - car.lean) * Math.min(1, delta * 7);
            car.out += ((car.overtaking ? 1 : 0) - car.out) * Math.min(1, delta * 4);
            journey += pace * delta;

            // A longer stride when it's in a hurry, so its feet never slide.
            var reach = 14 + (pace - walk) / 160 * 12;
            stride += pace * delta / (size().cart * 0.4 * Math.tan(reach * Math.PI / 180) / 0.62);

            tyreSmoke.step(delta);
            lumps.step(delta, pace);
            if (!draw) return;

            var rear = bolting < 0.6 ? Math.sin(Math.PI * bolting / 0.6) * -11 : 0;

            cartElement.style.transform = 'translate(' + cartX.toFixed(1) + 'px, ' + (Math.abs(Math.sin(stride * Math.PI * 2)) * -1.1).toFixed(2) + 'px) rotate(' + rear.toFixed(2) + 'deg)';
            cartHead.style.transform = 'rotate(' + (Math.sin(stride * Math.PI * 4) * 1.6 + rear * 0.5).toFixed(2) + 'deg)';
            turnPart(cartWheel, journey / size().cart * 270 % 360);

            legs.forEach(function (leg) {
                var phase = (stride + 1 - leg.offset) % 1;
                var lift = Math.max(0, (phase - 0.62) / 0.38);
                var swing = lift ? Math.cos(Math.PI * lift) * reach : (phase / 0.31 - 1) * reach;

                turnPart(leg.hip, swing);
                turnPart(leg.shin, Math.sin(Math.PI * lift) * leg.knee);
            });

            carElement.style.transform = 'translate(' + car.x.toFixed(1) + 'px, ' + (car.out * 7).toFixed(1) + 'px) scale(' + (1 + car.out * 0.04).toFixed(3) + ') rotate(' + Math.max(-1.1, Math.min(1.1, -car.lean)).toFixed(2) + 'deg)';

            carWheels.forEach(function (wheel) {
                turnPart(wheel, car.rolled / (length * 0.0684) * 57.3 % 360);
            });

            passBy(journey);

            dust.clear();
            tyreSmoke.draw();
            verge.draw(journey);
            lumps.draw();

            grass.draw(now, function (x) {
                // The grass parts round your pointer, and the car drags it along.
                var brush = hand.y > 70 ? (x - hand.x) / 34 : 9;
                var wake = (x - car.x - length * 0.4) / (length * 0.5);

                return Math.sign(brush) * Math.exp(-brush * brush) * 15 + Math.exp(-wake * wake) * Math.min(1, car.speed / 420) * 16;
            }, journey);
        });
    }

    /*
     * The blog's narrowboat. Run your pointer through the water, say hello to the boatman
     * or go after the fish.
     */
    var canal = document.querySelector('[data-canal]');

    if (canal) {
        var cut = easel(canal.querySelector('canvas'));
        var stove = engravedSmoke(cut);
        var boatElement = canal.querySelector('.boat');
        var boat = { x: Math.max(24, (canal.offsetWidth - 1088) / 2) + Math.min(160, canal.offsetWidth * 0.06), due: 0 };
        var ripples = [];
        var boatLength = settled(function () { return boatElement.offsetWidth; });
        var boatInk = settled(function () { return getComputedStyle(boatElement).color; });
        var pageColour = settled(function () { return getComputedStyle(document.body).backgroundColor; });
        var depth = function () { return Math.round(boatLength() * 0.139); };

        // Bulrushes on the near side, where the bank would be.
        var rushes = [[0.035, 9], [0.9, 6]].reduce(function (all, clump) {
            for (var i = 0; i < clump[1]; i++) {
                all.push({ at: clump[0], x: (i - clump[1] / 2) * 7 + Math.random() * 5, tall: 26 + Math.random() * 30, lean: (i / clump[1] - 0.5) * 16, head: i % 3 === 1 });
            }

            return all;
        }, []);

        var ripple = function (e) {
            var box = canal.getBoundingClientRect();
            var x = e.clientX - box.left;
            var y = e.clientY - box.top;
            var latest = ripples[ripples.length - 1];

            if (y < box.height - depth() - 2 || (latest && Math.hypot(latest.x - x, latest.y - y) < 26)) return;

            ripples.push({ x: x, y: y, age: 0 });
            if (ripples.length > 12) ripples.shift();
        };

        canal.addEventListener('pointermove', ripple);
        canal.addEventListener('pointerdown', ripple);

        var fishes = [];
        var waving = -2;
        var rocking = 0;
        var tooting = 0;

        var sayHello = function () {
            if (waving > 2.4) waving = 0;
        };

        boatElement.addEventListener('pointerenter', sayHello);

        boatElement.addEventListener('click', function () {
            sayHello();
            rocking = 1;
            tooting = 0.7;
        });

        canal.addEventListener('click', function (e) {
            var box = canal.getBoundingClientRect();
            var under = e.clientY - box.bottom + depth();

            if (under > 0) fishes.push({ from: e.clientX - box.left, depth: Math.min(depth() - 14, under), age: 0, way: Math.random() < 0.5 ? -1 : 1 });
        });

        animate(canal, function (delta, now, draw) {
            var surface = cut.height - depth();
            var length = boatLength();
            var keel = cut.height - length * 0.065;

            boat.x += 22 * delta;
            if (boat.x > cut.width) boat.x = -length;

            rocking *= Math.pow(0.4, delta);
            waving += delta;
            tooting -= delta;

            var bob = Math.sin(now * 1.3) * 1.1 + Math.sin(now * 5) * rocking * 1.6;
            var tilt = Math.sin(now * 0.9) * 0.18 + Math.sin(now * 4.2) * rocking * 1.3;

            if ((boat.due -= delta) < 0) {
                var toot = tooting > 0;

                boat.due = toot ? 0.05 : 0.16;
                stove.puff(boat.x + length * 0.265, keel - length * 0.126 + bob, { vx: -9, vy: (-13 - Math.random() * 5) * (toot ? 2 : 1), size: toot ? 4 : 2.5, grow: toot ? 6 : 3.6, life: toot ? 2.4 : 3.6, weight: 0.6 });
            }

            fishes = fishes.filter(function (fish) {
                var before = fish.age;
                fish.age += delta;

                // A splash on the way out and another on the way back in.
                if (before < 0.08 && fish.age >= 0.08) ripples.push({ x: fish.from, y: surface + fish.depth, age: 0 });
                if (before < 1 && fish.age >= 1) ripples.push({ x: fish.from + fish.way * 54, y: surface + fish.depth, age: 0 });

                return fish.age < 1;
            });

            stove.step(delta);

            ripples = ripples.filter(function (ripple) { return (ripple.age += delta) < 2.4; });

            if (!draw) return;

            boatElement.style.transform = 'translate(' + boat.x.toFixed(1) + 'px, ' + bob.toFixed(2) + 'px) rotate(' + tilt.toFixed(3) + 'deg)';

            cut.clear();
            stove.draw();

            var ink = cut.context.strokeStyle;
            var lean = tilt * Math.PI / 180;

            // The boat turns about its middle, so the boatman's shoulder has to go with it.
            cut.context.strokeStyle = cut.context.fillStyle = boatInk();
            waveArm(cut.context, boat.x + length * 0.079 + lean * length * 0.02, keel - length * 0.0983 + bob - lean * length * 0.42, length * 0.0165, Math.max(0, waving) || 99);

            fishes.forEach(function (fish) {
                var arc = fish.age * Math.PI;

                cut.context.save();
                cut.context.translate(fish.from + fish.way * fish.age * 54, surface + fish.depth - Math.sin(arc) * (fish.depth + 22));
                cut.context.scale(fish.way, 1);
                cut.context.rotate(-Math.cos(arc) * 1.1);
                cut.context.beginPath();
                cut.context.moveTo(9, 0);
                cut.context.quadraticCurveTo(3, -5, -5, -0.8);
                cut.context.lineTo(-10, -4 + Math.sin(fish.age * 40) * 1.5);
                cut.context.lineTo(-8.4, 0);
                cut.context.lineTo(-10, 4 + Math.sin(fish.age * 40) * 1.5);
                cut.context.lineTo(-5, 0.8);
                cut.context.quadraticCurveTo(3, 4.4, 9, 0);

                // Outlined in the page colour so it stands out against the boat.
                cut.context.lineWidth = 3;
                cut.context.strokeStyle = pageColour();
                cut.context.stroke();
                cut.context.fill();
                cut.context.beginPath();
                cut.context.arc(5, -0.9, 0.8, 0, 7);
                cut.context.fillStyle = cut.context.strokeStyle;
                cut.context.fill();
                cut.context.restore();
            });

            cut.context.strokeStyle = cut.context.fillStyle = ink;

            for (var row = 0; surface + 2 + row * 4.6 < cut.height; row++) {
                var y = surface + 2 + row * 4.6;
                var beyond = y < keel + bob;
                var drawing = false;

                // Thinner and fainter the deeper it gets.
                cut.context.beginPath();
                cut.context.globalAlpha = 0.62 - row * 0.045;
                cut.context.lineWidth = 1.1 - row * 0.05;

                for (var x = 0; x <= cut.width; x += 5) {
                    var wave = Math.sin(x * 0.021 + now * 0.7 + row * 1.9) + Math.sin(x * 0.053 - now * 1.1 + row * 4.3) * 0.8;

                    // It's choppier just behind the boat.
                    var astern = boat.x + 20 - x;
                    if (astern > 0 && astern < 260) wave += Math.sin(x * 0.16 + now * 5 + row) * (1 - astern / 260) * 1.2;

                    var lift = 0;

                    ripples.forEach(function (ripple) {
                        var distance = Math.hypot(x - ripple.x, (y - ripple.y) * 2.6);
                        var ring = Math.exp(-Math.pow((distance - ripple.age * 62) / 11, 2)) * (1 - ripple.age / 2.4);

                        lift += ring * 3.4;
                        wave += ring * 2.4;
                    });

                    // You can't see the water on the far side of the boat.
                    var behind = beyond && x > boat.x + length * 0.035 && x < boat.x + length * 0.97;

                    if (behind || (row > 0 && wave < 0.15)) {
                        drawing = false;
                        continue;
                    }

                    cut.context[drawing ? 'lineTo' : 'moveTo'](x, y + Math.sin(x * 0.05 + now * 1.6 + row) * (row ? 0.9 : 0.4) - lift);
                    drawing = true;
                }

                cut.context.stroke();
            }

            cut.context.globalAlpha = 1;

            rushes.forEach(function (rush) {
                var root = rush.at * cut.width + rush.x;
                var sway = rush.lean + Math.sin(now * 0.9 - root * 0.01) * 3 + Math.sin(now * 2.1 + rush.x) * 0.6;
                var tip = cut.height - rush.tall;

                cut.context.beginPath();
                cut.context.lineWidth = 1.3;
                cut.context.moveTo(root, cut.height);
                cut.context.quadraticCurveTo(root + sway * 0.2, cut.height - rush.tall * 0.6, root + sway, tip);
                cut.context.stroke();

                if (!rush.head) return;

                cut.context.beginPath();
                cut.context.lineWidth = 4;
                cut.context.lineCap = 'round';
                cut.context.moveTo(root + sway * 0.94, tip + 4);
                cut.context.lineTo(root + sway * 0.72, tip + 14);
                cut.context.stroke();
                cut.context.lineCap = 'butt';
            });
        });
    }

    /*
     * The portfolio train, rolling through the Black Country. It slows up when you go for a wagon.
     */
    var train = document.querySelector('[data-train]');

    if (train) {
        var trainSet = train.querySelector('.train-set');
        var cruise = 30;
        var trainSpeed = cruise;
        var journey = 0;
        var passBy = landscape(train);
        var slack = [].map.call(train.querySelectorAll('.wagon'), function (wagon) { return { wagon: wagon, by: 0 }; });
        var travelled = window.innerWidth > 900 || reducedMotion ? 0 : window.innerWidth * -0.16;

        var engine = train.querySelector('.engine');
        var whistled = 99;

        // Sound the whistle: off it goes, and the birds aren't keen.
        engine.addEventListener('click', function () {
            whistled = 0;
        });

        var touched = false;

        var pick = function (wagon) {
            slack.forEach(function (coupling) { coupling.wagon.classList.toggle('is-picked', coupling.wagon === wagon); });

            if (!wagon) return;

            // Keep the whole name on the screen.
            var name = wagon.querySelector('span');
            name.style.marginLeft = '';

            var box = name.getBoundingClientRect();
            var over = Math.max(0, 16 - box.left) - Math.max(0, box.right + 16 - window.innerWidth);

            name.style.marginLeft = over + 'px';
        };

        document.addEventListener('pointerdown', function (e) {
            touched = e.pointerType === 'touch';

            if (!e.target.closest('.wagon')) pick(null);
        });

        // You can't hover with a finger, so the first tap says what's in the wagon and the second takes you there.
        train.addEventListener('click', function (e) {
            var wagon = e.target.closest('.wagon');
            if (!wagon) return;

            if (touched && e.detail && !wagon.classList.contains('is-picked')) {
                e.preventDefault();
                e.stopPropagation();
                pick(wagon);

                return;
            }

            pick(null);

            document.querySelectorAll('.is-found').forEach(function (project) { project.classList.remove('is-found'); });
            document.getElementById(decodeURIComponent(wagon.hash.slice(1))).classList.add('is-found');
        }, true);

        // A train that's too long for the screen has to go through it, or you'd never see the back.
        var trainFits = settled(function () { return train.offsetWidth > engine.offsetWidth + slack.length * slack[0].wagon.offsetWidth + 60; });
        var trainSize = settled(function () {
            return { train: train.offsetWidth, nose: trainSet.offsetLeft + trainSet.offsetWidth, back: trainSet.lastElementChild.offsetLeft + trainSet.offsetLeft };
        });

        animate(train, function (delta) {
            if (reducedMotion) return;

            var busy = train.querySelector('.wagon:hover, .wagon:focus-visible, .wagon.is-picked');
            var nose = trainSize().nose;
            var length = nose - trainSize().back;

            var hurrying = whistled > 0.4 && whistled < 2.6;
            var pull = ((busy ? 0 : hurrying ? 150 : cruise) - trainSpeed) * (busy ? 5 : 1.4);

            trainSpeed += pull * Math.min(0.2, delta);
            journey += trainSpeed * delta;

            if (trainFits()) {
                travelled = (trainSpeed - cruise) * 0.7 + Math.sin(journey * 0.004) * 12;
            } else {
                travelled += trainSpeed * 0.75 * delta;
            }

            // The couplings go tight or slack one after another, so a knock runs down the train.
            var strain = Math.max(-1.6, Math.min(1.6, pull * -0.03));
            var shunted = 0;

            slack.forEach(function (coupling) {
                coupling.by += (strain - coupling.by) * Math.min(1, delta * 16);
                strain = coupling.by;
                shunted += coupling.by;
                coupling.wagon.style.transform = 'translateX(' + shunted.toFixed(2) + 'px)';
            });

            if (nose + travelled - length > trainSize().train) travelled = -nose;
            passBy(journey);

            trainSet.style.transform = 'translateX(' + travelled.toFixed(1) + 'px)';
        });
    }

    /*
     * Telegraph wires over the railway. They twang if you touch them, and the birds don't like it.
     */
    if (train) {
        var line = easel(train.querySelector('canvas'));
        var embankment = ground(line);
        var finger = pointerOver(train);
        var span = 236;
        var plucks = {};
        var steam = engravedSmoke(line);
        var above = null;
        var chuffed = 0;
        var birds = [[0.3, 0, 0.35], [0.3, 0, 0.42], [0.3, 1, 0.7], [0.62, 0, 0.5], [0.62, 1, 0.28], [0.62, 1, 0.34], [0.85, 0, 0.6]].map(function (perch, i) {
            return { along: perch[0], wire: perch[1], at: perch[2], away: 0, side: i % 2 ? 1 : -1, seed: i * 1.7 };
        });

        // The poles go by too, so a span's number is how far down the line it is.
        var passed = function () { return Math.floor(journey / span); };
        var firstPole = function () { return (line.width / 2) % span - span * 1.5 - journey % span; };

        // How high a wire hangs, part way along a span, including any twang left in it.
        var wireAt = function (index, wire, at, now) {
            var pluck = plucks[index + ':' + wire];
            var twang = 0;

            if (pluck) {
                var since = now - pluck.at;
                twang = Math.sin(Math.PI * at) * pluck.by * Math.exp(-since * 1.9) * Math.cos(since * 26);
            }

            return line.height - 122 + wire * 9 + 4 * at * (1 - at) * 17 + Math.sin(now * 0.9 + index + wire) * Math.sin(Math.PI * at) * 0.7 + twang;
        };

        var rolling = [].map.call(train.querySelectorAll('.engine, .wagon'), function (car) {
            var isEngine = car === engine;

            return {
                element: car,
                isEngine: isEngine,
                // Where the wheels go and how big they are, as a share of its width.
                wheels: isEngine ? [[0.16, 0.034], [0.277, 0.034], [0.395, 0.034], [0.568, 0.046], [0.716, 0.046], [0.864, 0.046]] : [[0.4, 0.1], [0.82, 0.1]],
            };
        });

        animate(train, function (delta, now, draw) {
            // Crossing a wire plucks it.
            var along = (finger.x - firstPole()) / span;
            var index = Math.floor(along) + passed();
            var at = along - Math.floor(along);
            var side = [0, 1, 2].map(function (wire) { return finger.y > wireAt(index, wire, at, 1e6 + now); });

            if (above && above.index === index) {
                side.forEach(function (below, wire) {
                    if (below !== above.side[wire]) plucks[index + ':' + wire] = { at: now, by: Math.max(-6, Math.min(6, finger.moved || 4)) };
                });
            }

            above = { index: index, side: side };

            if (finger.tapped) {
                finger.tapped = false;

                [0, 1, 2].forEach(function (wire) {
                    if (Math.abs(finger.y - wireAt(index, wire, at, now)) < 24) plucks[index + ':' + wire] = { at: now, by: 6 - wire };
                });
            }

            birds.forEach(function (bird) {
                // Each has its own span, and turns up again further down the line.
                var spans = Math.ceil(line.width / span) + 3;
                var from = ((Math.round(bird.along * spans) - passed()) % spans + spans) % spans;

                bird.x = firstPole() + (from + bird.at) * span;
                bird.y = wireAt(from + passed(), bird.wire, bird.at, now);

                if (!bird.away && (Math.hypot(finger.x - bird.x, finger.y - bird.y) < 46 || (whistled > bird.seed * 0.05 && whistled < 0.7))) bird.away = 0.001;
                if (bird.away) bird.away += delta;
                if (bird.away > 8) bird.away = 0;
            });

            var cab = engine.getBoundingClientRect();
            var cabX = cab.left - train.getBoundingClientRect().left;
            var cabY = line.height - 14 - cab.width * 178 / 440;

            whistled += delta;

            if (whistled < 0.8) {
                steam.puff(cabX + cab.width * 0.886, cabY, { vx: -10 - trainSpeed * 0.5 - Math.random() * 20, vy: -50 - Math.random() * 25, size: 4, grow: 13, life: 1.3 + Math.random() * 0.7, weight: 0.5 });
            }

            // It chuffs twice for every turn of the wheels.
            var chuff = Math.floor(journey / (cab.width * 0.046 * Math.PI));

            if (chuff !== chuffed) {
                chuffed = chuff;

                for (var puff = 0; puff < 3; puff++) {
                    steam.puff(cabX + cab.width * 0.886, cabY, { vx: -4 - trainSpeed * 0.5 - Math.random() * 8, vy: -24 - Math.random() * 12, size: 3.5, grow: 6 + Math.random() * 3, life: 2 + Math.random(), weight: 0.5 });
                }
            }

            steam.step(delta);

            if (!draw) return;

            line.clear();
            steam.draw();
            embankment.draw(journey);
            waveArm(line.context, cabX + cab.width * 0.368, cabY + cab.width * 0.155, cab.width * 0.036, whistled);

            var context = line.context;
            var foot = line.height - 14;

            for (var pole = 0, x = firstPole(); x < line.width + span; pole++, x += span) {
                context.lineWidth = 2.2;
                context.beginPath();
                context.moveTo(x, foot);
                context.lineTo(x, line.height - 132);
                context.stroke();

                context.lineWidth = 1.3;
                context.beginPath();

                for (var wire = 0; wire < 3; wire++) {
                    context.moveTo(x - 8 + wire, line.height - 121 + wire * 9);
                    context.lineTo(x + 8 - wire, line.height - 121 + wire * 9);
                }

                context.stroke();
                context.lineWidth = 0.9;
                context.beginPath();

                for (var strand = 0; strand < 3; strand++) {
                    for (var step = 0; step <= 24; step++) {
                        context[step ? 'lineTo' : 'moveTo'](x + span * step / 24, wireAt(pole + passed(), strand, step / 24, now));
                    }
                }

                context.stroke();
            }

            var ink = context.strokeStyle;
            var trainLeft = train.querySelector('canvas').getBoundingClientRect().left;

            rolling.forEach(function (car) {
                var box = car.element.getBoundingClientRect();
                var left = box.left - trainLeft;

                if (left > line.width || left + box.width < 0) return;

                context.strokeStyle = getComputedStyle(car.element).color;

                car.wheels.forEach(function (wheel) {
                    spokedWheel(context, left + wheel[0] * box.width, foot - wheel[1] * box.width, wheel[1] * box.width, journey);
                });

                context.lineWidth = 1.6;
                context.beginPath();

                if (car.isEngine) {
                    // The rod that joins the driving wheels.
                    var radius = 0.046 * box.width;
                    var turn = journey / radius;
                    var rodX = left + Math.cos(turn) * radius * 0.55;
                    var rodY = foot - radius + Math.sin(turn) * radius * 0.55;

                    context.moveTo(rodX + 0.568 * box.width, rodY);
                    context.lineTo(rodX + 0.864 * box.width, rodY);
                } else {
                    context.moveTo(left + box.width * 0.9, foot - box.width * 0.25);
                    context.lineTo(left + box.width * 1.14, foot - box.width * 0.25);
                }

                context.stroke();
            });

            context.strokeStyle = ink;

            birds.forEach(function (bird) {
                // Off in a loop, then back down to the same spot.
                var trip = bird.away / 8;
                var flap = Math.sin(now * 17 + bird.seed);
                var loop = Math.sin(Math.PI * trip);

                context.save();
                context.translate(bird.x + bird.side * loop * (150 + bird.seed * 22) + Math.sin(trip * 12 + bird.seed) * loop * 22, bird.y - loop * (40 + bird.seed * 5));
                context.scale(Math.cos(Math.PI * trip) < 0 ? -bird.side : bird.side, 1);

                if (bird.away) {
                    context.lineWidth = 1.4;
                    wings(context, flap);
                } else {
                    context.rotate(Math.sin(now * 0.7 + bird.seed * 3) > 0.93 ? 0.35 : 0);
                    context.beginPath();
                    context.ellipse(0, -4, 3, 4.3, 0.45, 0, 7);
                    context.ellipse(1.9, -8.4, 2, 2, 0, 0, 7);
                    context.moveTo(3.6, -9);
                    context.lineTo(6.2, -8.2);
                    context.lineTo(3.6, -7.6);
                    context.moveTo(-1, -2.5);
                    context.lineTo(-4.4, 4);
                    context.lineTo(-2, 3.4);
                    context.lineTo(1, -1);
                    context.fill();
                }

                context.restore();
            });
        });
    }

    /*
     * On the CV, one cage goes down the pit as the other comes up.
     */
    var pit = document.querySelector('[data-pit]');

    if (pit) {
        var cages = pit.querySelectorAll('[data-cage]');
        var wheels = document.querySelectorAll('[data-wheel]');
        var jobs = pit.querySelectorAll('.cv-row');
        var tunnels = pit.querySelectorAll('[data-tunnel]');

        // Give anybody down there a poke and they jump.
        pit.querySelectorAll('[data-tunnel], [data-cage]').forEach(function (poked) {
            poked.addEventListener('click', function () { poked.classList.add('is-poked'); });
            poked.addEventListener('animationend', function () { poked.classList.remove('is-poked'); });
        });

        var stops = [];
        var reading = 0;
        var lowered = 24;
        var winding = 0;

        // As one lift goes down, the other comes up.
        var wind = function () {
            cages[0].style.transform = 'translateY(' + lowered.toFixed(1) + 'px)';
            cages[1].style.transform = 'translateY(' + (stops[stops.length - 1] + 24 - lowered).toFixed(1) + 'px)';
            wheels[0].style.transform = 'rotate(' + (lowered / 45).toFixed(3) + 'rad)';
            wheels[1].style.transform = 'rotate(' + (-lowered / 45).toFixed(3) + 'rad)';
        };

        onScroll(function () {
            var top = pit.getBoundingClientRect().top;
            var narrow = window.innerWidth <= 900;

            reading = 0;

            jobs.forEach(function (job, i) {
                var row = job.getBoundingClientRect();
                var level = (narrow ? row.bottom - tunnels[i].offsetHeight : row.top + row.height / 2 - 35) - top;

                tunnels[i].style.setProperty('--level', level.toFixed(0) + 'px');
                stops[i] = level + tunnels[i].offsetHeight - cages[0].offsetHeight - 2;

                if (row.top < window.innerHeight * 0.5) reading = i;
            });

            jobs.forEach(function (job, i) {
                job.classList.toggle('is-current', i === reading);
                tunnels[i].classList.toggle('is-lit', i === reading);
            });

            if (reducedMotion) {
                lowered = stops[reading];
                wind();
            }
        });

        if (!reducedMotion) {
            animate(pit, function (delta) {
                // It glides down to the job you're reading, and waits there.
                winding += ((stops[reading] - lowered) * 16 - winding * 8) * delta;
                winding = Math.max(-320, Math.min(320, winding));
                lowered += winding * delta;

                wind();
            });
        }
    }

    /*
     * The 404 page is above the clouds, in the balloon that went up from Wolverhampton in 1862.
     * Tap it and they'll throw a sandbag out.
     */
    var aloft = document.querySelector('[data-sky]');

    if (aloft) {
        var air = easel(aloft.querySelector('canvas'));
        var balloon = aloft.querySelector('.balloon');
        var driftBy = landscape(aloft);
        var lift = { height: -0.75, speed: 0, rock: 0 };
        var sandbags = [];
        var flock = [[0, 0], [26, 15], [47, -7], [66, 22]];

        balloon.addEventListener('click', function () {
            var box = balloon.getBoundingClientRect();
            var within = aloft.getBoundingClientRect();
            var side = Math.random() < 0.5 ? 0.35 : 0.65;

            sandbags.push({ x: box.left - within.left + box.width * side, y: box.top - within.top + box.height * 0.9, speed: 0, spin: (side - 0.5) * 3, age: 0 });

            lift.speed = Math.min(0.2, lift.speed + 0.13);
            lift.rock += (side - 0.5) * 16;
        });

        animate(aloft, function (delta, now, draw) {
            // It finds its own level, so it comes up through the clouds and settles.
            lift.speed -= (lift.height * 0.55 + lift.speed * 1.15) * delta;
            lift.height += lift.speed * delta;
            lift.rock *= Math.pow(0.45, delta);

            sandbags = sandbags.filter(function (bag) {
                bag.speed += 520 * delta;
                bag.y += bag.speed * delta;
                bag.age += delta;

                return bag.y < air.height;
            });

            if (!draw) return;

            var tall = balloon.offsetHeight;
            var across = Math.sin(now * 0.21) * 16;
            var up = lift.height * tall + Math.sin(now * 0.7) * 6;
            var lean = Math.sin(now * 0.45) * 1.1 + Math.sin(now * 2.2) * lift.rock * 0.3;

            balloon.style.transform = 'translate(' + across.toFixed(1) + 'px, ' + (-up).toFixed(1) + 'px) rotate(' + lean.toFixed(2) + 'deg)';
            driftBy(now * 16);

            var context = air.context;

            air.clear();

            sandbags.forEach(function (bag) {
                context.save();
                context.translate(bag.x, bag.y);
                context.rotate(bag.spin * bag.age);
                context.beginPath();
                context.ellipse(0, 0, 4.6, 6.4, 0, 0, 7);
                context.rect(-2, -9, 4, 4);
                context.fill();
                context.restore();
            });

            // A few birds come by now and then, and give it a wide berth.
            var past = (now * 34 + air.width * 0.3) % (air.width + 900);

            context.lineWidth = 1.4;

            flock.forEach(function (bird, i) {
                context.save();
                context.translate(past - bird[0] - 60, air.height * 0.69 + bird[1] + Math.sin(now * 0.8 + i) * 5);
                wings(context, Math.sin(now * 9 + i * 1.7) * (Math.sin(now * 0.9 + i) > -0.3 ? 1 : 0.15));
                context.restore();
            });
        });
    }

    /*
     * Lightbox for the photos on the about page.
     */
    document.querySelectorAll('.lightbox-img').forEach(function (img) {
        var open = function () {
            var overlay = document.createElement('div');
            overlay.className = 'lightbox-overlay';
            overlay.tabIndex = -1;
            overlay.setAttribute('role', 'dialog');
            overlay.setAttribute('aria-label', img.alt);

            var full = document.createElement('img');
            full.src = img.dataset.full;
            full.alt = img.alt;
            overlay.appendChild(full);

            function close() {
                overlay.remove();
                document.removeEventListener('keydown', onKeydown);
                img.focus();
            }

            function onKeydown(e) {
                if (e.key === 'Escape') close();
            }

            overlay.addEventListener('click', close);
            document.addEventListener('keydown', onKeydown);
            document.body.appendChild(overlay);
            overlay.focus();
        };

        // Reachable from the keyboard too, not just with a click.
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
        img.setAttribute('aria-label', 'Open the photo of ' + img.alt);

        img.addEventListener('click', open);
        img.addEventListener('keydown', function (e) {
            if (e.key !== 'Enter' && e.key !== ' ') return;

            e.preventDefault();
            open();
        });
    });

    /*
     * Says which theme is on, for screen readers.
     */
    var themeToggle = document.getElementById('theme-toggle');

    if (themeToggle) {
        var sayTheme = function () {
            themeToggle.setAttribute('aria-label', document.body.classList.contains('dark') ? 'Switch to light theme' : 'Switch to dark theme');
        };

        sayTheme();
        themeToggle.addEventListener('click', function () { setTimeout(sayTheme); });
    }
})();
