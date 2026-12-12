/*
 * Progressive UX enhancements.
 * Every block is optional and guarded, so this file is safe on any page.
 */
(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ── Reading progress + reading time ─────────────────────────────── */
    var article = document.querySelector(".page-body");
    var progressBar = document.getElementById("reading-progress");
    var readingTimeEl = document.getElementById("reading-time");

    if (article && readingTimeEl) {
        var words = (article.textContent || "").trim().split(/\s+/).filter(Boolean).length;
        var minutes = Math.max(1, Math.round(words / 200));
        readingTimeEl.textContent = minutes + " min read";
    }

    if (article && progressBar) {
        var progressRaf = 0;
        var updateProgress = function () {
            progressRaf = 0;
            var max = document.documentElement.scrollHeight - window.innerHeight;
            var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            progressBar.style.width = (ratio * 100).toFixed(2) + "%";
            progressBar.classList.toggle("is-visible", window.scrollY > 80);
        };
        var requestProgress = function () {
            if (!progressRaf) progressRaf = requestAnimationFrame(updateProgress);
        };
        window.addEventListener("scroll", requestProgress, { passive: true });
        window.addEventListener("resize", requestProgress, { passive: true });
        updateProgress();
    }

    /* ── Table of contents + scrollspy ────────────────────────────────── */
    var toc = document.getElementById("article-toc");
    if (article && toc) {
        var headings = [].slice.call(article.querySelectorAll("h2[id], h3[id]"));
        if (headings.length >= 3) {
            var list = document.createElement("ul");
            headings.forEach(function (h) {
                var li = document.createElement("li");
                var a = document.createElement("a");
                a.href = "#" + h.id;
                a.textContent = h.textContent.trim();
                a.className = h.tagName === "H3" ? "toc-h3" : "toc-h2";
                li.appendChild(a);
                list.appendChild(li);
            });
            toc.appendChild(list);
            toc.hidden = false;
            if (window.innerWidth >= 1024) toc.open = true;

            var tocLinks = [].slice.call(toc.querySelectorAll("a"));
            var spyRaf = 0;
            var spy = function () {
                spyRaf = 0;
                var offset = 110;
                var current = headings[0];
                headings.forEach(function (h) {
                    if (h.getBoundingClientRect().top <= offset) current = h;
                });
                tocLinks.forEach(function (a) {
                    a.classList.toggle("active", a.getAttribute("href") === "#" + current.id);
                });
            };
            window.addEventListener("scroll", function () {
                if (!spyRaf) spyRaf = requestAnimationFrame(spy);
            }, { passive: true });
            spy();
        }
    }

    /* ── Back to top ─────────────────────────────────────────────────── */
    var backToTop = document.getElementById("backToTop");
    if (backToTop) {
        var toggleTop = function () {
            backToTop.classList.toggle("show", window.scrollY > 480);
        };
        window.addEventListener("scroll", toggleTop, { passive: true });
        backToTop.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        });
        toggleTop();
    }

    /* ── Collection filtering ────────────────────────────────────────── */
    var filter = document.getElementById("collectionFilter");
    if (filter) {
        var countEl = document.getElementById("collectionCount");
        var emptyEl = document.getElementById("collectionEmpty");
        var cards = [].slice.call(document.querySelectorAll(
            ".blog-card, .event-card, .member-card-compact"
        ));
        var applyFilter = function () {
            var q = filter.value.trim().toLowerCase();
            var visible = 0;
            cards.forEach(function (card) {
                var match = !q || (card.textContent || "").toLowerCase().indexOf(q) !== -1;
                card.hidden = !match;
                if (match) visible++;
            });
            if (countEl) countEl.textContent = visible + " of " + cards.length;
            if (emptyEl) emptyEl.hidden = visible !== 0;
        };
        filter.addEventListener("input", applyFilter);
        applyFilter();
    }

    /* ── Reveal cards on scroll ──────────────────────────────────────── */
    if (!reduceMotion && "IntersectionObserver" in window) {
        var revealTargets = document.querySelectorAll(
            ".blog-card, .event-card, .member-card-compact, .dir-card"
        );
        if (revealTargets.length) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("in");
                        observer.unobserve(entry.target);
                    }
                });
            }, { rootMargin: "0px 0px -40px 0px", threshold: 0.05 });
            revealTargets.forEach(function (el) {
                el.classList.add("reveal");
                observer.observe(el);
            });
        }
    }
})();
