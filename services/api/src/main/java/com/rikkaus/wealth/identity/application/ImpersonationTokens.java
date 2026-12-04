package com.rikkaus.wealth.identity.application;

import com.rikkaus.wealth.identity.session.AccessTokenService;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * Mints impersonation tokens for the membership slice, which owns impersonation sessions but must not reach
 * into this slice's {@code session} package for the signing key.
 */
@Service
public class ImpersonationTokens {

    private final AccessTokenService accessTokens;

    ImpersonationTokens(AccessTokenService accessTokens) {
        this.accessTokens = accessTokens;
    }

    public String issue(UUID memberId, UUID adminId, UUID impersonationSessionId, Instant expiresAt) {
        return accessTokens.issueImpersonation(memberId, adminId, impersonationSessionId, expiresAt);
    }
}
