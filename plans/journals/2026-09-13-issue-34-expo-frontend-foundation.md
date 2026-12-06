---
title: Issue 34 Expo frontend foundation
date: 2026-09-13
summary: Scaffolded and verified the Expo SDK 57 frontend foundation with a typed health check and responsive test harness.
---

# Issue 34 Expo frontend foundation

## What happened

Implemented GitHub issue #34 as the first executable frontend surface under `apps/mobile`. The Expo SDK 57 scaffold was reduced to one Router index route, then wired with strict TypeScript, React Native Paper, TanStack Query, React Hook Form, Zod, and a typed fetch boundary for `GET /actuator/health`.

The health screen exposes missing-configuration, loading, sanitized error with retry, and healthy states without runtime fake data. Root onboarding now covers both the concurrently delivered backend foundation and frontend setup.

## Decisions

- Kept Expo's generated `src/app` convention and moved provider code outside it after the web export exposed an unintended route.
- Defined `EXPO_PUBLIC_API_BASE_URL` as public client configuration and accepted a minimum `{"status":"UP"}` response while tolerating additional Actuator fields.
- Reserved brand design, broad OpenAPI client generation, authentication, domain UI, and backend/Flyway behavior for their owning tasks.
- Preserved Expo SDK 57 dependency alignment instead of applying npm audit suggestions that would downgrade Expo and Expo Router incompatibly.

## Verification

A clean `npm ci` succeeded. Independent testing passed 4 suites and 17 tests, strict typecheck, lint, Expo dependency checking, and static web export. Exported routes are limited to `/`, `/_sitemap`, and `/+not-found`. Live browser checks verified 375px → 16px padding and 1024px → 24px padding with a 720px content cap. Independent review scored 9/10 with no critical findings.

## Follow-up

The working tree is ready for a user-approved commit. Expo-aligned dependencies currently report 14 moderate advisories and no high or critical advisories; forced npm fixes are incompatible and should wait for an Expo-supported upgrade path.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
