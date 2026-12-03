-- Membership: roles, account status, plans, invitation-only sign-in, support-access consent, the
-- beta_all_access switch, impersonation sessions and the audit trail behind the admin portal.
--
-- V13 is held for the exchange-rate history task and V15 is unused; this feature takes V17 so neither
-- collides. Enumerations are TEXT with CHECK constraints rather than PostgreSQL enum types, matching the
-- rest of the schema: adding a value is then one constraint swap inside a migration rather than an
-- ALTER TYPE that cannot run in a transaction.

ALTER TABLE wealth.users
    ADD COLUMN role TEXT NOT NULL DEFAULT 'MEMBER',
    ADD COLUMN status TEXT NOT NULL DEFAULT 'ACTIVE',
    ADD COLUMN plan TEXT NOT NULL DEFAULT 'FREE',
    ADD COLUMN invitation_accepted_at TIMESTAMPTZ,
    ADD COLUMN last_signed_in_at TIMESTAMPTZ,
    ADD CONSTRAINT users_role_is_known CHECK (role IN ('ADMIN', 'MEMBER')),
    ADD CONSTRAINT users_status_is_known CHECK (status IN ('ACTIVE', 'SUSPENDED')),
    ADD CONSTRAINT users_plan_is_known CHECK (plan IN ('FREE', 'PAID'));

-- Everyone who signed in before invitations existed was let in by the pilot itself, so they count as
-- having accepted an invitation when their account was created and never see the welcome screen.
UPDATE wealth.users SET invitation_accepted_at = created_at WHERE invitation_accepted_at IS NULL;

COMMENT ON COLUMN wealth.users.role IS
    'ADMIN or MEMBER. Granted by the bootstrap list or an Admin; the bootstrap list only ever promotes.';
COMMENT ON COLUMN wealth.users.status IS
    'ACTIVE or SUSPENDED. A suspended account cannot sign in and its refresh tokens are revoked.';
COMMENT ON COLUMN wealth.users.plan IS
    'FREE or PAID. Subscription state is plan plus status; there is no billing.';
COMMENT ON COLUMN wealth.users.invitation_accepted_at IS
    'When the member accepted the invitation screen. NULL blocks every member endpoint but the acceptance.';

-- The last-admin rule counts these rows under a lock on every demotion or suspension.
CREATE INDEX idx_users_active_admins ON wealth.users (id) WHERE role = 'ADMIN' AND status = 'ACTIVE';
CREATE INDEX idx_users_email_lower ON wealth.users (lower(email));

CREATE TABLE wealth.invitations (
    id               UUID        PRIMARY KEY,
    email_normalized TEXT        NOT NULL,
    plan             TEXT        NOT NULL,
    status           TEXT        NOT NULL,
    -- NULL for an invitation no Admin created, which today means fixture data only.
    invited_by       UUID        REFERENCES wealth.users (id) ON DELETE SET NULL,
    created_at       TIMESTAMPTZ NOT NULL,
    accepted_at      TIMESTAMPTZ,
    accepted_user_id UUID        REFERENCES wealth.users (id) ON DELETE SET NULL,
    CONSTRAINT invitations_plan_is_known CHECK (plan IN ('FREE', 'PAID')),
    CONSTRAINT invitations_status_is_known CHECK (status IN ('PENDING', 'ACCEPTED', 'REVOKED')),
    CONSTRAINT invitations_email_is_normalized CHECK (email_normalized = lower(btrim(email_normalized))),
    CONSTRAINT invitations_acceptance_is_complete CHECK (
        (status = 'ACCEPTED') = (accepted_at IS NOT NULL)
    )
);

COMMENT ON TABLE wealth.invitations IS
    'Who may sign in for the first time. Matched case-insensitively against a verified Google email.';

-- At most one live invitation per address. Accepted and revoked ones stay as history, so the uniqueness
-- is partial rather than on the column.
CREATE UNIQUE INDEX uq_invitations_pending_email
    ON wealth.invitations (email_normalized) WHERE status = 'PENDING';

CREATE TABLE wealth.support_access_consents (
    id          UUID        PRIMARY KEY,
    user_id     UUID        NOT NULL REFERENCES wealth.users (id) ON DELETE CASCADE,
    granted     BOOLEAN     NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL,
    source      TEXT        NOT NULL,
    CONSTRAINT support_access_consents_source_is_known CHECK (source IN ('INVITATION', 'SETTINGS'))
);

