# Master Guide Portfolio

Personal Pathfinder / Master Guide portfolio site for Moghela Josias Aimé.
Pure static HTML/CSS/JS — no build step, no server required. Works on
GitHub Pages, Netlify, Vercel, or any static host.

## Structure

```
index.html                     Home page
article/article.html           Full personal story
manuals.html                   Manuals & Resources hub (10 categories)
assets/manuals/<category>/     One folder per manual category
    index.html                 Page for that category
    list.json                  Manifest of PDF filenames in that folder
fellow-pathfinders.html        Photo gallery of fellow Pathfinders/Master Guides
assets/fellow-pathfinders/
    gallery.json               Manifest of albums + photo filenames
    <person>/                  One folder per person, containing their photos
certificates.html              Certificates hub
leadership.html                Leadership & training certificates
skills.html, trainee.html      Placeholder pages (under construction)
404.html                       Custom not-found page
css/style.css                  All styling (single stylesheet)
js/
    nav.js                     Mobile hamburger menu
    pdf-list.js                Manuals page: loads list.json, search, PDF modal
    gallery-viewer.js          Gallery page: loads gallery.json, album viewer, lightbox
    scroll-animate.js          Fade-in-on-scroll effect
scripts/generate_manifests.py  Regenerates list.json / gallery.json from what's on disk
```

## How to add a new manual PDF

1. Drop the PDF file into the right folder, e.g.
   `assets/manuals/adventurer-honors/Some-Honor.pdf`
2. Either:
   - Run `python3 scripts/generate_manifests.py` from the site root to
     regenerate every `list.json` automatically, **or**
   - Manually open that folder's `list.json` and add the filename to the
     array (must match the file's name exactly, including capitalization).
3. Commit and redeploy.

No PDFs in a category yet? That's fine — the page will show
"No manuals added here yet" instead of breaking.

## How to add new Fellow Pathfinders photos

1. Create a folder for the person under `assets/fellow-pathfinders/`
   (folder name becomes the album's URL-safe id), e.g.
   `assets/fellow-pathfinders/ariel/`
2. Add their photos into that folder.
3. Either run `python3 scripts/generate_manifests.py`, or manually edit
   `assets/fellow-pathfinders/gallery.json` and add an entry:
   ```json
   {
     "id": "ariel",
     "name": "Ariel",
     "folder": "ariel",
     "photos": ["photo1.jpg", "photo2.jpg"]
   }
   ```
4. Commit and redeploy.

Albums with no photos yet automatically show as "Photos coming soon" and
aren't clickable, instead of linking to broken images.

## Adding a brand-new manual category

1. Create `assets/manuals/<new-category>/` with an `index.html` (copy an
   existing category's `index.html` as a starting point and update the
   `<title>`, heading, and description text — the relative paths already
   assume this 3-levels-deep folder structure).
2. Add a link to it from `manuals.html`.
3. Run the manifest script (or add an empty `list.json` with `[]`).

## Notes

- The site relies on manifest files (`list.json`, `gallery.json`) rather
  than live directory listing, because most static hosts (GitHub Pages,
  Netlify, Vercel) don't serve directory indexes. Always keep manifests in
  sync with what's actually in the folders — run the generator script
  before deploying if you're not sure.
- Google Fonts (Poppins, Inter) load from `fonts.googleapis.com` — make
  sure your hosting doesn't block that domain.
