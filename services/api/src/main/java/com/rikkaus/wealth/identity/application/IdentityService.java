package com.rikkaus.wealth.identity.application;

import com.rikkaus.wealth.identity.application.SignInAdmission.NewAccountTerms;
import com.rikkaus.wealth.identity.domain.UserAccount;
import com.rikkaus.wealth.identity.domain.UserAccountRepository;
import com.rikkaus.wealth.identity.google.GoogleAuthorizationCodeExchange;
import com.rikkaus.wealth.identity.google.GoogleAuthorizationCodeExchange.GoogleExchangeFailedException;
import com.rikkaus.wealth.identity.google.GoogleIdentity;
import com.rikkaus.wealth.identity.google.GoogleIdentityTokenVerifier;
import com.rikkaus.wealth.identity.google.GoogleIdentityTokenVerifier.GoogleIdentityTokenInvalidException;
import com.rikkaus.wealth.identity.google.GoogleOidcProperties;
import com.rikkaus.wealth.identity.session.AccessTokenService;
import com.rikkaus.wealth.identity.session.IssuedSession;
import com.rikkaus.wealth.identity.session.RefreshTokenService;
import com.rikkaus.wealth.identity.session.RefreshTokenService.Issued;
import com.rikkaus.wealth.identity.session.RefreshTokenService.RefreshTokenRejectedException;
import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import com.rikkaus.wealth.shared.validation.TextInput;
import java.time.Clock;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The identity slice's application service: signing in, renewing, signing out, and reading the
 * current user.
 *
 * <p>Every failure on this path becomes {@code urn:rikkaus:problem:unauthorized}, and the {@code detail}
 * is the taxonomy's own fixed text rather than a description of what went wrong. A caller cannot learn
 * whether their code expired, their token was replayed, or their account was never created — all of
 * which would help someone probing. The specific cause is logged server-side, which is where it is
 * useful.
 *
 * <p>Problem {@code detail} text stays English, matching the taxonomy established by the API foundation.
 * The Vietnamese user-facing copy for each of these states is specified by the accepted identity design
 * and is mapped from the {@code type} URN by the client, so the two never drift out of one place.
 */
@Service
public class IdentityService {

    private static final Logger log = LoggerFactory.getLogger(IdentityService.class);

    private final GoogleAuthorizationCodeExchange codeExchange;
    private final GoogleIdentityTokenVerifier tokenVerifier;
    private final GoogleOidcProperties googleProperties;
    private final UserAccountRepository users;
    private final AccessTokenService accessTokens;
    private final RefreshTokenService refreshTokens;
    private final SignInAdmission admission;
    private final Clock clock;

    IdentityService(
            GoogleAuthorizationCodeExchange codeExchange,
            GoogleIdentityTokenVerifier tokenVerifier,
            GoogleOidcProperties googleProperties,
            UserAccountRepository users,
            AccessTokenService accessTokens,
            RefreshTokenService refreshTokens,
            SignInAdmission admission,
            Clock clock) {
        this.codeExchange = codeExchange;
        this.tokenVerifier = tokenVerifier;
        this.googleProperties = googleProperties;
        this.users = users;
        this.accessTokens = accessTokens;
        this.refreshTokens = refreshTokens;
        this.admission = admission;
        this.clock = clock;
    }

    /**
     * Completes a Google sign-in. Creates the account on first login, resumes it afterwards.
     *
     * <p>The redirect URI is checked against the allowlist <em>before</em> the exchange, so a value the
     * operator never registered is never forwarded to Google. This is a 400 rather than a 401 because it
     * is a malformed request from the client, not a failed authentication, and the distinction tells a
     * frontend developer they have a configuration bug rather than a user with a stale code.
     */
    @Transactional
    public AuthenticatedSession signInWithGoogle(
            String authorizationCode, String codeVerifier, String redirectUri) {
        return completeSignIn(verifyWithGoogle(authorizationCode, codeVerifier, redirectUri));
    }

    /**
     * Redeems an authorization code and verifies the identity token it yields. Shared by the member sign-in
     * and the admin gate, which differ only in what they do with the identity.
     */
    GoogleIdentity verifyWithGoogle(String authorizationCode, String codeVerifier, String redirectUri) {
        if (!googleProperties.permitsRedirectUri(redirectUri)) {
            log.warn("Sign-in attempted with a redirect URI that is not allowlisted");
            throw new ApiException(
                    ProblemType.VALIDATION_FAILED,
                    ProblemType.VALIDATION_FAILED.safeDetail(),
                    Map.of(
                            "errors",
                            java.util.List.of(
                                    Map.of("field", "redirectUri", "message", "is not an allowed redirect URI"))));
        }
        try {
            return tokenVerifier.verify(
                    codeExchange.exchangeForIdentityToken(authorizationCode, codeVerifier, redirectUri));
        } catch (GoogleExchangeFailedException | GoogleIdentityTokenInvalidException e) {
            log.warn("Google sign-in could not be completed: {}", e.getMessage());
            throw unauthorized();
        }
    }

