---
title: Phases 3 to 7 plus font bundling on one worktree
date: 2026-09-27
summary: "Shipped the shell, forms, data, feedback and overlay slices with the fonts bundled; verifying the built app rather than only the unit tests found four defects the suite could not see"
---

# Phases 3 to 7 plus font bundling on one worktree

## What happened

Ran the font bundling task (#124) and phases 3 through 7 of the #37 plan on the phase 2 worktree,
committing each separately. The suite grew from 120 tests to 399, with typecheck, lint and the web
compile clean at every commit.

## What the tests could not see

Four real defects came from opening the built app rather than from the suite, which is the part
worth remembering.

Every icon rendered as an empty box, because Paper resolves icons through a vector icon package
this project never installed. The unit tests passed throughout: they assert accessible names, and
a missing glyph has no name to miss.

The active navigation destination exposed no selected state on web. react-native-web reads
`aria-selected` and ignores `accessibilityState` for that element, so a screen reader on web could
not tell which destination was active, while the native-preset Jest run was perfectly happy.
jest-expo strips `aria-selected` before it reaches the tree, so a source-level guard now keeps the
declaration from being removed.

The page heading still rendered in Roboto after the fonts were bundled, because the theme only
overrode the eight approved typescale variants and the home screen used a ninth.

Importing the font packages by their index pulled every weight and italic into the bundle: 10.5MB
of fonts for the four files actually used, 83% of the exported app. Reaching each .ttf directly
brought the export from 12.7MB to 3.2MB.

## Notes on this test environment

Three limitations cost real time and are worth writing down. Pressing a button that the first
press disabled leaves the renderer unusable for every test after it in the file, which is why the
duplicate-submit guard moved into its own `single-flight` module and is tested there. Several
interactions in one test leak pending React work past cleanup and empty the next test's screen,
which is why the snackbar queue is exercised through its hook. And Paper's `Portal` content never
appears in the tree, which is why the select expands in place and the create sheet renders inline.

None of these are product bugs, but each one first looked like one.

## Decisions

Wrote a compile-level probe before trusting the planned `theme.d.ts`, and it proved the
augmentation would have been dead code: `MD3Colors` is a type alias in Paper 5.15, so
`declare module { interface MD3Colors }` compiles cleanly while merging with nothing. An
augmentation that compiles is not an augmentation that merged.

Wrote source scans for each kit rather than relying on review: no feature-layer import, no raw
colour outside the token module, no locally defined button, no goal vocabulary, no zero fallback,
no retained deleted state. Verified the raw-hex scan could actually fail by planting a violation.
The `useTheme` scan found a real hit on its first run.

## Next steps

Phase 8 wires the create action and filter sheet onto the real bottom sheet and builds the
conformance catalog; phase 9 is the acceptance gate. One contract question is open: section 11.1
says a newer snackbar replaces the current one, while phase 8's spec says queue. The
implementation queues, which satisfies the ratified "one visible at a time" and is the safer of
the two, but the wording needs the Product Owner's decision.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
