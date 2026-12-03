package com.rikkaus.wealth.membership.application;

/** Every kind of event the audit trail records. Mirrors the CHECK constraint on {@code audit_events.type}. */
public enum AuditEventType {
    BOOTSTRAP_PROMOTION,
    ADMIN_SIGN_IN,
    ADMIN_SIGN_IN_REFUSED,
    INVITATION_CREATED,
    INVITATION_REVOKED,
    INVITATION_ACCEPTED,
    MEMBER_STATUS_CHANGED,
    MEMBER_PLAN_CHANGED,
    MEMBER_ROLE_CHANGED,
    SETTING_CHANGED,
    SUPPORT_CONSENT_CHANGED,
    IMPERSONATION_STARTED,
    IMPERSONATION_REQUEST,
    IMPERSONATION_ENDED
}
