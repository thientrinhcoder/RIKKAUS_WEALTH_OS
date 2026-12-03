package com.rikkaus.wealth.membership.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * One answer a member gave to "may the Rikkaus team view my data, read-only, to help me?".
 *
 * <p>Append-only: a change of mind is a new row, so the history of what the member allowed, and when, is
 * never rewritten. The current answer is the latest row; a member with no row has not consented.
 */
@Entity
@Table(name = "support_access_consents", schema = "wealth")
public class SupportAccessConsent {

    @Id
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false, updatable = false)
    private boolean granted;

    @Column(name = "recorded_at", nullable = false, updatable = false)
    private Instant recordedAt;

    @Column(nullable = false, updatable = false)
    private String source;

    /** Required by JPA. Not for application use. */
    protected SupportAccessConsent() {}

    public static SupportAccessConsent record(UUID userId, boolean granted, String source, Instant now) {
        SupportAccessConsent consent = new SupportAccessConsent();
        consent.id = UUID.randomUUID();
        consent.userId = userId;
        consent.granted = granted;
        consent.recordedAt = now;
        consent.source = source;
        return consent;
    }

    public boolean isGranted() {
        return granted;
    }

    public Instant getRecordedAt() {
        return recordedAt;
    }
}
