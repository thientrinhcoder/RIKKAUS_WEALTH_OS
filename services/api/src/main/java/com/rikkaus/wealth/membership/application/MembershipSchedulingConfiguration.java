package com.rikkaus.wealth.membership.application;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Turns on the one scheduled job this slice owns: closing support sessions past their expiry. The
 * integration tests switch it off and run the sweep themselves, so a tick never races a test's clock.
 */
@Configuration
@ConditionalOnProperty(name = "rikkaus.membership.expiry-sweep.enabled", havingValue = "true", matchIfMissing = true)
@EnableScheduling
class MembershipSchedulingConfiguration {}
