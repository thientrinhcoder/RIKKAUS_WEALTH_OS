package com.rikkaus.wealth.membership;

import static org.assertj.core.api.Assertions.assertThat;

import com.rikkaus.wealth.support.MembershipIntegrationTest;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import tools.jackson.databind.JsonNode;

/** Members, invitations and audit reading through the admin API. */
class AdminMembersApiIT extends MembershipIntegrationTest {

    @Test
    void listsSearchesAndFiltersMembers() {
        Admin admin = signInAdmin();
        Member free = signInMember("FREE", true);
        Member paid = signInMember("PAID", false);

        JsonNode byEmail =
                json(get("/api/v1/admin/members?q=" + free.email().toUpperCase(), admin.adminToken()));
        assertThat(byEmail.isArray()).isTrue();
        assertThat(byEmail.size()).isEqualTo(1);
        JsonNode found = byEmail.get(0);
        assertThat(found.get("id").asString()).isEqualTo(free.id().toString());
        assertThat(found.get("role").asString()).isEqualTo("MEMBER");
        assertThat(found.get("status").asString()).isEqualTo("ACTIVE");
        assertThat(found.get("plan").asString()).isEqualTo("FREE");
        assertThat(found.get("supportAccessConsent").asBoolean()).isTrue();
        assertThat(found.has("joinedAt")).isTrue();
        assertThat(found.has("lastSignedInAt")).isTrue();

        JsonNode paidOnly =
                json(get("/api/v1/admin/members?plan=PAID&role=MEMBER&status=ACTIVE", admin.adminToken()));
        assertThat(paidOnly.valueStream().map(m -> m.get("plan").asString())).containsOnly("PAID");
        assertThat(paidOnly.valueStream().map(m -> m.get("id").asString()))
                .contains(paid.id().toString())
                .doesNotContain(free.id().toString());

        JsonNode one = json(get("/api/v1/admin/members/" + paid.id(), admin.adminToken()));
        assertThat(one.get("supportAccessConsent").asBoolean()).isFalse();
        assertProblem(get("/api/v1/admin/members/" + UUID.randomUUID(), admin.adminToken()), 404, "not-found");
        assertProblem(get("/api/v1/admin/members?status=LOST", admin.adminToken()), 400, "malformed-request");
    }

