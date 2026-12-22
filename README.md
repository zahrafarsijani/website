# Zahra Farsijani: personal website

A static site: HTML, CSS and a little vanilla JavaScript. No build step, no dependencies.

## Files

- `index.html`: all content.
- `assets/css/styles.css`: design tokens at the top, then layout.
- `assets/js/main.js`: theme toggle and the sample review in the hero.
- `assets/favicon.svg`: the ZF monogram.

## Editing

The profile text is complete. The page's address (`https://zahrafarsijani.github.io/website/`) is set in the `<head>` of `index.html`: the canonical link, `og:url` and the `url` in the JSON-LD block. Change all three if the site moves to another domain.

- **Hero:** the `.role`, `.intro` and `.sub` paragraphs.
- **Review figure:** the clauses live in `.review__clauses`. Each `li.clause` has a `data-verdict` of `match`, `deviation` or `risk`. If you change the clauses, update the `.review__summary` sentence by hand.
- **About:** four paragraphs in `.prose`.
- **Experience, Selected work and Recognition:** copy a whole `<li class="entry">` block. It holds a date, an `h3.entry__title` (or `p.entry__text` in Recognition), an optional `entry__meta` line and optional `<p>` descriptions. Add `entry--current` to highlight the date of the current role. Education uses the same block with an `h4` title.
- **Research:** the `<article class="pub">` block.
- **Colours:** change the tokens in the `:root` blocks at the top of `styles.css`. `--ok`, `--warn` and `--risk` are used only by the review figure.

## Adding a headshot

Save a square photo as `assets/img/portrait.jpg` (at least 240 by 240 pixels). Then add this as the first child of `.about` in the About section:

```html
<img class="portrait" src="assets/img/portrait.jpg" alt="Portrait of Zahra Farsijani" width="120" height="120">
```

The CSS is already in place: the photo sits beside the text from 640px wide and above it on narrow screens. With no photo, the text takes the full width.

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
