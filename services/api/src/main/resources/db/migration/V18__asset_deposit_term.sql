-- The deposit term of a term deposit: how many months it runs and the date it matures. Both are
-- optional instrument fields, entered by the user and stored as sent.
--
-- The two are kept separately on purpose. A deposit is sold as a term in months, but the date printed
-- on the passbook is the one that decides when the money is free, and it is not always the start date
-- plus the term: a maturity that falls on a holiday moves, and a bank may count a month as 30 days.
-- The form proposes start date plus term as the maturity, and the user's own maturity date wins when
-- they correct it. Nothing here derives one from the other, so a term of 12 months with a maturity six
-- months after the deposit is stored exactly as the user stated it.
--
-- As in V14, every rule lands twice: bean validation refuses it at the API boundary with a named
-- field, and a check constraint refuses it for any caller that is not the API.

ALTER TABLE wealth.assets
    ADD COLUMN term_months   INTEGER,
    ADD COLUMN maturity_date DATE;

-- One month to fifty years. A term of zero is a demand deposit, which is a bank account, and a term
-- above fifty years is a data-entry error rather than a product a pilot user holds.
ALTER TABLE wealth.assets
    ADD CONSTRAINT assets_term_months_is_bounded
        CHECK (term_months IS NULL OR (term_months >= 1 AND term_months <= 600));

-- A deposit cannot mature before it was made. The maturity may be in the future, which is the
-- ordinary case; unlike the purchase date it is not judged against today.
ALTER TABLE wealth.assets
    ADD CONSTRAINT assets_maturity_follows_purchase
        CHECK (maturity_date IS NULL OR purchase_date IS NULL OR maturity_date >= purchase_date);

-- Only a term deposit carries a term. The Product Owner chose this for issue #227: the field answers
-- "thời gian gửi", which is a question about deposits alone.
ALTER TABLE wealth.assets
    ADD CONSTRAINT assets_deposit_term_suits_the_category
        CHECK (
            (term_months IS NULL AND maturity_date IS NULL)
            OR category = 'TERM_DEPOSIT'
        );

COMMENT ON COLUMN wealth.assets.term_months IS
    'Deposit term in months, as the user stated it. TERM_DEPOSIT only. Nothing is accrued or projected from it.';

COMMENT ON COLUMN wealth.assets.maturity_date IS
    'The date the deposit matures, as the user stated it. TERM_DEPOSIT only. Not derived from term_months on the server.';
