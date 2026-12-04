package com.rikkaus.wealth.shared.security;

import com.rikkaus.wealth.shared.error.ApiException;
import com.rikkaus.wealth.shared.error.ProblemType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/**
 * The single way to learn who is making the current request.
 *
 * <p>Its existence is the mechanism behind the decision-record rule that the server must never trust a
 * client-supplied {@code userId}. A feature slice that needs the viewer's identity asks here and gets it
 * from the verified access token; there is no supported path that reads it from a path variable, a query
 * parameter or a request body, so "forgot to check" cannot look like ordinary code.
 *
 * <p>{@link #require()} throws {@code unauthorized} rather than returning null, so a slice that uses it
 * outside an authenticated request fails as a 401 instead of a {@code NullPointerException} rendered as a
 * 500.
 */
public final class CurrentUser {

    private CurrentUser() {}

    public static UUID require() {
        return find()
                .orElseThrow(
                        () -> new ApiException(ProblemType.UNAUTHORIZED, ProblemType.UNAUTHORIZED.safeDetail()));
    }

    public static Optional<UUID> find() {
        return findPrincipal().map(AuthenticatedUser::userId);
    }

    /** The whole principal, for a caller that must know the audience or the acting Admin. */
    public static AuthenticatedUser requirePrincipal() {
        return findPrincipal()
                .orElseThrow(
                        () -> new ApiException(ProblemType.UNAUTHORIZED, ProblemType.UNAUTHORIZED.safeDetail()));
    }

    public static Optional<AuthenticatedUser> findPrincipal() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return Optional.empty();
        }
        if (authentication.getPrincipal() instanceof AuthenticatedUser user) {
            return Optional.of(user);
        }
        return Optional.empty();
    }

    /**
     * The principal a verified access token produces.
     *
     * <p>Carries the session id as well as the user id so a slice can attribute an action to one
     * rotation chain without a database lookup. For an impersonation token {@code userId} is the member, so
     * every slice reads the member's data without knowing it is being impersonated, and {@code actorId}
     * names the Admin.
     */
    public record AuthenticatedUser(
            UUID userId,
            UUID sessionId,
            TokenAudience audience,
            UUID actorId,
            UUID impersonationSessionId) {

        /** An ordinary member session. */
        public AuthenticatedUser(UUID userId, UUID sessionId) {
            this(userId, sessionId, TokenAudience.MEMBER, null, null);
        }

        public boolean impersonation() {
            return impersonationSessionId != null;
        }

        public boolean adminSession() {
            return audience == TokenAudience.ADMIN;
        }
    }
}
