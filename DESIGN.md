---
name: VOMEDA
description: Bilingual architectural woodwork portfolio for a Vilnius workshop.
colors:
  paper: "#f3efe7"
  paper-2: "#ebe5d9"
  ink: "#1c1915"
  muted: "#655e54"
  line: "#d3cbbd"
  walnut: "#26201a"
  on-dark: "#efe9de"
  on-dark-muted: "#b9afa0"
  brass: "#7a5b32"
  brass-light: "#c2a06b"
  error: "#8a2a1f"
typography:
  display:
    fontFamily: Cormorant Garamond
    fontWeight: 400
  body:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: 400
rounded:
  square: 0px
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.square}"
---

## Overview

The photograph carries the claim. Use an approved view of the completed commission and a caption that helps the visitor see the woodwork. A staircase close-up shows how the treads narrow on the turn. The hallway detail reveals the door within the slatted wall. Attribute only the work the workshop has confirmed.

## Colors

Paper is the page background. Ink carries headings, copy and the primary enquiry action. Walnut distinguishes the production section, with light text and light brass accents. Muted text supports captions and metadata. Fine rules divide facts, archive controls and the end of a project. Use the error colour for form feedback and pair it with a written explanation.

## Typography

Self-host Cormorant Garamond for titles and Manrope for body copy, navigation and form controls. Retain Lithuanian glyph coverage. Hero titles scale from 46 to 104 px, section titles from 44 to 88 px. Keep the masthead date at 12 px. Reserve tracked capitals for section markers and controls. Set project countries and fact labels in ordinary case so they sit below the title in the hierarchy.

## Layout

The outer wrap is capped at 1600 px, with gutters scaling from 22 to 80 px. Align the desktop hero copy with the staircase photograph. At narrow widths, stack the opening and keep the work and contact links accessible. Featured projects precede the country archive, with a direct jump to the filters. Preserve the source proportions and ordering of archive photographs. On detail pages, retain the full photograph alongside any separately labelled detail crop.

## Elevation & Depth

Use background changes and fine borders to distinguish sections. The sticky header uses a translucent paper background. Native dialogs place the language picker, privacy details and enlarged photograph above the page.

## Shapes

Use square-edged controls and rectangular photography. Curves belong to the work itself, such as the stair, cabinet ends and palace doorway.

## Components

- **Masthead.** The tracked wordmark and date share one home link. The language switch exposes the current language. At 1000 px and below, the menu can scroll independently on short screens.
- **Actions.** Use a down arrow for homepage links to lower sections, a right arrow for project navigation and form submission, and a left arrow for returning to the work. Use native links for navigation and buttons for changes of state.
- **Gallery.** Keep country selection, keyboard arrows, Escape and return of focus to the opening thumbnail. A close-up supplements the full view.
- **Enquiry.** Label fields in both languages. Preserve edited text when switching languages and after a failed submission. Keep visible focus, linked validation messages and distinct pending, success and retry states.

## Do's and Don'ts

Keep the same project evidence available in Lithuanian and English. Generate English pages from the Lithuanian sources and translation dictionary. Use existing tokens and native controls when extending the interface. Avoid decorative labels that repeat adjacent headings or captions that imply unverified specifications.
