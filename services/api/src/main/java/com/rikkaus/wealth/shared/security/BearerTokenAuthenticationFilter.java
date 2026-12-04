package com.rikkaus.wealth.shared.security;

import com.rikkaus.wealth.shared.error.ProblemDetailWriter;
import com.rikkaus.wealth.shared.error.ProblemType;
import com.rikkaus.wealth.shared.observability.RequestLogFields;
import com.rikkaus.wealth.shared.security.AccessTokenVerifier.InvalidAccessTokenException;
import com.rikkaus.wealth.shared.security.AccessTokenVerifier.VerifiedAccessToken;
import com.rikkaus.wealth.shared.security.CurrentUser.AuthenticatedUser;
import com.rikkaus.wealth.shared.security.PrincipalAccessState.MemberAccess;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Turns a valid {@code Authorization: Bearer} header into an authenticated security context.
 *
 * <p>An <em>absent</em> header is left alone: the request continues unauthenticated and the authorization
 * rules decide, which is what lets the permitted routes stay reachable. A <em>present but invalid</em>
 * header is rejected here and now, rather than being treated as anonymous. The difference matters: a
 * silently-ignored bad token turns clock skew, a rotated signing key or a truncated header into a
 * confusing 401-on-a-public-route or an unexpected 200, instead of one clear rejection at the point of
 * failure.
 *
 * <p>Not a {@code @Component}, and that is load-bearing. {@code WebMvcTypeExcludeFilter} deliberately
 * includes {@code Filter} beans in a {@code @WebMvcTest} slice, so a scanned security filter would be
 * instantiated in every slice test and fail the context looking for an {@link AccessTokenVerifier} that
 * the slice does not load. It is constructed by {@link SecurityConfiguration} instead — the same reason
 * {@code ClockConfiguration} must not implement {@code WebMvcConfigurer}.
 *
 * <p><strong>Which token is accepted where</strong> is decided here, before any controller runs, because it
 * is a property of the path prefix:
 *
 * <ul>
 *   <li>An <em>admin</em> token is accepted only under {@code /api/v1/admin} and {@code /api/v1/auth/admin};
 *       anywhere else it is 401, as a wrong-audience credential. It carries the {@code ADMIN_SESSION}
 *       authority only while its user is still an active Admin, re-read on every request.
 *   <li>An <em>impersonation</em> token must belong to a live session; it may read (GET, HEAD) and end its own
 *       session, and any other method is 403 {@code impersonation-read-only}. Every such request, refused or
 *       not, is audited once its status is known.
 *   <li>A <em>member</em> token is 401 once the account is suspended, and 403 {@code
 *       invitation-not-accepted} on every route but the session lifecycle and the acceptance until the
 *       member accepts their invitation.
 * </ul>
 *
 * <p>Under {@code /api/v1/admin} the member checks are skipped on purpose: whatever the member's state, a
 * non-admin credential there must produce the same 404 an unknown path does.
 */
class BearerTokenAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(BearerTokenAuthenticationFilter.class);

    private static final String BEARER_PREFIX = "Bearer ";

    private static final Set<String> READ_METHODS = Set.of("GET", "HEAD");

    private static final List<GrantedAuthority> ADMIN_SESSION =
            List.of(new SimpleGrantedAuthority(SecurityPaths.ADMIN_SESSION_AUTHORITY));

    private static final List<GrantedAuthority> MEMBER_SESSION =
            List.of(new SimpleGrantedAuthority(SecurityPaths.MEMBER_SESSION_AUTHORITY));

    private final AccessTokenVerifier accessTokens;
    private final PrincipalAccessState accessState;
    private final ProblemDetailWriter problemDetailWriter;

    BearerTokenAuthenticationFilter(
            AccessTokenVerifier accessTokens,
            PrincipalAccessState accessState,
            ProblemDetailWriter problemDetailWriter) {
        this.accessTokens = accessTokens;
        this.accessState = accessState;
        this.problemDetailWriter = problemDetailWriter;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith(BEARER_PREFIX)) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = header.substring(BEARER_PREFIX.length()).trim();
        VerifiedAccessToken principal;
        try {
            principal = accessTokens.verify(token);
        } catch (InvalidAccessTokenException e) {
            // The reason is logged, never returned. The token itself is not logged: it is a live
            // credential until it expires, and a log is the wrong place for one.
            log.debug("Rejected a bearer token: {}", e.getMessage());
            unauthorized(response);
            return;
        }

        // Authorities follow from the verified token and the database alone; the request path never grants
        // anything. The path is read below only to choose which refusal a caller sees, and the
        // authorization rules re-check every grant against the same decoded path.
        String path = SecurityPaths.pathOf(request);
        List<GrantedAuthority> authorities;
        if (principal.audience() == TokenAudience.ADMIN) {
            authorities = accessState.isActiveAdmin(principal.userId()) ? ADMIN_SESSION : List.of();
            if (!SecurityPaths.acceptsAdminToken(path)) {
                // Refused as unauthenticated rather than left to the rules' 403, so an admin token on a
                // member route looks exactly like no session at all.
                log.debug("Rejected an admin token outside the admin prefixes");
                unauthorized(response);
                return;
            }
        } else if (principal.impersonation()) {
            authorities = MEMBER_SESSION;
            if (!accessState.isImpersonationLive(principal.impersonationSessionId())) {
                log.debug("Rejected a token for an impersonation session that has ended");
                unauthorized(response);
                return;
            }
        } else {
            authorities = MEMBER_SESSION;
            // Run under the admin prefix too: whatever an unknown path answers this caller — 401 for a
            // suspended account, 403 before acceptance — the admin prefix must answer the same.
            MemberAccess access = accessState.memberAccess(principal.userId());
            if (access == MemberAccess.REVOKED) {
                log.debug("Rejected a member token for a suspended or missing account");
                unauthorized(response);
                return;
            }
            if (access == MemberAccess.INVITATION_NOT_ACCEPTED
                    && !SecurityPaths.isReachableBeforeAcceptance(path)) {
                problemDetailWriter.write(
                        response,
                        ProblemType.INVITATION_NOT_ACCEPTED,
                        ProblemType.INVITATION_NOT_ACCEPTED.safeDetail());
                return;
            }
        }

        AuthenticatedUser user =
                new AuthenticatedUser(
                        principal.userId(),
                        principal.sessionId(),
                        principal.audience(),
                        principal.actorId(),
                        principal.impersonationSessionId());
        SecurityContextHolder.getContext()
                .setAuthentication(new UsernamePasswordAuthenticationToken(user, null, authorities));
        // The user's UUID — never the email or display name — goes onto every log line written while
        // this request is served, and back out to the request log line.
        RequestLogFields.bindUser(request, principal.userId());
        if (principal.impersonation()) {
            RequestLogFields.bindActor(principal.actorId());
        }
        try {
            // Not skipped under the admin prefix: an unknown path refuses a support session's write with
            // 403, so the admin prefix must too.
            if (principal.impersonation() && isWrite(request, path)) {
                problemDetailWriter.write(
                        response,
                        ProblemType.IMPERSONATION_READ_ONLY,
                        ProblemType.IMPERSONATION_READ_ONLY.safeDetail());
            } else {
                filterChain.doFilter(request, response);
            }
        } finally {
            if (principal.impersonation()) {
                accessState.recordImpersonatedRequest(user, request, response.getStatus());
            }
            // The chain is stateless and Tomcat reuses threads, so a context left behind would leak one
            // request's identity into the next request served by the same thread. The MDC entry is the
            // same hazard for the log.
            SecurityContextHolder.clearContext();
            RequestLogFields.unbindUser();
        }
    }

    /** A support session reads, and may end itself; nothing else. */
    private static boolean isWrite(HttpServletRequest request, String path) {
        return !READ_METHODS.contains(request.getMethod()) && !path.equals(SecurityPaths.IMPERSONATION_END);
    }

    private void unauthorized(HttpServletResponse response) {
        problemDetailWriter.write(
                response, ProblemType.UNAUTHORIZED, ProblemType.UNAUTHORIZED.safeDetail());
    }
}
