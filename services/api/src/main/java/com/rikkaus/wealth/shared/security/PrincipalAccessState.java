package com.rikkaus.wealth.shared.security;

import com.rikkaus.wealth.shared.security.CurrentUser.AuthenticatedUser;
import jakarta.servlet.http.HttpServletRequest;
import java.util.UUID;

/**
 * What the security filter must learn from the database on every authenticated request.
 *
 * <p>A signed token proves who someone was when it was issued, not what they may do now. Suspension, a
 * demoted Admin, a withdrawn consent or an ended support session must all take effect on the very next
 * request rather than at token expiry, so these questions are asked per request. Declared here and
 * implemented by the membership slice for the same reason as {@link AccessTokenVerifier}: the filter must
 * not depend on a feature slice.
 */
public interface PrincipalAccessState {

    /** Whether a member-audience token's user may use member endpoints now. */
    MemberAccess memberAccess(UUID userId);

    /** Whether the user is, right now, an {@code ADMIN} whose account is {@code ACTIVE}. */
    boolean isActiveAdmin(UUID userId);

    /**
     * Whether an impersonation session is still live: not ended, not expired, the member still active and
     * still consenting. A session found expired here is recorded as ended.
     */
    boolean isImpersonationLive(UUID impersonationSessionId);

    /**
     * Records one request made with an impersonation token, after its outcome is known. Stores the path
     * template, never the query string or a body. Must not throw: the response is already decided.
     */
    void recordImpersonatedRequest(AuthenticatedUser principal, HttpServletRequest request, int status);

    enum MemberAccess {
        ALLOWED,
        INVITATION_NOT_ACCEPTED,
        /** Suspended, or the account no longer exists. Either way the token is no longer a session. */
        REVOKED
    }
}
