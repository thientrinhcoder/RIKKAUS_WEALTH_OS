package com.rikkaus.wealth.identity.application;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * How the admin gate proves that the Google sign-in behind it is fresh.
 *
 * <p>{@code requireGoogleAuthTime} defaults to {@code true}: the ID token must carry {@code auth_time}. Google
 * only sends that claim when the request asks for it <em>and</em> "Session age claims" is enabled for the
 * OAuth app, which Google allows only for a published, verified app. An environment whose app is still in
 * Testing can set it to {@code false}; the gate then judges freshness by the token's {@code iat} when
 * {@code auth_time} is absent, which proves the code was redeemed just now but not that Google asked for the
 * password again. An absent value is treated as {@code true}, so a missing variable fails closed.
 */
@ConfigurationProperties("rikkaus.auth.admin")
public record AdminGateProperties(Boolean requireGoogleAuthTime) {

    public AdminGateProperties {
        if (requireGoogleAuthTime == null) {
            requireGoogleAuthTime = Boolean.TRUE;
        }
    }
}
