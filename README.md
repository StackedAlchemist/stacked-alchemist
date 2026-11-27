# ⚗ Stacked Alchemist

**Human vision. Artificial intelligence. Real engineering.**

The website of Stacked Alchemist LLC, the founder-led software studio of Billy Williams:
[stackedalchemist.dev](https://stackedalchemist.dev).

*Never finished. Always evolving.* The site grows as the studio does. Significant changes are explained in the
[Evolution Log](https://stackedalchemist.dev/grimoire/evolution/).

## How it's built

- **Static HTML and CSS,** served by GitHub Pages.
- **No frameworks and no tracking.** The only script on content pages is the optional notice dismissal.
- **Self-hosted fonts and AVIF/WebP images** with real dimensions, built for fast pages on ordinary phones.
- **Page sources** live in `_source/` and are built into folder routes by `_source/build.mjs`. Jekyll never
  publishes `_source/` or `_archive/`.
- **Retired pages** are kept as redirect stubs, so old links keep working. The previous versions are in
  `_archive/pre-2.0/` and in git history (tag `pre-2.0`).
- **The Creative Lab** (`/creative-lab/`) is a separate 3D experience with its own build.

## Building

```
python _source/tools/prepare-sources.py   # page sources from the approved design, plus release passes
node _source/build.mjs                    # builds pages, stubs, sitemap and robots.txt
```

Production releases are made only with the owner's explicit authorization.
