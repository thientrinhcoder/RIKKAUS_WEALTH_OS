-- A USD liability carries its own USD/VND rate and the date the user states it took effect, the
-- pair the accepted liability design labels "Tỷ giá USD/VND" and "Ngày tỷ giá". The wealth snapshot
-- converts each USD liability at this rate instead of the rate declared in wealth.user_settings.
--
-- Same shape and precision as the rate snapshot on wealth.asset_valuations (V6): NUMERIC(19, 6) for
-- the rate, a plain DATE for the user's effective date, both or neither, and never on a VND row.

ALTER TABLE wealth.liabilities
    ADD COLUMN usd_to_vnd_rate     NUMERIC(19, 6),
    ADD COLUMN rate_effective_date DATE;

-- Existing USD rows were converted with their owner's declared settings rate until now. Copying that
-- rate onto them keeps every snapshot total exactly what it was the moment before this migration.
-- A USD row whose owner never declared a rate stays without one: it was unconverted before and is
-- still unconverted, and the API asks for a rate on that liability's next edit. No rate is invented.
UPDATE wealth.liabilities AS l
   SET usd_to_vnd_rate     = s.usd_to_vnd_rate,
       rate_effective_date = s.rate_effective_date
  FROM wealth.user_settings AS s
 WHERE s.user_id = l.user_id
   AND l.currency = 'USD'
   AND s.usd_to_vnd_rate IS NOT NULL;

ALTER TABLE wealth.liabilities
    ADD CONSTRAINT liabilities_rate_is_positive
        CHECK (usd_to_vnd_rate IS NULL OR usd_to_vnd_rate > 0),

    -- Both or neither. A rate with no date cannot be reconciled later, and a date with no rate
    -- describes nothing.
    ADD CONSTRAINT liabilities_rate_is_complete
        CHECK (
            (usd_to_vnd_rate IS NULL AND rate_effective_date IS NULL)
            OR (usd_to_vnd_rate IS NOT NULL AND rate_effective_date IS NOT NULL)
        ),

    -- A VND liability has nothing to convert; a rate stored beside it is a figure some later report
    -- might apply anyway.
    ADD CONSTRAINT liabilities_rate_only_for_usd
        CHECK (currency = 'USD' OR usd_to_vnd_rate IS NULL);

-- "Required for USD" is enforced at the API and deliberately not here: a USD row whose owner had no
-- settings rate to copy above must stay valid until the user edits it.
COMMENT ON COLUMN wealth.liabilities.usd_to_vnd_rate IS
    'VND for one USD, as the user entered it for this liability. USD rows only. NULL only on a USD row created before rates were per liability whose owner had declared no rate.';

COMMENT ON COLUMN wealth.liabilities.rate_effective_date IS
    'The date the user states that rate took effect. Moves with usd_to_vnd_rate: both or neither.';