    @Test
    void invitesRefusesDuplicatesAndRevokes() {
        Admin admin = signInAdmin();
        Member existing = signInMember("FREE", true);
        String email = uniqueEmail("tran.thu.ha");

        ResponseEntity<String> created =
                post("/api/v1/admin/invitations", admin.adminToken(), Map.of("email", email, "plan", "PAID"));
        assertThat(created.getStatusCode().value()).as(created.getBody()).isEqualTo(201);
        JsonNode invitation = json(created);
        assertThat(invitation.get("status").asString()).isEqualTo("PENDING");
        assertThat(invitation.get("plan").asString()).isEqualTo("PAID");
        assertThat(invitation.get("email").asString()).isEqualTo(email);
        assertThat(invitation.get("invitedBy").asString()).isEqualTo("Nguyễn Minh Anh");
        assertThat(invitation.get("acceptedAt").isNull()).isTrue();
        UUID invitationId = UUID.fromString(invitation.get("id").asString());

        assertProblem(
                post("/api/v1/admin/invitations", admin.adminToken(), Map.of("email", email.toUpperCase(), "plan", "FREE")),
                409,
                "invitation-exists");
        assertProblem(
                post("/api/v1/admin/invitations", admin.adminToken(), Map.of("email", existing.email(), "plan", "FREE")),
                409,
                "member-exists");
        // Two creates for one address at the same moment: one wins, the other is the same 409, never a 500.
        String raced = uniqueEmail("dong.thoi");
        var first =
                java.util.concurrent.CompletableFuture.supplyAsync(
                        () -> post("/api/v1/admin/invitations", admin.adminToken(), Map.of("email", raced, "plan", "FREE")));
        var second =
                java.util.concurrent.CompletableFuture.supplyAsync(
                        () -> post("/api/v1/admin/invitations", admin.adminToken(), Map.of("email", raced, "plan", "FREE")));
        assertThat(java.util.List.of(first.join(), second.join()).stream().map(r -> r.getStatusCode().value()))
                .containsAnyOf(201)
                .doesNotContain(500);
        assertProblem(
                post("/api/v1/admin/invitations", admin.adminToken(), Map.of("email", "khong-phai-email", "plan", "FREE")),
                400,
                "validation-failed");

        JsonNode pending = json(get("/api/v1/admin/invitations?status=PENDING", admin.adminToken()));
        assertThat(pending.valueStream().map(i -> i.get("id").asString())).contains(invitationId.toString());

        assertThat(
                        exchange(HttpMethod.DELETE, "/api/v1/admin/invitations/" + invitationId, admin.adminToken(), null)
                                .getStatusCode()
                                .value())
                .isEqualTo(204);
        assertThat(
                        jdbc.queryForObject(
                                "SELECT status FROM wealth.invitations WHERE id = ?", String.class, invitationId))
                .isEqualTo("REVOKED");
        assertProblem(
                exchange(HttpMethod.DELETE, "/api/v1/admin/invitations/" + UUID.randomUUID(), admin.adminToken(), null),
                404,
                "not-found");
        // A revoked invitation no longer lets the address in.
        assertProblem(googleSignIn(identity(uniqueSubject(), email, true)), 403, "invitation-required");

        UUID acceptedInvitation =
                jdbc.queryForObject(
                        "SELECT id FROM wealth.invitations WHERE accepted_user_id = ?", UUID.class, existing.id());
        assertProblem(
                exchange(HttpMethod.DELETE, "/api/v1/admin/invitations/" + acceptedInvitation, admin.adminToken(), null),
                409,
                "invitation-already-accepted");

        Integer audits =
                jdbc.queryForObject(
                        "SELECT count(*) FROM wealth.audit_events WHERE actor_user_id = ? "
                                + "AND type IN ('INVITATION_CREATED', 'INVITATION_REVOKED')",
                        Integer.class,
                        admin.id());
        // Two creates (the first address and the race winner) and one revocation.
        assertThat(audits).isEqualTo(3);
    }

    @Test
    void suspendsReactivatesAndChangesPlanAndRoleWithAnAuditRowEach() {
        Admin admin = signInAdmin();
        Member member = signInMember("FREE", true);
        String path = "/api/v1/admin/members/" + member.id();

        JsonNode suspended = json(exchange(HttpMethod.PATCH, path, admin.adminToken(), Map.of("status", "SUSPENDED")));
        assertThat(suspended.get("status").asString()).isEqualTo("SUSPENDED");
        JsonNode reactivated = json(exchange(HttpMethod.PATCH, path, admin.adminToken(), Map.of("status", "ACTIVE")));
        assertThat(reactivated.get("status").asString()).isEqualTo("ACTIVE");
        JsonNode paid = json(exchange(HttpMethod.PATCH, path, admin.adminToken(), Map.of("plan", "PAID")));
        assertThat(paid.get("plan").asString()).isEqualTo("PAID");
        JsonNode promoted = json(exchange(HttpMethod.PATCH, path, admin.adminToken(), Map.of("role", "ADMIN")));
        assertThat(promoted.get("role").asString()).isEqualTo("ADMIN");

        assertThat(auditCount("MEMBER_STATUS_CHANGED", member.id())).isEqualTo(2);
        assertThat(auditCount("MEMBER_PLAN_CHANGED", member.id())).isEqualTo(1);
        assertThat(auditCount("MEMBER_ROLE_CHANGED", member.id())).isEqualTo(1);

        JsonNode audit =
                json(get("/api/v1/admin/audit-events?memberId=" + member.id() + "&type=MEMBER_STATUS_CHANGED", admin.adminToken()));
        assertThat(audit.get("totalItems").asInt()).isEqualTo(2);
        JsonNode event = audit.get("items").get(0);
        assertThat(event.get("actor").get("id").asString()).isEqualTo(admin.id().toString());
        assertThat(event.get("subject").get("id").asString()).isEqualTo(member.id().toString());
        assertThat(event.has("occurredAt")).isTrue();
        assertThat(audit.get("page").asInt()).isZero();
        assertThat(audit.get("size").asInt()).isEqualTo(50);
        assertProblem(get("/api/v1/admin/audit-events?size=201", admin.adminToken()), 400, "validation-failed");
        assertProblem(get("/api/v1/admin/audit-events?page=-1", admin.adminToken()), 400, "validation-failed");
        assertProblem(exchange(HttpMethod.PATCH, path, admin.adminToken(), Map.of("plan", "GOLD")), 400, "malformed-request");
    }

