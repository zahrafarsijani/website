# Zahra Farsijani: personal website

A static site: HTML, CSS and a little vanilla JavaScript. No build step, no dependencies.

## Files

- `index.html`: all content.
- `assets/css/styles.css`: design tokens at the top, then layout.
- `assets/js/main.js`: theme toggle, mobile menu and the hero graph.
- `assets/favicon.svg`: the ZF monogram.

## Editing

The profile text is complete. The page's address (`https://zahrafarsijani.github.io/website/`) is set in the `<head>` of `index.html`: the canonical link, `og:url` and the `url` in the JSON-LD block. Change all three if the site moves to another domain.

- **Hero:** the `.role`, `.lead` and `.sub` paragraphs.
- **About:** two paragraphs in `.prose`, four items in the `.focus` list (term in `h3.focus__term`, one line below), and the rows in `.glance`.
- **Experience:** copy a whole `<li class="entry">` block. It holds a date, an `h3.entry__title`, an `entry__meta` line (organisation and place) and an optional `<p>` description or `<ul>` of bullets. Add `entry--current` to highlight the date of the current role. Education uses the same block with an `h4` title.
- **Selected work:** copy an `<article class="card">` block.
- **Research:** the `<article class="pub">` block.
- **Recognition:** copy an `<li class="entry">`. The right side is `.entry__main` with a `p.entry__text` title and a `p.entry__meta` issuer line.
- **Colours:** change the tokens in the `:root` blocks at the top of `styles.css`.

## Adding a headshot

Save the photo as `assets/img/portrait.jpg` (square, at least 192 by 192 pixels). In the About section, replace the `<div class="monogram">` tile with:

```html
<img class="monogram" src="assets/img/portrait.jpg" alt="Portrait of Zahra Farsijani" width="96" height="96">
```

Add `object-fit: cover;` to the `.monogram` rule if the photo is not square.

## Preview locally

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Publish on GitHub Pages

The site is published from the public `zahrafarsijani/website` repository on GitHub (branch `main`, root folder) and is live at https://zahrafarsijani.github.io/website/.

To update it:

1. Edit the files locally and check them with the local preview.
2. In the repository on GitHub, choose Add file, then Upload files, and upload the changed files into the same folders they live in here. Commit to `main`.
3. The live site updates after a minute or two.

Optional: add an `og:image` (a 1200 by 630 share image) in the `<head>` of `index.html`, so links to the site show a picture when shared.
