document.addEventListener("DOMContentLoaded", () => {
    loadPDFs();
});

/* =========================
   MAIN LOADER
========================= */
async function loadPDFs() {
    const listElement = document.getElementById("pdf-list");
    const searchInput = document.getElementById("pdf-search");

    if (!listElement) return;

    let files = [];
    let activeIndex = -1;

    try {
        const response = await fetch("list.json");
        if (!response.ok) {
            throw new Error(`list.json responded with ${response.status}`);
        }
        files = await response.json();
    } catch (err) {
        console.error("Failed to load list.json", err);
        listElement.innerHTML =
            "<div class='pdf-error'>Couldn't load this manual list right now. Try refreshing the page.</div>";
        return;
    }

    if (!Array.isArray(files) || files.length === 0) {
        listElement.innerHTML =
            "<div class='pdf-empty'>No manuals added here yet &mdash; check back soon.</div>";
        if (searchInput) searchInput.style.display = "none";
        return;
    }

    /* =========================
       HELPERS
    ========================= */
    function formatTitle(filename) {
        return filename
            .replace(".pdf", "")
            .replace(/[-_]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function getPDFPath(file) {
        return encodeURI(`./${file}`);
    }

    /* =========================
       MODAL ELEMENTS
    ========================= */
    const modal = document.getElementById("pdf-modal");
    const frame = document.getElementById("pdf-frame");
    const closeBtn = document.getElementById("pdf-close");

    function openPDF(pdfPath) {
        // 🔁 Fallback if modal is missing
        if (!modal || !frame) {
            window.open(pdfPath, "_blank", "noopener");
            return;
        }

        frame.src = pdfPath;
        modal.classList.remove("hidden");
        document.body.style.overflow = "hidden";
    }

    function closePDF() {
        if (!modal || !frame) return;

        frame.src = "";
        modal.classList.add("hidden");
        document.body.style.overflow = "";
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", closePDF);
    }

    document.addEventListener("keydown", e => {
        if (e.key === "Escape") closePDF();
    });

    /* =========================
       RESULT COUNT
    ========================= */
    let countEl = document.getElementById("pdf-count");
    if (!countEl && searchInput) {
        countEl = document.createElement("span");
        countEl.id = "pdf-count";
        countEl.className = "pdf-count";
        searchInput.insertAdjacentElement("afterend", countEl);
    }

    /* =========================
       RENDER LIST
    ========================= */
    function render(filter = "") {
        listElement.innerHTML = "";
        activeIndex = -1;

        const filtered = files.filter(file =>
            file.toLowerCase().includes(filter.toLowerCase())
        );

        if (countEl) {
            countEl.textContent = filter
                ? `Showing ${filtered.length} of ${files.length} manuals`
                : `${files.length} manual${files.length !== 1 ? "s" : ""} available`;
        }

        if (filtered.length === 0) {
            listElement.innerHTML =
                "<div class='pdf-empty'>No manuals match your search.</div>";
            return;
        }

        filtered.forEach((file, index) => {
            const item = document.createElement("div");
            item.className = "pdf-item";
            item.tabIndex = 0;
            item.setAttribute("role", "button");

            const title = document.createElement("span");
            title.className = "pdf-title";
            title.textContent = formatTitle(file);

            const tag = document.createElement("span");
            tag.className = "pdf-tag";
            tag.textContent = "PDF";

            item.appendChild(title);
            item.appendChild(tag);

            const pdfPath = getPDFPath(file);

            item.addEventListener("click", () => openPDF(pdfPath));

            item.addEventListener("keydown", e => {
                if (e.key === "Enter") openPDF(pdfPath);
            });

            listElement.appendChild(item);
        });
    }

    render();

    /* =========================
       SEARCH
    ========================= */
    if (searchInput) {
        searchInput.addEventListener("input", e => {
            render(e.target.value);
        });
    }

    /* =========================
       KEYBOARD NAVIGATION
    ========================= */
    document.addEventListener("keydown", e => {
        const items = Array.from(
            document.querySelectorAll(".pdf-item")
        );

        if (!items.length) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            activeIndex = (activeIndex + 1) % items.length;
            items[activeIndex].focus();
        }

        if (e.key === "ArrowUp") {
            e.preventDefault();
            activeIndex =
                (activeIndex - 1 + items.length) % items.length;
            items[activeIndex].focus();
        }
    });
}
