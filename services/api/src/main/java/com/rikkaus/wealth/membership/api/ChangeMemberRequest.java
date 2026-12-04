package com.rikkaus.wealth.membership.api;

import com.rikkaus.wealth.shared.account.AccountPlan;
import com.rikkaus.wealth.shared.account.AccountRole;
import com.rikkaus.wealth.shared.account.AccountStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import org.jspecify.annotations.Nullable;

/** A partial change to a member. Omitted fields are left as they are. */
@Schema(description = "Changes a member's status, plan or role. Omitted fields are left unchanged.")
public record ChangeMemberRequest(
        @Schema(example = "SUSPENDED") @Nullable AccountStatus status,
        @Schema(example = "PAID") @Nullable AccountPlan plan,
        @Schema(example = "ADMIN") @Nullable AccountRole role) {}
