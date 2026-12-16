---
name: Jack Bayliss
description: A PHP developer's blog and site, drawn like a Black Country sketchbook.
colors:
  soot: "#131313"
  soot-raised: "#1b1b1b"
  seam: "#2b2b2b"
  chalk: "#ececec"
  ash: "#999999"
  forge-coral: "#ff6a5c"
  paper: "#fafafa"
  paper-raised: "#efefef"
  paper-rule: "#dedede"
  ink: "#161616"
  pencil: "#5e5e5e"
  forge-coral-deep: "#b3261e"
typography:
  display:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "72px"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "56px"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  intro:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "44px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.035em"
  lead:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.55
  title:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.33
  code:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.84em"
    fontWeight: 400
rounded:
  sm: "6px"
  md: "16px"
  pill: "999px"
spacing:
  row: "18px"
  gap: "24px"
  nav: "36px"
  section: "56px"
  main-width: "1088px"
components:
  chip:
    textColor: "{colors.ash}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  chip-active:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.soot}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  project-card:
    textColor: "{colors.chalk}"
    rounded: "{rounded.md}"
    padding: "24px"
  post-row:
    textColor: "{colors.chalk}"
    typography: "{typography.title}"
    padding: "18px 0"
  code-block:
    backgroundColor: "{colors.soot-raised}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.md}"
  copy-button:
    backgroundColor: "{colors.soot-raised}"
    textColor: "{colors.ash}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  skip-link:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.soot}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
---

# Design System: Jack Bayliss

## Overview
**Creative North Star: "The Black Country Sketchbook"**

The site reads like a working notebook kept by someone from Rowley Regis: plain, careful writing in one clean typeface, with grey pencil-and-etching drawings of home in the margins. A chimney skyline, a canal bridge, a Majesta overtaking a horse and cart, a coal train, a pit with its headgear. The drawings say where Jack's from without a word of copy. They never take the headline, and they never stand between a reader and a post.

Everything else stays out of the way. Dark by default, near-monochrome, one warm red used sparingly, generous space, and type set large enough to read without leaning in. The personality is in the voice of the writing and the drawings, not in decoration. Where the site moves, it moves like a sketch coming to life: letters lifting, wheels turning, a caret typing out a file once and then resting.

**Key Characteristics:**
- Dark first (light theme fully supported), near-monochrome, one accent.
- Geist for everything readable; Geist Mono only for real code.
- Engraved grey scenes, one per page, at half strength until hovered.
- Flat surfaces separated by 1px lines and slightly lighter fills.
- Labels sit to the left of their content; full-width content puts its label on top.

## Colors
Soot and chalk, with a single spark of forge coral.

