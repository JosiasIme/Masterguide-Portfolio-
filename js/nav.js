document.addEventListener("DOMContentLoaded", () => {
    const nav = document.querySelector(".top-nav");
    const toggle = document.querySelector(".nav-toggle");
    const links = document.querySelector(".nav-links");

    /* Hamburger toggle */
    if (toggle && links) {
        toggle.addEventListener("click", () => {
            const isOpen = links.classList.toggle("open");
            toggle.setAttribute("aria-expanded", String(isOpen));
        });

        links.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                links.classList.remove("open");
                toggle.setAttribute("aria-expanded", "false");
            });
        });

        document.addEventListener("keydown", e => {
            if (e.key === "Escape") {
                links.classList.remove("open");
                toggle.setAttribute("aria-expanded", "false");
            }
        });
    }

    /* Scroll shadow on nav */
    if (nav) {
        const onScroll = () => {
            nav.classList.toggle("is-scrolled", window.scrollY > 8);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
    }

    /* Active link highlighting based on current file name */
    if (links) {
        const currentFile = location.pathname.split("/").pop() || "index.html";
        links.querySelectorAll("a").forEach(link => {
            const href = link.getAttribute("href");
            if (href.includes("#")) return; // skip in-page anchors like "#journey"
            const linkFile = href.split("/").pop() || "index.html";
            if (linkFile === currentFile) {
                link.classList.add("is-active");
            }
        });
    }
});