    /**
     * Resolves a verified identity to an account under the membership rules and starts a session.
     *
     * <p>A first sign-in goes through {@link SignInAdmission}: invitation or bootstrap list, otherwise 403
     * {@code invitation-required} with no account written. An unverified address never matches either,
     * because anyone can claim an address they do not control. A returning account with an unverified
     * address is still 401, as before invitations existed.
     *
     * <p>Package-private: the Google path above and the {@code local}-profile development sign-in are the
     * only callers, so both obey exactly the same rules.
     */
    @Transactional
    AuthenticatedSession completeSignIn(GoogleIdentity identity) {
        Optional<UserAccount> existing = users.findByGoogleSubject(identity.subject());
        UserAccount user;
        if (existing.isPresent()) {
            if (!identity.emailVerified()) {
                // An unverified address must not become an account identity: anyone can claim an address
                // they do not control, and the email is what the user will later recognise the account by.
                log.warn("Google sign-in rejected because the email address is not verified");
                throw unauthorized();
            }
            user = existing.get();
            admission.returningAccount(user, identity);
            user.refreshProfileFromGoogle(identity.email(), identity.displayName(), clock.instant());
        } else {
            NewAccountTerms terms = admission.admitNewAccount(identity);
            // Flushed, not just saved: the admission audit row is written over JDBC and references this
            // row by foreign key, so the insert must reach the database first.
            user =
                    users.saveAndFlush(
                            UserAccount.admit(
                                    identity.subject(),
                                    identity.email(),
                                    identity.displayName(),
                                    terms.role(),
                                    terms.plan(),
                                    clock.instant()));
            admission.accountCreated(user, terms);
        }
        user.recordSignIn(clock.instant());
        return startSession(users.save(user));
    }

    /**
     * Starts a new session chain for an account that has already been authenticated by the caller.
     *
     * <p>Package-private: the only callers are this class's Google path and the {@code local}-profile
     * development sign-in, which must issue exactly the same tokens the real path does.
     */
    AuthenticatedSession startSession(UserAccount user) {
        return sessionFor(user, refreshTokens.issueNewChain(user.getId()));
    }

    /** Renews a session by rotating its refresh token. */
    @Transactional
    public AuthenticatedSession renew(String refreshToken) {
        Issued issued;
        try {
            issued = refreshTokens.rotate(refreshToken);
        } catch (RefreshTokenRejectedException e) {
            log.warn("Session renewal refused: {}", e.getMessage());
            throw unauthorized();
        }
        // A token can outlive its user only if the account row was removed, which MVP 0 has no feature
        // for. Treated as unauthorized rather than as a 500, because the session is genuinely not usable.
        UserAccount user = users.findById(issued.userId()).orElseThrow(IdentityService::unauthorized);
        if (!user.isActive()) {
            // Suspension revokes every refresh token, so this is a second line rather than the first.
            log.warn("Session renewal refused: account {} is suspended", user.getId());
            throw unauthorized();
        }
        return sessionFor(user, issued);
    }

    /** Ends a session. Silent about whether the token was live, so it is not an oracle. */
    @Transactional
    public void signOut(String refreshToken) {
        refreshTokens.revokeChainOf(refreshToken);
    }

    /** The authenticated user, for the session-probe endpoint. */
    @Transactional(readOnly = true)
    public UserAccount requireUser(UUID userId) {
        return users.findById(userId).orElseThrow(IdentityService::unauthorized);
    }

    /**
     * Sets the display name the user chose for themselves.
     *
     * <p>Goes through the same lookup as {@link #requireUser}, so a token whose subject has no account
     * row stays {@code unauthorized} rather than becoming a 500 — the same reasoning as in {@link
     * #renew}.
     *
     * <p>The name is cleaned by the rule every other free-text field follows. {@code trim()} alone let a
     * name of one non-breaking space through as a greeting that renders as nothing, and a {@code U+0000}
     * reach PostgreSQL, which cannot store it, as a 500.
     */
    @Transactional
    public UserAccount updatePreferredDisplayName(UUID userId, String displayName) {
        String cleaned = TextInput.required(displayName, "displayName");
        UserAccount user = requireUser(userId);
        user.changePreferredDisplayName(cleaned, clock.instant());
        return users.save(user);
    }

    private AuthenticatedSession sessionFor(UserAccount user, Issued issued) {
        return new AuthenticatedSession(
                user,
                new IssuedSession(
                        user.getId(),
                        issued.sessionId(),
                        accessTokens.issue(user.getId(), issued.sessionId()),
                        accessTokens.accessTokenTtl(),
                        issued.rawToken()));
    }

    private static ApiException unauthorized() {
        return new ApiException(ProblemType.UNAUTHORIZED, ProblemType.UNAUTHORIZED.safeDetail());
    }

    /** A signed-in user together with the tokens just issued for them. */
    public record AuthenticatedSession(UserAccount user, IssuedSession session) {}
}
