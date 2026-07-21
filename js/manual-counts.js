document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll(".manual-card[data-manifest]");

    cards.forEach(card => {
        const countEl = card.querySelector(".manual-count");
        const manifestUrl = card.getAttribute("data-manifest");
        if (!countEl || !manifestUrl) return;

        fetch(manifestUrl)
            .then(res => (res.ok ? res.json() : []))
            .then(files => {
                const count = Array.isArray(files) ? files.length : 0;
                countEl.textContent = count > 0
                    ? `${count} file${count !== 1 ? "s" : ""}`
                    : "Coming soon";
                countEl.classList.toggle("is-empty", count === 0);
            })
            .catch(() => {
                countEl.textContent = "";
            });
    });
});
