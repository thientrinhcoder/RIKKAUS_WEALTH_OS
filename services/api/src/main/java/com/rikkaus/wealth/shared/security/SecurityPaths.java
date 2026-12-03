package com.rikkaus.wealth.shared.security;

import com.rikkaus.wealth.shared.api.ApiPaths;

/**
 * The path prefixes the security chain treats differently, in one place.
 *
 * <p>Hiding the admin API is a property of a path prefix, not of any controller: a controller added under
 * {@code /api/v1/admin} later is hidden without doing anything, and one that forgets an annotation cannot
 * leak.
 */
public final class SecurityPaths {

    public static final String ADMIN_API = ApiPaths.V1 + "/admin";
    public static final String ADMIN_AUTH = ApiPaths.V1 + "/auth/admin";
    public static final String MEMBER_AUTH = ApiPaths.V1 + "/auth/";
    public static final String INVITATION_ACCEPTANCE = ApiPaths.V1 + "/me/invitation-acceptance";
    public static final String IMPERSONATION_END = ApiPaths.V1 + "/me/impersonation/end";

    /** The granted authority of a live admin session whose user is still an active Admin. */
    public static final String ADMIN_SESSION_AUTHORITY = "ADMIN_SESSION";

    private SecurityPaths() {}

    public static boolean isAdminApi(String path) {
        return path.equals(ADMIN_API) || path.startsWith(ADMIN_API + "/");
    }

    public static boolean isAdminAuth(String path) {
        return path.startsWith(ADMIN_AUTH + "/");
    }

    /**
     * Routes a member may call before accepting their invitation: the session lifecycle, which is how the
     * client learns it must show the welcome screen, and the acceptance itself.
     */
    public static boolean isReachableBeforeAcceptance(String path) {
        return path.startsWith(MEMBER_AUTH) || path.equals(INVITATION_ACCEPTANCE);
    }
}