COMMENT ON TABLE wealth.support_access_consents IS
    'Append-only. The member''s current consent is their latest row; no row means not consented.';

CREATE INDEX idx_support_access_consents_user ON wealth.support_access_consents (user_id, recorded_at DESC);

CREATE TABLE wealth.app_settings (
    key        TEXT        PRIMARY KEY,
    value      TEXT        NOT NULL,
    updated_by UUID        REFERENCES wealth.users (id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL
);

COMMENT ON TABLE wealth.app_settings IS
    'Operator switches changed from the admin portal and read per request.';

-- On during the beta: a FREE member can use every member feature until an Admin turns this off.
INSERT INTO wealth.app_settings (key, value, updated_at) VALUES ('beta_all_access', 'true', now());

CREATE TABLE wealth.impersonation_sessions (
    id             UUID        PRIMARY KEY,
    admin_user_id  UUID        NOT NULL REFERENCES wealth.users (id) ON DELETE CASCADE,
    member_user_id UUID        NOT NULL REFERENCES wealth.users (id) ON DELETE CASCADE,
    reason         TEXT        NOT NULL,
    started_at     TIMESTAMPTZ NOT NULL,
    expires_at     TIMESTAMPTZ NOT NULL,
    ended_at       TIMESTAMPTZ,
    end_cause      TEXT,
    CONSTRAINT impersonation_sessions_end_cause_is_known
        CHECK (end_cause IN ('EXITED', 'EXPIRED', 'CONSENT_WITHDRAWN', 'REVOKED')),
    CONSTRAINT impersonation_sessions_end_is_complete CHECK ((ended_at IS NULL) = (end_cause IS NULL)),
    CONSTRAINT impersonation_sessions_reason_length CHECK (char_length(reason) BETWEEN 5 AND 500),
    CONSTRAINT impersonation_sessions_not_self CHECK (admin_user_id <> member_user_id)
);

-- The reason is shown to the member in their history and to Admins in the portal. It is never written to
-- a log line or an audit detail, because it can describe the member's finances.
COMMENT ON COLUMN wealth.impersonation_sessions.reason IS
    'Why the Admin needed to see the member''s data. Shown to the member; never logged.';

CREATE INDEX idx_impersonation_sessions_member ON wealth.impersonation_sessions (member_user_id, started_at DESC);
CREATE INDEX idx_impersonation_sessions_live ON wealth.impersonation_sessions (member_user_id) WHERE ended_at IS NULL;

CREATE TABLE wealth.audit_events (
    id                       UUID        PRIMARY KEY,
    occurred_at              TIMESTAMPTZ NOT NULL,
    actor_user_id            UUID        REFERENCES wealth.users (id) ON DELETE SET NULL,
    subject_user_id          UUID        REFERENCES wealth.users (id) ON DELETE SET NULL,
    type                     TEXT        NOT NULL,
    impersonation_session_id UUID        REFERENCES wealth.impersonation_sessions (id) ON DELETE SET NULL,
    http_method              TEXT,
    path_template            TEXT,
    outcome_status           INTEGER,
    detail                   JSONB       NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT audit_events_type_is_known CHECK (type IN (
        'BOOTSTRAP_PROMOTION', 'ADMIN_SIGN_IN', 'ADMIN_SIGN_IN_REFUSED', 'INVITATION_CREATED',
        'INVITATION_REVOKED', 'INVITATION_ACCEPTED', 'MEMBER_STATUS_CHANGED', 'MEMBER_PLAN_CHANGED',
        'MEMBER_ROLE_CHANGED', 'SETTING_CHANGED', 'SUPPORT_CONSENT_CHANGED', 'IMPERSONATION_STARTED',
        'IMPERSONATION_REQUEST', 'IMPERSONATION_ENDED'))
);

-- Append-only. The detail never holds a token, a request body, a query value, an impersonation reason
-- or a financial value; a request is recorded by its path template, such as /api/v1/assets/{assetId}.
COMMENT ON TABLE wealth.audit_events IS
    'Append-only record of membership, admin and support-access events. No tokens, reasons or financial data.';

CREATE INDEX idx_audit_events_occurred ON wealth.audit_events (occurred_at DESC);
CREATE INDEX idx_audit_events_subject ON wealth.audit_events (subject_user_id, occurred_at DESC);
CREATE INDEX idx_audit_events_session ON wealth.audit_events (impersonation_session_id)
    WHERE impersonation_session_id IS NOT NULL;
