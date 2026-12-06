package com.rikkaus.wealth.identity.application;

import com.rikkaus.wealth.identity.domain.UserAccount;
import com.rikkaus.wealth.identity.domain.UserAccountRepository;
import com.rikkaus.wealth.identity.google.GoogleIdentity;
import com.rikkaus.wealth.identity.session.AccessTokenService;
import com.rikkaus.wealth.membership.application.AuditEventType;
import com.rikkaus.wealth.membership.application.AuditLog;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The admin gate: a separate, short session for an active Admin who has just re-authenticated with Google.
 *
 * <p>The client starts Google with {@code prompt=login}, and this service insists on the result: the ID
 * token's {@code auth_time} must be at most five minutes old, otherwise 401 {@code
 * admin-reauthentication-required}. A remembered Google session therefore cannot open the portal. An
 * environment whose Google app cannot yet receive {@code auth_time} may fall back to {@code iat}; see
 * {@link AdminGateProperties}.
 *
 * <p>Anyone who is not an active Admin — a member, a suspended Admin, a stranger with no account — gets
 * 404 {@code not-found}, the same answer the admin API gives them, and the attempt is audited as {@code
 * ADMIN_SIGN_IN_REFUSED} in a transaction of its own so the refusal does not roll it back. The freshness
 * check comes after the role check, so it cannot be used to learn who is an Admin.
 *
 * <p>The session has no refresh token and no server-side state; it ends after fifteen minutes, and the
 * Admin's role and status are re-read on every request it makes.
 */
@Service
public class AdminSignInService {

    static final Duration MAX_AUTHENTICATION_AGE = Duration.ofMinutes(5);

    /** Tolerated clock difference with Google for an {@code auth_time} slightly in the future. */
    private static final Duration CLOCK_SKEW = Duration.ofMinutes(1);

    private static final Logger log = LoggerFactory.getLogger(AdminSignInService.class);

    private final IdentityService identityService;
    private final SignInAdmission admission;
    private final UserAccountRepository users;
    private final AccessTokenService accessTokens;
    private final AuditLog audit;
    private final Clock clock;
    private final AdminGateProperties gate;

    AdminSignInService(
            IdentityService identityService,
            SignInAdmission admission,
            UserAccountRepository users,
            AccessTokenService accessTokens,
            AuditLog audit,
            Clock clock,
            AdminGateProperties gate) {
        this.identityService = identityService;
        this.admission = admission;
        this.users = users;
        this.accessTokens = accessTokens;
        this.audit = audit;
        this.clock = clock;
        this.gate = gate;
    }

    @Transactional
    public AdminSession signInWithGoogle(String authorizationCode, String codeVerifier, String redirectUri) {
        GoogleIdentity identity = identityService.verifyWithGoogle(authorizationCode, codeVerifier, redirectUri);
        UserAccount admin = requireActiveAdmin(users.findByGoogleSubject(identity.subject()), identity);
        Instant now = clock.instant();
        Instant authenticatedAt = authenticatedAt(identity);
        if (authenticatedAt == null
                || authenticatedAt.isBefore(now.minus(MAX_AUTHENTICATION_AGE))
                || authenticatedAt.isAfter(now.plus(CLOCK_SKEW))) {
            log.warn("Admin sign-in refused: the Google sign-in behind it is not fresh");
            throw new ApiException(
                    ProblemType.ADMIN_REAUTHENTICATION_REQUIRED,
                    ProblemType.ADMIN_REAUTHENTICATION_REQUIRED.safeDetail());
        }
        admin.refreshProfileFromGoogle(identity.email(), identity.displayName(), now);
        return start(admin, authenticatedAt);
    }

    /**
     * Google's {@code auth_time}, or — only where {@link AdminGateProperties#requireGoogleAuthTime()} is off
     * and the claim is absent — the token's {@code iat}.
     */
    private Instant authenticatedAt(GoogleIdentity identity) {
        if (identity.authTime() != null || gate.requireGoogleAuthTime()) {
            return identity.authTime();
        }
        log.info("Admin sign-in judged by the token's iat: auth_time is absent and not required here");
        return identity.issuedAt();
    }

    /**
     * The {@code local}-profile stand-in for the Google re-authentication step: the development account for
     * this email, if it is an active Admin. Never registered outside that profile.
     */
    @Transactional
    public AdminSession signInForLocalDevelopment(Optional<UserAccount> account) {
        UserAccount admin = requireActiveAdmin(account, null);
        log.warn("Local development admin sign-in issued an admin session without Google");
        return start(admin, clock.instant());
    }

    private UserAccount requireActiveAdmin(Optional<UserAccount> account, GoogleIdentity identity) {
        if (account.isPresent() && identity != null) {
            // An address newly on the bootstrap list may open the gate on its first visit.
            admission.promoteIfBootstrap(account.get(), identity);
        }
        boolean unverified = identity != null && !identity.emailVerified();
        if (account.isEmpty() || unverified || !account.get().isActiveAdmin()) {
            UUID subject = account.map(UserAccount::getId).orElse(null);
            log.warn("Admin sign-in refused for a non-admin account");
            audit.recordIndependently(AuditEventType.ADMIN_SIGN_IN_REFUSED, subject, subject, Map.of());
            throw new ApiException(ProblemType.NOT_FOUND, ProblemType.NOT_FOUND.safeDetail());
        }
        return account.get();
    }

    private AdminSession start(UserAccount admin, Instant authTime) {
        Instant now = clock.instant();
        admin.recordSignIn(now);
        users.save(admin);
        UUID sessionId = UUID.randomUUID();
        audit.record(AuditEventType.ADMIN_SIGN_IN, admin.getId(), admin.getId(), Map.of());
        return new AdminSession(
                accessTokens.issueAdmin(admin.getId(), sessionId, authTime),
                AccessTokenService.ADMIN_SESSION_TTL,
                now.plus(AccessTokenService.ADMIN_SESSION_TTL),
                MemberAccount.of(admin));
    }

    /** A freshly issued admin session. The token exists only in this value and the HTTP response. */
    public record AdminSession(
            String accessToken, Duration expiresIn, Instant expiresAt, MemberAccount admin) {}
}
