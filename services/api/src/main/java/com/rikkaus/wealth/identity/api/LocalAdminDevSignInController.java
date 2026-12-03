package com.rikkaus.wealth.identity.api;

import com.rikkaus.wealth.identity.application.AdminSignInService;
import com.rikkaus.wealth.identity.application.LocalDevSignInService;
import com.rikkaus.wealth.shared.api.ApiPaths;
import io.swagger.v3.oas.annotations.Hidden;
import jakarta.validation.Valid;
import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * {@code POST /api/v1/auth/admin/dev-sign-in}: the {@code local}-profile stand-in for the admin gate's
 * Google step. Same rules otherwise: a non-admin gets 404 and the attempt is recorded. Hidden from every
 * OpenAPI document and never registered outside that profile.
 */
@Hidden
@Profile("local")
@RestController
@RequestMapping(ApiPaths.V1 + "/auth/admin")
class LocalAdminDevSignInController {

    private final AdminSignInService adminSignIn;
    private final LocalDevSignInService devSignIn;

    LocalAdminDevSignInController(AdminSignInService adminSignIn, LocalDevSignInService devSignIn) {
        this.adminSignIn = adminSignIn;
        this.devSignIn = devSignIn;
    }

    @PostMapping("/dev-sign-in")
    AdminSessionResponse signIn(@Valid @RequestBody AdminDevSignInRequest request) {
        return AdminSessionResponse.of(adminSignIn.signInForLocalDevelopment(devSignIn.findAccount(request.email())));
    }
}
