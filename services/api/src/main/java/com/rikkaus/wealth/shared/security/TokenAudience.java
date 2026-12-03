package com.rikkaus.wealth.shared.security;

/**
 * Which kind of session an access token belongs to, carried in its {@code aud} claim.
 *
 * <p>A member token and an admin token for the same person are different credentials: the admin one is
 * accepted only under the admin prefixes and the member one is never accepted there. An impersonation token
 * is a member-audience token whose subject is the member and whose {@code act} claim names the Admin.
 */
public enum TokenAudience {
    MEMBER("member"),
    ADMIN("admin");

    private final String claimValue;

    TokenAudience(String claimValue) {
        this.claimValue = claimValue;
    }

    public String claimValue() {
        return claimValue;
    }
}
