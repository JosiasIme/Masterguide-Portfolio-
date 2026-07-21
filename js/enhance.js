document.addEventListener("DOMContentLoaded", () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* =========================
       BACK TO TOP
       ========================= */
    const backToTop = document.createElement("button");
    backToTop.id = "back-to-top";
    backToTop.setAttribute("aria-label", "Back to top");
    backToTop.innerHTML = "&uarr;";
    document.body.appendChild(backToTop);

    backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });

    window.addEventListener(
        "scroll",
        () => {
            backToTop.classList.toggle("visible", window.scrollY > 500);
        },
        { passive: true }
    );

    /* =========================
       READING PROGRESS BAR
       (only on pages with #article-content)
       ========================= */
    if (document.getElementById("article-content")) {
        const bar = document.createElement("div");
        bar.id = "reading-progress";
        document.body.appendChild(bar);

        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
        };

        updateProgress();
        window.addEventListener("scroll", updateProgress, { passive: true });
        window.addEventListener("resize", updateProgress);
    }

    /* =========================
       SCROLL-REVEAL for cards/sections
       Adds .fade-in to common content blocks that don't
       already manage their own reveal (gallery has its own).
       ========================= */
    const revealSelectors = [
        ".journey-card",
        ".certificate-card",
        ".manual-card",
        "#article-preview .section-content > *",
        ".pdf-item",
    ];

    const revealTargets = document.querySelectorAll(revealSelectors.join(","));

    if (revealTargets.length && "IntersectionObserver" in window) {
        revealTargets.forEach((el, i) => {
            el.classList.add("fade-in");
            el.style.transitionDelay = reduceMotion ? "0ms" : `${Math.min(i, 8) * 45}ms`;
        });

        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        revealTargets.forEach(el => observer.observe(el));
    } else {
        revealTargets.forEach(el => el.classList.add("fade-in", "visible"));
    }
});
