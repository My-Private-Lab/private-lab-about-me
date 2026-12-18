---
name: "isavin.dev Swiss Studio"
description: "Clean architectural engineering portal design system for Igor Savin, pairing crisp white and cool gray tonal surfaces with deep teal-green accents, Golos Text headings, and Inter body copy."
stitch_project: "projects/1342336662624864108"
stitch_design_system: "assets/canvas_node_node_11313574310301012171"
---

## Overview

**isavin.dev Swiss Studio** is a calm, architectural indie-studio design system. It uses generous whitespace, thin hairline dividers, and a single deep teal-green accent (`#004E4A`) on crisp white (`#FFFFFF`) and cool gray (`#F4F5F7`) surfaces. Bordered wrapper cards are avoided in favor of typographic hierarchy and clean horizontal rules. Monospace typography is reserved strictly for specialized code and utility contexts.

## Copy

Do not use en or em dashes (U+2013 or U+2014) in either language. Prefer short sentences, commas or colons. Use ASCII hyphens for ranges.

## Field help

Use `src/shared/ui/FieldHelp.tsx` beside a label, never inside it. Pass a localized `title`, short paragraphs as children and an optional `note` for an example or caveat. Keep domain text in the tool. Explain what to enter, how to measure it and what to do without a measurement. Validation stays visible outside help.

The 18px question mark has a 44px touch target. Activate with click, tap, Enter or Space. A non-modal desktop dialog sits beside the trigger and tracks it on scroll. Small screens and coarse pointers use a modal bottom sheet with a scrim and safe-area padding. Dismiss via close, Escape or outside activation. Restore keyboard focus without moving the form. Use the themed surface, outline, primary and overlay shadow tokens.

## Wordmark

The header brand link is a pure typographic wordmark: `isavin.dev` (no icon or badge).
- **Type:** `Golos Text`, `18px`, weight `600`, line-height `24px`, tracking `-0.01em`.
- **Color:** `isavin` uses `on-surface` (`#111315` light / `#E0E3E5` dark); `.dev` (including the dot) uses `primary` (`#004E4A` light / `#8ED3CC` dark).
- **Placement:** Left-aligned home link inside the `1160px` container (`72px` desktop / `60px` mobile header, `44px` minimum hit target).

## Colors

The palette pairs a pure white ground (`#FFFFFF`) and soft cool gray panels (`#F4F5F7`) with high-contrast ink (`#111315`), muted slate (`#525866`), and a single deep teal-green accent (`#004E4A`, derived from `#1D6762`) for active navigation and key links. Dark mode uses deep slate-charcoal neutrals (`#101415`) paired with a soft mint-teal accent (`#8ED3CC`).

- **Primary:** Deep teal-green (`#004E4A` in light mode, `#8ED3CC` in dark mode) used sparingly for key interactive links and role highlights.
- **Secondary:** Deep ink (`#111315`) for primary headings and strong editorial contrast.
- **Surfaces:** Crisp white (`#FFFFFF`) paired with borderless cool gray panels (`#F4F5F7`) and `1px` `outline-variant` (`#E4E7EC`) horizontal rules.

