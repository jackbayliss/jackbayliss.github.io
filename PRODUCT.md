# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primarily PHP and Laravel developers who land on a blog post, from search, X, Laravel News or a link someone shared, and want a clear, practical answer or a story worth reading. Secondarily, people checking Jack out (recruiters, clients, employers, conference organisers) who move on to the About, Portfolio and CV pages.

## Product Purpose

The personal site of Jack Bayliss, a PHP and Laravel developer from Rowley Regis in the Black Country and a regular contributor to the Laravel framework. It is a home for his writing, his work history and a bit of who he is outside code.

Success means posts get read: people finish them, share them and come back for the next one.

## Positioning

Written first-hand by someone who ships fixes and features into the Laravel framework and works on large production systems, so posts come from real releases, PRs and migrations rather than tutorials rewritten from docs. It is a person's site with a sense of place, not a template or a product page.

## Operating Context

- Built with Hugo on the PaperMod theme, heavily overridden in `layouts/` and `assets/css/extended/`; hosted on GitHub Pages at jackbayliss.com.
- Pages: Home, Blog (list and posts), About, Portfolio, CV, 404.
- Plain Markdown copies of every page are generated for LLMs and agents (`/llms.txt`, `/llms-full.txt`, `index.md` beside each page), so content changes must keep those outputs working.
- Readers arrive on both desktop and phones; posts include code blocks with copy buttons.

## Capabilities and Constraints

- Posts are Markdown in `content/blog/`, tagged, with "Keep reading" related posts by shared tags.
- Portfolio and CV content live in page front matter; the career timeline lives in `data/timeline.yaml`.
- Dark theme by default; the CV must not be forced into dark mode.
- The CV page is deliberately a short CV: a quick look at experience, not the full document. The email link at the end is how people ask for more, so don't flag it as thin, add detail to "complete" it, or add a download.
- Refine the existing design rather than replacing it, even when a request says "redesign": start from the current layout, fonts and colours and change a few things quietly.

## Brand Commitments

- Voice: plain, friendly, British and modest. No brag badges, stat counters or PR-count sections; open source contributions are mentioned, not boasted about.
- Frame Jack as a PHP and open source developer in general, not only Laravel.
- The blog stays front and centre on the home page.
- No photos of Jack on the home page; they are fine on About.
- Black Country engraved scenes: subtle, plain grey, faded until hover or tap, never competing with content. Movement is welcome, coloured lights are not. One distinct idea per page; don't reuse artwork across pages or add scenery for its own sake.
- Avoid the stock AI-site look: no arrow icons on links, small monospace labels, status dots, 01/02 numbering, live counts, or the cream, clay-orange and serif palette.
- The footer's typing code is kept on purpose, quietened in Dec 2026: no editor tabs or status dot, Geist for its words, monospace only for the code itself.
- The Portfolio train is an extra, not navigation: clicking a wagon jumps to its project, but it's out of the tab order and hidden from screen readers. The project list is the real way in.
- Open source is mentioned plainly ("a regular contributor to the Laravel framework"), never as a ranking in a headline.
- Body font is Geist.

## Evidence on Hand

- Blog posts in `content/blog/` (Laravel releases, contributing to Laravel, queues, Dusk, Laravel Cloud, conferences).
- Portfolio projects with live and archived (Wayback Machine) links in `content/portfolio.md`; client names for current work are confidential.
- CV history in `content/cv.md`.
- Photos and car images in `assets/images/` and `static/images/` (including conference photos).
- No testimonials, client logos or traffic figures exist; don't invent any.

## Product Principles

1. Reading comes first: every page should help someone get into, through and on to the next post.
2. It should feel like Jack's own site, not a theme, a product or an AI template.
3. Quiet craft over spectacle: personality shows in small, polished touches.
4. Modest and honest: real work and real stories, no inflated claims.
