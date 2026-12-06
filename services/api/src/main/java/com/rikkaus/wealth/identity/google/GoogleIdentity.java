package com.rikkaus.wealth.identity.google;

import java.time.Instant;

/**
 * The claims this service is prepared to trust from a verified Google identity token.
 *
 * <p>Deliberately narrow. Google returns considerably more — picture, locale, hosted domain, profile
 * URL — and every field carried past this boundary is a field that ends up stored, logged or
 * serialized somewhere. MVP 0 needs an identity key, an address to show, and a name to greet the user
 * with — and, for the admin gate, when Google last authenticated the person ({@code auth_time}), which is
 * how the gate tells a fresh {@code prompt=login} from a remembered session. {@code issuedAt} is the
 * token's {@code iat}, the gate's fallback where {@link
 * com.rikkaus.wealth.identity.application.AdminGateProperties} allows one.
 */
public record GoogleIdentity(
        String subject,
        String email,
        boolean emailVerified,
        String displayName,
        Instant authTime,
        Instant issuedAt) {

    /** An identity whose token carried no {@code auth_time}. */
    public GoogleIdentity(String subject, String email, boolean emailVerified, String displayName) {
        this(subject, email, emailVerified, displayName, null, null);
    }

    /** An identity whose token's {@code iat} is not needed. */
    public GoogleIdentity(
            String subject, String email, boolean emailVerified, String displayName, Instant authTime) {
        this(subject, email, emailVerified, displayName, authTime, null);
    }
}