    @Test
    void anAdminCannotSuspendOrDemoteThemselvesButMayChangeTheirOwnPlan() {
        Admin admin = signInAdmin();
        String self = "/api/v1/admin/members/" + admin.id();

        assertProblem(exchange(HttpMethod.PATCH, self, admin.adminToken(), Map.of("status", "SUSPENDED")), 409, "admin-self-change");
        assertProblem(exchange(HttpMethod.PATCH, self, admin.adminToken(), Map.of("role", "MEMBER")), 409, "admin-self-change");
        assertThat(exchange(HttpMethod.PATCH, self, admin.adminToken(), Map.of("plan", "PAID")).getStatusCode().value())
                .isEqualTo(200);
    }

    /**
     * With the self-change rule, the last active Admin can only be removed by a race: two Admins demoting
     * each other at once. The test holds the lock the service takes on the active-admin rows, sends both
     * demotions so both pass the security filter and queue on that lock, then releases it. Whichever runs
     * second must see that its target is now the last active Admin.
     */
    @Test
    void twoAdminsDemotingEachOtherAtOnceLeaveOneActiveAdmin() throws Exception {
        Admin first = signInAdmin();
        Admin second = signInAdmin();
        jdbc.update(
                "UPDATE wealth.users SET role = 'MEMBER' WHERE role = 'ADMIN' AND id NOT IN (?, ?)",
                first.id(),
                second.id());

        java.util.List<ResponseEntity<String>> responses;
        try (java.sql.Connection lock = jdbc.getDataSource().getConnection()) {
            lock.setAutoCommit(false);
            try (java.sql.Statement statement = lock.createStatement()) {
                statement.execute(
                        "SELECT id FROM wealth.users WHERE role = 'ADMIN' AND status = 'ACTIVE' FOR UPDATE");
            }
            var demoteSecond =
                    java.util.concurrent.CompletableFuture.supplyAsync(
                            () -> exchange(HttpMethod.PATCH, "/api/v1/admin/members/" + second.id(), first.adminToken(), Map.of("role", "MEMBER")));
            var demoteFirst =
                    java.util.concurrent.CompletableFuture.supplyAsync(
                            () -> exchange(HttpMethod.PATCH, "/api/v1/admin/members/" + first.id(), second.adminToken(), Map.of("role", "MEMBER")));
            // Both requests must be past the filter and waiting on the lock before it is released.
            Thread.sleep(1500);
            lock.commit();
            responses = java.util.List.of(demoteSecond.get(), demoteFirst.get());
        }

        assertThat(responses.stream().map(r -> r.getStatusCode().value())).containsExactlyInAnyOrder(200, 409);
        ResponseEntity<String> refused =
                responses.stream().filter(r -> r.getStatusCode().value() == 409).findFirst().orElseThrow();
        assertProblem(refused, 409, "last-admin");
        assertThat(
                        jdbc.queryForObject(
                                "SELECT count(*) FROM wealth.users WHERE role = 'ADMIN' AND status = 'ACTIVE'",
                                Integer.class))
                .isEqualTo(1);
    }
}
