package com.rikkaus.wealth.membership.application;

import com.rikkaus.wealth.identity.application.MemberAccounts;
import com.rikkaus.wealth.shared.security.CurrentUser.AuthenticatedUser;
import com.rikkaus.wealth.shared.security.PrincipalAccessState;
import jakarta.servlet.http.HttpServletRequest;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;
import org.springframework.web.util.ServletRequestPathUtils;

/**
 * Answers the security filter's per-request questions from the account rows and the support sessions, and
 * records each request a support session makes.
 *
 * <p><strong>The audited path is the route template</strong> — {@code /api/v1/assets/{assetId}} — never the
 * concrete path with its query string. For a request that reached a controller the template is what MVC
 * matched. For one refused before dispatch (a write during a support session) it is looked up the same
 * way; if no route matches, identifiers in the path are replaced by {@code {id}} so a probe value never
 * lands in the trail verbatim.
 */
@Service
public class PrincipalAccessStateService implements PrincipalAccessState {

    private static final Pattern IDENTIFIER_SEGMENT =
            Pattern.compile("/(?:[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}|\\d+)(?=/|$)");

    private final MemberAccounts accounts;
    private final ImpersonationService impersonations;
    private final AuditLog audit;
    private final ObjectProvider<RequestMappingHandlerMapping> handlerMapping;

    PrincipalAccessStateService(
            MemberAccounts accounts,
            ImpersonationService impersonations,
            AuditLog audit,
            @Qualifier("requestMappingHandlerMapping") ObjectProvider<RequestMappingHandlerMapping> handlerMapping) {
        this.accounts = accounts;
        this.impersonations = impersonations;
        this.audit = audit;
        this.handlerMapping = handlerMapping;
    }

    @Override
    public MemberAccess memberAccess(UUID userId) {
        return accounts.accessOf(userId);
    }

    @Override
    public boolean isActiveAdmin(UUID userId) {
        return accounts.isActiveAdmin(userId);
    }

    @Override
    public boolean isImpersonationLive(UUID impersonationSessionId) {
        return impersonations.isLive(impersonationSessionId);
    }

    @Override
    public void recordImpersonatedRequest(AuthenticatedUser principal, HttpServletRequest request, int status) {
        audit.recordRequest(
                principal.actorId(),
                principal.userId(),
                principal.impersonationSessionId(),
                request.getMethod(),
                pathTemplateOf(request),
                status);
    }

    private String pathTemplateOf(HttpServletRequest request) {
        if (request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE) instanceof String matched) {
            return matched;
        }
        RequestMappingHandlerMapping mapping = handlerMapping.getIfAvailable();
        if (mapping != null) {
            boolean parsedHere = !ServletRequestPathUtils.hasParsedRequestPath(request);
            try {
                if (parsedHere) {
                    ServletRequestPathUtils.parseAndCache(request);
                }
                if (mapping.getHandler(request) != null
                        && request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE)
                                instanceof String matched) {
                    return matched;
                }
            } catch (Exception e) {
                // No route for this method and path: fall through to the normalised path.
            } finally {
                if (parsedHere) {
                    ServletRequestPathUtils.clearParsedRequestPath(request);
                }
            }
        }
        return IDENTIFIER_SEGMENT.matcher(request.getRequestURI()).replaceAll("/{id}");
    }
}
