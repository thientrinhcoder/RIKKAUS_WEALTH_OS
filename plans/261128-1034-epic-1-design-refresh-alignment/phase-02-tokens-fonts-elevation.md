# Phase 2 — Tokens, fonts, elevation

## Steps

- [x] `apps/mobile/src/ui/tokens.ts:11-27`: apply the phase 1 palette. Add `rule` and
      `goldLight`. Set radii (`tokens.ts:79-82`) to card 2, input 2, dialog 4 and sheet 4, and the
      max content width (`tokens.ts:75`) to 720.
- [x] `ui/elevation.ts:24-29`: two-layer raised shadow, modal shadow and navy scrim. Keep the
      native `elevation` fallback.
- [x] `ui/fonts.ts`, `ui/typography.ts`, `app/_layout.tsx:11-29`: replace IBM Plex Sans with Inter
      (400/500/600) and Noto Serif Display with Source Serif 4 (300/400/500) through
      `@expo-google-fonts/inter` and `@expo-google-fonts/source-serif-4`. Remove the unused font
      packages from `package.json`. Display uses the serif at 300. Add `buttonLabel` and
      `statusLabel` roles. Keep tabular figures on money roles.
- [x] `ui/theme.ts`: remap the MD3 roles. Make sure Paper's button and outlined-input
      `roundness` follow the new radii.
- [ ] Render a Vietnamese glyph sample (`Tổng tài sản ròng · Đăng xuất · Ước tính`) in every
      weight on web and on an iOS simulator. Web and the font cmap are verified; the iOS simulator
      is not (see `evidence/verification-report.md`).
- [x] Run `__tests__/ui/contrast.test.ts`. Record each pair's ratio. If `controlBorder` or any pair
      fails, stop and report the ratio. Do not change the threshold.

## Validation

Typecheck, lint and the contrast test pass. Screenshot the catalog home at 360 and 1440 px.
