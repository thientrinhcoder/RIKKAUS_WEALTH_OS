package com.rikkaus.wealth.shared.security;

import com.rikkaus.wealth.shared.api.ApiPaths;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.util.UrlPathHelper;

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

    /**
     * The granted authority of a member-audience token, a support session's included. Every member route
     * requires it, so an admin token is kept off them by the authorization rules themselves and not only
     * by the bearer filter's path check.
     */
    public static final String MEMBER_SESSION_AUTHORITY = "MEMBER_SESSION";

    private static final UrlPathHelper DECODED_PATHS = decodedPaths();

    private SecurityPaths() {}

    /**
     * The request path as the authorization rules and MVC match it: percent-decoded, without
     * {@code ;}-parameters, within the application. The raw {@code getRequestURI()} would let
     * {@code /api/v1/%61dmin/members} be matched as an admin path by the rules but not by these checks.
     */
    public static String pathOf(HttpServletRequest request) {
        return DECODED_PATHS.getPathWithinApplication(request);
    }

    private static UrlPathHelper decodedPaths() {
        UrlPathHelper helper = new UrlPathHelper();
        helper.setUrlDecode(true);
        helper.setRemoveSemicolonContent(true);
        return helper;
    }

    public static boolean isAdminApi(String path) {
        return path.equals(ADMIN_API) || path.startsWith(ADMIN_API + "/");
    }

    public static boolean isAdminAuth(String path) {
        return path.startsWith(ADMIN_AUTH + "/");
    }

    /** Where an admin-audience token may be presented: the admin API and the admin gate's own routes. */
    public static boolean acceptsAdminToken(String path) {
        return isAdminApi(path) || isAdminAuth(path);
    }

    /**
     * Routes a member may call before accepting their invitation: the session lifecycle, which is how the
     * client learns it must show the welcome screen, and the acceptance itself.
     */
    public static boolean isReachableBeforeAcceptance(String path) {
        return path.startsWith(MEMBER_AUTH) || path.equals(INVITATION_ACCEPTANCE);
    }
}
