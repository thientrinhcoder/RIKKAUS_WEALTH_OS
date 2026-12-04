package com.rikkaus.wealth.shared.error;

import java.net.URI;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

/**
 * The error taxonomy every response under {@code /api/v1/**} is classified by.
 *
 * <p>An enum rather than a set of string constants, because a taxonomy entry is three coupled values
 * — wire code, human-readable title and default HTTP status — and an enum makes it impossible to
 * supply one without the others. The {@code urn:rikkaus:problem:} prefix appears exactly once.
 *
 * <p>A URN rather than an {@code https://} URI because this project owns no domain, so an HTTP type
 * URI would name a host that resolves to nothing. RFC 9457 does not require the type to dereference.
 * Changing the scheme later would break every client, so it is settled here.
 *
 * <p>{@code detail} text is fixed per entry and is used in place of the framework's own text for the
 * statuses where Spring reflects client input back into the message.
 */
public enum ProblemType {
    VALIDATION_FAILED("validation-failed", "Request validation failed", HttpStatus.BAD_REQUEST),
    MALFORMED_REQUEST("malformed-request", "Malformed request", HttpStatus.BAD_REQUEST),
    NOT_FOUND("not-found", "Resource not found", HttpStatus.NOT_FOUND),
    METHOD_NOT_ALLOWED("method-not-allowed", "Method not allowed", HttpStatus.METHOD_NOT_ALLOWED),
    UNSUPPORTED_MEDIA_TYPE(
            "unsupported-media-type", "Unsupported media type", HttpStatus.UNSUPPORTED_MEDIA_TYPE),
    NOT_ACCEPTABLE("not-acceptable", "Not acceptable", HttpStatus.NOT_ACCEPTABLE),
    /**
     * A delete that would change other records was sent without {@code confirm=true}. Nothing was
     * deleted; the body's {@code impact} member says what the confirmed delete would do. Thrown by
     * {@code DeletionGuard} only, never derived from a framework status.
     */
    LINKED_RECORDS("linked-records", "Linked records would change", HttpStatus.CONFLICT),
    /**
     * Declared but unreachable here. Reserved so the authentication task can throw it without
     * editing this enum or renegotiating the contract with the frontend.
     */
    UNAUTHORIZED("unauthorized", "Authentication required", HttpStatus.UNAUTHORIZED),
    /** Reserved for the same reason as {@link #UNAUTHORIZED}. */
    FORBIDDEN("forbidden", "Access denied", HttpStatus.FORBIDDEN),
    /** A first sign-in from an address with no pending invitation. Copy: "Email này chưa được mời". */
    INVITATION_REQUIRED("invitation-required", "Invitation required", HttpStatus.FORBIDDEN),
    /** The account is suspended. Its data is kept; only sign-in is refused. */
    ACCOUNT_SUSPENDED("account-suspended", "Account suspended", HttpStatus.FORBIDDEN),
    /** Every member endpoint but the acceptance itself, until the member accepts their invitation. */
    INVITATION_NOT_ACCEPTED("invitation-not-accepted", "Invitation not accepted", HttpStatus.FORBIDDEN),
    INVITATION_ALREADY_ACCEPTED(
            "invitation-already-accepted", "Invitation already accepted", HttpStatus.CONFLICT),
    INVITATION_EXISTS("invitation-exists", "Invitation already pending", HttpStatus.CONFLICT),
    MEMBER_EXISTS("member-exists", "Member already exists", HttpStatus.CONFLICT),
    /** An Admin tried to suspend, demote or impersonate their own account. */
    ADMIN_SELF_CHANGE("admin-self-change", "Admins cannot change their own account", HttpStatus.CONFLICT),
    /** The change would leave no active Admin. */
    LAST_ADMIN("last-admin", "At least one active admin is required", HttpStatus.CONFLICT),
    SUPPORT_ACCESS_NOT_CONSENTED(
            "support-access-not-consented", "Support access not consented", HttpStatus.CONFLICT),
    MEMBER_SUSPENDED("member-suspended", "Member is suspended", HttpStatus.CONFLICT),
    /** A write sent with an impersonation token. Support sessions only read. */
    IMPERSONATION_READ_ONLY("impersonation-read-only", "Support session is read-only", HttpStatus.FORBIDDEN),
    /** The admin gate needs a Google sign-in made in the last five minutes. */
    ADMIN_REAUTHENTICATION_REQUIRED(
            "admin-reauthentication-required", "Admin re-authentication required", HttpStatus.UNAUTHORIZED),
    INTERNAL_ERROR("internal-error", "Unexpected server error", HttpStatus.INTERNAL_SERVER_ERROR);

    private static final String URN_PREFIX = "urn:rikkaus:problem:";

    private final String code;
    private final String title;
    private final HttpStatus status;

    ProblemType(String code, String title, HttpStatus status) {
        this.code = code;
        this.title = title;
        this.status = status;
    }

    public String code() {
        return code;
    }

    public URI type() {
        return URI.create(URN_PREFIX + code);
    }

    public String title() {
        return title;
    }

    public HttpStatus status() {
        return status;
    }

    /** The generic, input-free detail text used where the framework's own text is unsafe to echo. */
    public String safeDetail() {
        return title + ".";
    }

    /**
     * Classifies a framework-raised status. Anything unmapped becomes {@link #INTERNAL_ERROR} rather
     * than falling back to {@code about:blank}, so no response can escape the taxonomy.
     *
     * <p>400 maps to {@link #MALFORMED_REQUEST} because the handler overrides bean-validation
     * failures separately with {@link #VALIDATION_FAILED}; a 400 arriving here is a parse, binding or
     * type-conversion failure rather than a field-level rejection.
     */
    public static ProblemType forStatus(HttpStatusCode status) {
        return switch (status.value()) {
            case 400 -> MALFORMED_REQUEST;
            case 401 -> UNAUTHORIZED;
            case 403 -> FORBIDDEN;
            case 404 -> NOT_FOUND;
            case 405 -> METHOD_NOT_ALLOWED;
            case 406 -> NOT_ACCEPTABLE;
            case 415 -> UNSUPPORTED_MEDIA_TYPE;
            default -> INTERNAL_ERROR;
        };
    }
}
