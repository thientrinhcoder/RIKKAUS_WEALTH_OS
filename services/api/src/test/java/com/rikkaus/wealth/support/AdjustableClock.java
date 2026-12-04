package com.rikkaus.wealth.support;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

/**
 * The application clock in every integration test: real time plus an offset a test can move forward.
 *
 * <p>Expiry rules — the 15-minute admin session, the 30-minute impersonation session — are judged against
 * the injected {@link Clock}, so a test proves them by advancing this clock instead of sleeping. A single
 * {@code @Primary @Component} for the same reason as {@link StubGoogleIdentityProvider}: one bean on the
 * test classpath keeps the whole suite on one cached application context. Tests that move it must call
 * {@link #reset()} afterwards.
 */
@Component
@Primary
public class AdjustableClock extends Clock {

    private volatile Duration offset = Duration.ZERO;

    public void advance(Duration by) {
        offset = offset.plus(by);
    }

    public void reset() {
        offset = Duration.ZERO;
    }

    @Override
    public ZoneId getZone() {
        return ZoneOffset.UTC;
    }

    @Override
    public Clock withZone(ZoneId zone) {
        return this;
    }

    @Override
    public Instant instant() {
        return Instant.now().plus(offset);
    }
}
