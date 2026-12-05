---
title: "Issue #42 identity, session and ownership boundary"
date: 2026-09-27
summary: Shipped Google OIDC sign-in, rotating hashed refresh tokens and reusable ownership enforcement; the integration layer caught replay revocation being silently rolled back, and two documents were reconciled to a superseding PO decision
---

# Issue #42 identity, session and ownership boundary

## What happened

Scouting turned up two things before any code was written. Local `main` was ten commits behind
`origin/main`, so the #39 API foundation this task builds on was absent from the working tree; a
fast-forward brought it in. And the issue body asked for password hashing while the closed,
PO-accepted Design sibling #40 had narrowed identity to Google OIDC only — its own artifact says the
new decision replaces the password direction, and its phase-01 file deliberately routed the
reconciliation here rather than editing the durable documents itself.

That was a product decision, not mine, so I put the options in visible text and asked. The user chose
Google OIDC only and confirmed the full session and ownership scope. Five phases followed, TDD
throughout: session primitives, the Google boundary, the security chain, ownership enforcement, then
the contract and document reconciliation. Baseline was 46 tests; it now stands at 131, with the
OpenAPI drift gate passing without its escape hatch.

## Decisions

**Narrowed both repositories to `Repository` rather than `JpaRepository`.** Writing an in-memory fake
for `RefreshTokenRepository` needed thirty stub methods, which was the interface telling me it was too
wide. Declaring only the four operations the slice uses cut the fake to forty-five lines and, more to
the point, removed `deleteAll` and friends from a table whose entire security value depends on rows
being revoked rather than removed — a revoked row is what distinguishes a replayed token from one that
never existed.

**SHA-256 for refresh tokens, not BCrypt.** An adaptive hash defends a low-entropy human secret; a
256-bit random token has no dictionary to run against it, and the cost factor would only add latency to
the hot path. Wrote the reasoning into the class and the migration so a later security review reads it
before "upgrading" it.

**Inverted the dependency for token verification.** The bearer filter first imported
`identity.session.AccessTokenService` directly, and ArchUnit failed the build: `shared` may not depend
on a feature slice. The rule was right — the request-authentication mechanism has no business knowing
which feature mints tokens. An `AccessTokenVerifier` port in `shared`, implemented by the identity
slice, fixed it.

**Stopped method-scoping the permit list.** Narrowing `/api/v1/meta` to GET looked tighter but made the
405 the published contract documents unreachable for anonymous callers, because a wrong method fell
through to `anyRequest().authenticated()` and answered 401. It protected nothing — there is no second
handler on that path — while making the contract untrue.

## What the integration layer caught that review would not

**Replay detection was being silently rolled back.** `rotate` revoked the compromised chain and threw a
checked exception; `renew` caught it and threw an `ApiException`, whose rollback undid the revocation in
the same transaction. Every unit test passed, because an in-memory repository has no transaction
semantics to model. In production a replayed refresh token would have revoked nothing at all. Fixed by
running the revocation in `PROPAGATION_REQUIRES_NEW`, so a security-relevant fact survives the
rejection of the request that revealed it. The lesson generalises: a unit test with a hand-written fake
cannot see a rollback, and the one place that matters is exactly where the code is most security
sensitive.

**Access-token expiry was judged by the wrong clock.** `NimbusJwtDecoder` installs a default timestamp
validator reading the system clock, ignoring the injected `Clock`, so the expiry assertion passed or
failed depending on when the suite ran. Reduced the decoder to signature verification and moved the
claim checks into `verify`.

**A flaky test of my own making.** The tampered-token test flipped the final base64url character of the
signature, which encodes two significant bits and four of padding — several characters there decode to
identical bytes, so the tamper was sometimes a no-op. Now it changes a character carrying full bits.

## Guards added rather than intentions stated

The ownership rule is that another user's record returns `not-found`, byte-identical to a record that
does not exist. Three things keep that true as slices arrive: `OwnershipGuard` takes its detail text
from the taxonomy rather than the caller, so no slice can write a helpful message that reintroduces the
disclosure; an ArchUnit rule fails the build if a controller binds a user identifier from a path
variable or request parameter, which I verified fires by temporarily introducing both the implicit and
the explicitly-named form; and `OwnershipContract` gives a later slice five inherited assertions,
including the byte-identical body comparison that a hand-written test would almost certainly skip.

What none of them can do is force a slice to call the guard at all. That is named as a residual gap in
the acceptance report rather than dressed up as solved.

The no-secrets-in-logs criterion got a log-capturing test rather than a grep, because a grep proves it
for today's code and for nobody's future edit.

## Deliberate contract change

Authentication made the chain deny by default, so an unauthenticated request to an unknown path under
`/api/v1` now returns 401 instead of 404 — an anonymous caller must not be able to map which paths
exist. The original intent was preserved by asserting that an *authenticated* request to an unknown
path still returns 404. Test scaffolding was not allowlisted in the production security config; the
error-taxonomy integration tests authenticate instead, through the reusable helper this task had to
deliver anyway. Both changes are recorded in the conventions document and need notifying to #41.

## Still open

Sign-out revokes the ability to renew, not an access token already issued — it stays valid for the
remainder of its fifteen minutes, since it is verified without a database lookup. That is asserted by a
test so it cannot drift unnoticed, and documented, but whether to close the window with a per-request
session lookup is a trade the user should make. And the `local` profile carries a committed JWT signing
secret on the same reasoning as the committed PostgreSQL password in `docker-compose.yml`; worth
confirming that convention extends to a signing key.
