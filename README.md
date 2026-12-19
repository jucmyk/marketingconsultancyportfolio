# Yuliia's Portfolio

An e-portfolio styled as a laptop desktop. Each folder opens its project as a tab in one browser window.

## Put it on GitHub Pages (free)
1. Create a new repository on GitHub, named `marketingconsultancyportfolio`.
2. Upload everything in this folder (keep the `css`, `js` and `assets` folders as they are).
3. In the repository go to **Settings → Pages**, set **Source: Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. After a minute the site is live at `https://jucmyk.github.io/marketingconsultancyportfolio/`.
5. The fake address bar is already set to `jucmyk.github.io/marketingconsultancyportfolio` (`SITE` in `js/main.js`). If you name the repository something other than `marketingconsultancyportfolio`, change `SITE` to match.

## Where the images live
Each project has its own folder in `assets/photos/`: `stlr/`, `meraki/` (with the carousel slides in `meraki/ig/`) and `mixer/`. To swap an image, replace the file and keep the same name. The page shows an empty "Project photo" box for any big photo that is missing.

## Edit the text
All the words are in `index.html`, inside the `<article class="page">` blocks (one per project) and the `read before use` document (the `<section class="docwin">` block).

## Direct links
- `#stlr`, `#meraki`, `#mixer-event` open a project straight away
- `#read-before-use` opens the read before use document
