package com.rikkaus.wealth.identity.application;

import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Who becomes the first Admin of an environment: {@code RIKKAUS_BOOTSTRAP_ADMIN_EMAILS}.
 *
 * <p>Comma-separated and compared case-insensitively. <strong>Empty promotes nobody</strong>, and empty is
 * the base configuration's default, so an environment that forgets the variable fails closed. The list only
 * ever promotes: removing an address from it demotes nobody, because demotion is a decision for the admin
 * portal and its audit trail, not a side effect of an environment variable.
 *
 * <p>The addresses live in runtime configuration only — never in code, migrations, tests or committed
 * documentation.
 */
@ConfigurationProperties("rikkaus.membership")
public record BootstrapAdminProperties(String bootstrapAdminEmails) {

    /** The parsed list, lower-cased. */
    public Set<String> addresses() {
        if (bootstrapAdminEmails == null) {
            return Set.of();
        }
        return Arrays.stream(bootstrapAdminEmails.split(","))
                .map(address -> address.trim().toLowerCase(Locale.ROOT))
                .filter(address -> !address.isEmpty())
                .collect(Collectors.toUnmodifiableSet());
    }

    public boolean matches(String email) {
        return email != null && addresses().contains(email.trim().toLowerCase(Locale.ROOT));
    }
}
