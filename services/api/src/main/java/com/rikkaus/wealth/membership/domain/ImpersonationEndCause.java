package com.rikkaus.wealth.membership.domain;

/** Why a support session ended. Shown to the member in their history. */
public enum ImpersonationEndCause {
    /** The Admin pressed "Thoát". */
    EXITED,
    /** Thirty minutes passed. */
    EXPIRED,
    /** The member withdrew consent. */
    CONSENT_WITHDRAWN,
    /** The member was suspended. */
    REVOKED
}
