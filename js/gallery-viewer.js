document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("gallery-grid");
    if (!grid) return;

    const viewer = document.getElementById("photo-viewer");
    const closeBtn = document.getElementById("close-viewer");
    const albumTitleEl = document.getElementById("album-title");
    const photoGrid = document.getElementById("photo-grid");

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxClose = document.getElementById("lightbox-close");
    const lightboxPrev = document.getElementById("lightbox-prev");
    const lightboxNext = document.getElementById("lightbox-next");

    let lastFocusedAlbum = null;
    let currentPhotos = [];
    let currentIndex = 0;

    /* =========================
       LOAD ALBUMS FROM MANIFEST
       ========================= */
    fetch("assets/fellow-pathfinders/gallery.json")
        .then(response => {
            if (!response.ok) throw new Error(`gallery.json responded with ${response.status}`);
            return response.json();
        })
        .then(albums => {
            if (!Array.isArray(albums) || albums.length === 0) {
                grid.innerHTML = "<p class='gallery-empty'>No albums added yet &mdash; check back soon.</p>";
                return;
            }
            renderAlbums(albums);
        })
        .catch(err => {
            console.error("Failed to load gallery.json", err);
            grid.innerHTML = "<p class='gallery-error'>Couldn't load the gallery right now. Try refreshing the page.</p>";
        });

    function renderAlbums(albums) {
        grid.innerHTML = "";

        albums.forEach(album => {
            const photos = album.photos || [];
            const isEmpty = photos.length === 0;

            const card = document.createElement(isEmpty ? "div" : "a");
            card.className = `album fade-in${isEmpty ? " is-empty" : ""}`;
            if (!isEmpty) {
                card.href = "#";
                card.tabIndex = 0;
                const thumb = encodeURI(`assets/fellow-pathfinders/${album.folder}/${photos[0]}`);
                card.style.backgroundImage = `url("${thumb}")`;
            }

            const title = document.createElement("span");
            title.className = "album-title";
            title.textContent = album.name || album.id;

            const count = document.createElement("span");
            count.className = "album-count";
            count.textContent = isEmpty
                ? "Photos coming soon"
                : `${photos.length} photo${photos.length !== 1 ? "s" : ""}`;

            card.appendChild(title);
            card.appendChild(count);

            if (!isEmpty) {
                card.addEventListener("click", e => {
                    e.preventDefault();
                    openAlbum(album, card);
                });
                card.addEventListener("keydown", e => {
                    if (e.key === "Enter") openAlbum(album, card);
                });
            }

            grid.appendChild(card);
        });

        // Trigger fade-in for newly injected cards
        if (window.IntersectionObserver) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15 });
            grid.querySelectorAll(".fade-in").forEach(el => observer.observe(el));
        } else {
            grid.querySelectorAll(".fade-in").forEach(el => el.classList.add("visible"));
        }
    }

    /* =========================
       OPEN ALBUM
       ========================= */
    function openAlbum(album, triggerEl) {
        if (!viewer || !photoGrid) return;

        lastFocusedAlbum = triggerEl;
        currentPhotos = (album.photos || []).map(
            p => encodeURI(`assets/fellow-pathfinders/${album.folder}/${p}`)
        );

        albumTitleEl.textContent = album.name || album.id;
        photoGrid.innerHTML = "";

        currentPhotos.forEach((src, index) => {
            const img = document.createElement("img");
            img.src = src;
            img.alt = `${album.name || album.id} photo ${index + 1}`;
            img.className = "photo";
            img.tabIndex = 0;
            img.addEventListener("click", () => openLightbox(index));
            img.addEventListener("keydown", e => {
                if (e.key === "Enter") openLightbox(index);
            });
            photoGrid.appendChild(img);
        });

        document.body.style.overflow = "hidden";
        viewer.classList.remove("hidden");
        viewer.focus();
        photoGrid.querySelector(".photo")?.focus();
    }

    const closeViewer = () => {
        if (!viewer) return;
        viewer.classList.add("hidden");
        photoGrid.innerHTML = "";
        document.body.style.overflow = "";
        lastFocusedAlbum?.focus();
    };

    if (closeBtn) closeBtn.addEventListener("click", closeViewer);

    if (viewer) {
        viewer.addEventListener("keydown", e => {
            const photos = Array.from(photoGrid.querySelectorAll(".photo"));
            const index = photos.indexOf(document.activeElement);
            const cols = Math.max(1, Math.floor(photoGrid.offsetWidth / 160));

            switch (e.key) {
                case "Escape":
                    closeViewer();
                    break;
                case "ArrowRight":
                    photos[index + 1]?.focus();
                    break;
                case "ArrowLeft":
                    photos[index - 1]?.focus();
                    break;
                case "ArrowDown":
                    photos[index + cols]?.focus();
                    break;
                case "ArrowUp":
                    photos[index - cols]?.focus();
                    break;
            }
        });
    }

    /* =========================
       LIGHTBOX (single photo, next/prev)
       ========================= */
    function openLightbox(index) {
        if (!lightbox || !lightboxImg || currentPhotos.length === 0) return;
        currentIndex = index;
        updateLightboxImage();
        lightbox.classList.remove("hidden");
    }

    function updateLightboxImage() {
        lightboxImg.src = currentPhotos[currentIndex];
        lightboxImg.alt = `Photo ${currentIndex + 1} of ${currentPhotos.length}`;
    }

    function closeLightbox() {
        lightbox.classList.add("hidden");
        lightboxImg.src = "";
    }

    function showPrev() {
        currentIndex = (currentIndex - 1 + currentPhotos.length) % currentPhotos.length;
        updateLightboxImage();
    }

    function showNext() {
        currentIndex = (currentIndex + 1) % currentPhotos.length;
        updateLightboxImage();
    }

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener("click", showPrev);
    if (lightboxNext) lightboxNext.addEventListener("click", showNext);

    if (lightbox) {
        document.addEventListener("keydown", e => {
            if (lightbox.classList.contains("hidden")) return;
            if (e.key === "Escape") closeLightbox();
            if (e.key === "ArrowLeft") showPrev();
            if (e.key === "ArrowRight") showNext();
        });
    }
});