### Primary
- **Forge Coral** (#ff6a5c dark, #b3261e light as **Forge Coral Deep**): link underlines (2px, offset 5px), focus rings (2px outline, offset 3px), the project-card hover border and the text-selection tint. Nothing is ever filled with it.

### Neutral
- **Soot** (#131313): the dark page.
- **Soot Raised** (#1b1b1b): code blocks and inline code in both themes, raised surfaces in dark.
- **Seam** (#2b2b2b): hairline borders and dividers in dark.
- **Chalk** (#ececec): primary text in dark, and the active-chip fill.
- **Ash** (#999999): secondary text, labels, dates and stacks in dark.
- **Paper** (#fafafa), **Paper Raised** (#efefef), **Paper Rule** (#dedede), **Ink** (#161616), **Pencil** (#5e5e5e): the same five roles in the light theme.

### Named Rules
**The One Spark Rule.** Forge Coral marks interaction (links, focus, hover) and nothing else. No coral fills, coral headings, coral icons or coral badges.

**The Constant Code Rule.** Code blocks are Soot Raised in both themes, so anything sitting on them (copy button, syntax colours) uses fixed dark-surface values, never the theme's secondary tokens.

## Typography
**Body and Display Font:** Geist (variable, 100 to 900), falling back to system-ui. One family carries the whole site; hierarchy comes from size, weight 500 and tight negative tracking on big type.
**Code Font:** Geist Mono, for code blocks, inline code and the footer's typing file. Never for labels, nav or UI text.

### Hierarchy
- **Display** (500, 72px, 1.05, -0.04em): the home "Hi, I'm Jack." only.
- **Headline** (500, 56px, 1.1, -0.035em): post titles.
- **Intro** (500, 44px, 1.2, -0.035em): page intros, written two-tone: a bold opening clause in Chalk, the rest in Ash via `.muted`.
- **Lead** (400, 22px, 1.55, max 680px): section text on About, CV and Portfolio.
- **Title** (500, 20px, 1.3, -0.01em): post-row and project titles.
- **Body** (400, 19px, 1.75, about 680px measure): post content.
- **Label** (400, 15px, 20px line, tabular figures): section names, dates, meta. Ash, sentence case, never uppercase, never monospace.

### Named Rules
**The Two-Tone Intro Rule.** Every page intro is one sentence in two tones: what it is, in Chalk, then the aside, muted. No slashes, always a full stop.

**The Plain Label Rule.** Labels are quiet words in Ash. No small-caps eyebrows, no monospace tags, no numbering.

## Layout
A single 1088px column (`--main-width`) with 24px side gaps. Sections are separated by a 1px top border with 56px of padding. Inside a section, a 3fr / 9fr grid puts the label on the left (sticky at 32px) and the content on the right; the CV's experience (with the pit beside it) and the About page's cars put the label on top because their content needs the full width. Posts use a 3fr / 8fr / 1fr grid: aside left, article centre, breathing room right. The article comes first in the page source; the grid moves the aside back to the left.

Breakpoints are 900px (grids collapse to one column, the post aside becomes a row with no contents list, since posts are short enough to scroll) and 640px (tighter footer, topic chips become a sideways-scrolling row, CV pit shaft hidden). On touch screens everything you can tap is at least 44px: chips and the header buttons really are, while quiet text links (logo, hero, footer, "All posts", copy) keep their look and get an unseen 44px tap area instead.

## Elevation & Depth
Flat today. Depth comes from 1px borders (Seam or Paper Rule) and from Soot Raised surfaces, not from shadows. The only `box-shadow` in use is a 6px ring in the page colour around the cat photo on About, which cuts it out from the photo it overlaps. This isn't a ban: a future idea could add a shadow, but it should have a reason the borders can't give.

## Shapes
Gently rounded (16px) for cards, code blocks and photos; small (6px) for inline code; full pills (999px) for chips, the copy button and the skip link. Pills are only for things you can press. Static lists like a project's stack are plain comma-separated text, never pills. The engraved scenes are rectangular strips with soft masked edges, never framed.

## Components

**Chips.** Quiet filter pills. 1px Seam border, Ash text, 13px, 8px by 14px padding. Hover lifts the border to Ash and the text to Chalk; the active chip fills Chalk with Soot text. A one-off topic chip shows a × and disappears when cleared.

**Post rows.** The site's main list. A Title on the left with an optional Ash excerpt, a Label date on the right, 18px vertical padding and a 1px bottom rule. Hover turns the title Ash. Static rows (confidential projects, CV jobs) don't change on hover.

**Project cards.** A 16px-rounded box with a 1px border and 24px padding: name, description, then a bottom row with the stack on the left and the domain on the right, both 14px Ash. Hover turns the border Forge Coral.

**Links in prose.** Chalk text with a 2px Forge Coral underline at 5px offset. Plain nav and footer links are Ash, Chalk on hover, underline 1px.

**Code blocks.** Soot Raised, 16px corners, 1px border, Geist Mono. A pill copy button in the top right: Ash text on Soot Raised with a Seam border, Chalk on hover and focus.

**Navigation.** The logo in 20px weight 600, then 18px weight 500 Ash links with the current page in Chalk, a quiet local clock and the theme toggle. On phones a menu button opens the links, plus Email.

**Signature: the scenes.** Hand-drawn engraving strips rendered from WebP masks in `color-mix` of Chalk into Soot, one per page, at 0.5 to 0.6 opacity until hovered. They animate only while on screen and settle to a still picture under reduced motion. Extras like the train's wagons and the Majesta are mouse-only toys: out of the tab order and hidden from screen readers.

**Signature: the footer file.** `class Jack extends Model` in Geist Mono, typed out once when the footer comes into view; the caret stops blinking soon after.

## Do's and Don'ts

### Do:
- **Do** keep Forge Coral to underlines, focus rings and card-hover borders.
- **Do** write page intros two-tone, bold clause then muted aside, ending in a full stop.
- **Do** put section labels on the left at 3fr / 9fr, and on top only for full-width content.
- **Do** keep one engraved scene per page at 0.5 to 0.6 opacity, still under reduced motion.
- **Do** use pills only for things you can press, and plain text for everything else.
- **Do** give code-block UI fixed dark-surface colours (Ash #999 text, Seam #2b2b2b border) in both themes.
- **Do** keep keyboard focus visible with the 2px Forge Coral outline.

### Don't:
- **Don't** use monospace for labels, nav or meta; Geist Mono is for code only.
- **Don't** add eyebrow labels, status dots, 01/02 numbering, arrow icons or live counts.
- **Don't** fill buttons, headings or badges with Forge Coral.
- **Don't** let a scene take text width away from content on phones; hide or shrink the scene instead.
- **Don't** make a toy (wagon, car, balloon) a tab stop or the only way to reach something.
- **Don't** loop an animation forever; it should finish and rest.