```yaml
colors:
  light:
    primary: "#004E4A"
    on-primary: "#FFFFFF"
    primary-container: "#1D6762"
    on-primary-container: "#9EE3DC"
    secondary: "#111315"
    on-secondary: "#FFFFFF"
    secondary-container: "#F4F5F7"
    on-secondary-container: "#111315"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFFFFF"
    on-background: "#111315"
    surface: "#FFFFFF"
    surface-dim: "#F4F5F7"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F5F7"
    surface-container: "#ECEEF0"
    surface-container-high: "#E4E7EC"
    surface-container-highest: "#D8DCDF"
    on-surface: "#111315"
    surface-variant: "#F4F5F7"
    on-surface-variant: "#525866"
    outline: "#6B7280"
    outline-variant: "#E4E7EC"
    inverse-surface: "#111315"
    inverse-on-surface: "#F4F5F7"
    inverse-primary: "#8ED3CC"
    scrim: "rgba(15, 23, 42, 0.4)"
  dark:
    primary: "#8ED3CC"
    on-primary: "#003734"
    primary-container: "#1D6762"
    on-primary-container: "#9EE3DC"
    secondary: "#F4F5F7"
    on-secondary: "#111315"
    secondary-container: "#1D2022"
    on-secondary-container: "#E0E3E5"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#101415"
    on-background: "#E0E3E5"
    surface: "#101415"
    surface-dim: "#101415"
    surface-bright: "#363A3B"
    surface-container-lowest: "#0B0F10"
    surface-container-low: "#191C1E"
    surface-container: "#1D2022"
    surface-container-high: "#272A2C"
    surface-container-highest: "#323537"
    on-surface: "#E0E3E5"
    surface-variant: "#40484B"
    on-surface-variant: "#C0C8CB"
    outline: "#8A9295"
    outline-variant: "#2E3338"
    inverse-surface: "#E0E3E5"
    inverse-on-surface: "#111315"
    inverse-primary: "#1F6964"
    scrim: "rgba(0, 0, 0, 0.62)"
```

## Typography

A clean two-role sans hierarchy with full Cyrillic and Latin support, keeping monospace strictly for specialized utility/code views:
- **Golos Text** (`display`, `headline`, `title`) gives headings confident Russian-native geometric clarity.
- **Inter** (`body`, `label`) delivers crisp, neutral legibility for prose and UI links.
- **JetBrains Mono** (`mono`) is used only inside developer utilities and code blocks, never for general UI labels.

```yaml
typography:
  display-lg:
    fontFamily: "Golos Text"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 48px
    letterSpacing: -0.6px
  display-lg-mobile:
    fontFamily: "Golos Text"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Golos Text"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 40px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Golos Text"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Golos Text"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Golos Text"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop uses a **Fixed-Max-Width 12-column Grid** (`max-w-[1160px]`) with generous horizontal page margins (`32px`) and `24px` column gutters. Mobile (`390px`) collapses to a **Single-Column Fluid Grid** with `20px` page margins and `16px` gutters. Spacing follows a strict `4px` base unit.

Shared page geometry uses `Container` (`.portal-container`) and `PageLayout` (`main.portal`) with shared vertical top spacing (`56px` desktop, `24px` mobile) and `scrollbar-gutter: stable` on `html` so container edges and `h1` position stay aligned across routes. Inner pages start with `PageHeading` (inline back link plus title, with optional tags below the `h1`) followed by `PageDescription`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 40px
  section-lg: 64px
  page-margin-mobile: 20px
  page-margin-desktop: 32px
```

## Elevation & Depth

Hierarchy relies on **Low-Contrast Hairline Outlines** (`1px solid outline-variant`) and subtle **Tonal Layering** (`surface` → `surface-container-lowest` for featured cards) rather than heavy drop shadows. Interactive cards gain a crisp `primary` border tint on hover. Floating navigation overlays (such as the mobile menu sheet) use a restrained overlay shadow (`--shadow-overlay`) over a semantic scrim (`--color-scrim`).

## Shapes

**Editorial Rule** shape language: full-width structural section dividers remain crisp (`0px`), while interactive controls, badges, and project cards use restrained `4px` to `8px` corners. Portrait frames use `8px` with a subtle `1px` border.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 8px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Motion is restrained, immediate, and strictly functional. Above-the-fold hero content renders immediately without entrance animations. Only interactive state changes (hover borders, button fills, theme/language toggles) transition smoothly, respecting `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, calm, and human. Explain technical roles clearly enough for a non-engineer without losing credibility with engineering peers. Never mix the fintech Tech Lead role with the CourtCount CTO role-present them as distinct pillars connected by software engineering.
- **Capitalisation:** Sentence case for headings, navigation items, and buttons in both Russian and English.
- **Contacts:** Always pair icons with explicit text labels (Email, Telegram, LinkedIn, GitHub) so no visitor has to guess what an icon means.
- **Navigation:** Keep top-level navigation strictly to active sections (`Главная`, `Проекты`, `Утилиты`, `Контакты`); never display empty or unreleased sections like `Лаборатория`.
