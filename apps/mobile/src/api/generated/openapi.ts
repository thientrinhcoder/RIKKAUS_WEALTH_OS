/**
 * Generated from services/api/openapi/openapi.json by scripts/generate-api-contract.mjs.
 * Do not edit: run `npm run api:generate` after the contract changes.
 */
export interface paths {
    "/api/v1/settings/exchange-rate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the reporting currency and the declared USD/VND rate
         * @description Returns VND as the fixed reporting currency together with the rate the user declared, the date they declared it effective, and when the server stored that declaration. The three rate fields are null until a rate has been declared; that is the rate-needed state, not an error.
         */
        get: operations["read"];
        /**
         * Declare the USD/VND exchange rate
         * @description Stores the rate and the date the user says it took effect, and stamps the server's own record of when it was stored. The effective date must not be in the future; it is judged as a Vietnamese civil date, not a UTC one.
         */
        put: operations["declare"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the personal profile
         * @description Returns the signed-in user's identifier, their verified Google email, and the display name they chose — or the Google one if they never changed it.
         */
        get: operations["read_1"];
        /**
         * Change the display name
         * @description Stores the name the user chose. It is kept apart from the name Google reports, so a later sign-in refreshes the Google value without reverting this one. The email is not editable: it comes from the verified identity token.
         */
        put: operations["update"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/me/support-access/consent": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Grant or withdraw support-access consent
         * @description Withdrawing ends any live support session immediately. Refused during a support session.
         */
        put: operations["changeConsent"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/liabilities/{liabilityId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read one liability
         * @description Returns the liability when the signed-in user owns it. An identifier belonging to another user answers not-found with the same body a missing identifier produces.
         */
        get: operations["read_2"];
        /**
         * Replace a liability's editable fields
         * @description Replaces every field except the category, which is chosen once when the liability is created. An omitted optional field is cleared, because this is a replacement rather than a patch: omitting collateralAssetId unlinks the collateral. The same rules as creation apply, and the collateral is re-checked against the signed-in user.
         */
        put: operations["replace"];
        post?: never;
        /**
         * Remove a liability
         * @description Deletes the liability when the signed-in user owns it. Cash-flow entries linked to it are kept with linkedLiabilityId cleared, and while there is at least one the delete is refused with 409 linked-records, carrying the same impact GET .../deletion-impact returns, unless the request says confirm=true. A liability nothing refers to deletes without it. Nothing is recoverable afterwards. A second delete of the same identifier answers not-found, the same answer any unknown identifier gets. Two deletes that overlap give one 204 and not-found to the rest rather than a server error. The pledged asset, if any, is untouched.
         */
        delete: operations["delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/goals/{goalId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read one goal
         * @description Returns the goal when the signed-in user owns it. An identifier belonging to another user answers not-found with the same body a missing identifier produces, so the response cannot be used to discover which identifiers exist.
         */
        get: operations["read_3"];
        /**
         * Replace a goal
         * @description Replaces every user-entered field of the goal, the type included. An omitted optional field is cleared, because this is a replacement rather than a patch; an omitted allocated amount becomes 0.00. A target date that differs from the stored one must be after today; keeping the stored date is always allowed, so a goal whose date has passed can still be edited.
         */
        put: operations["replace_1"];
        post?: never;
        /**
         * Remove a goal
         * @description Deletes the goal when the signed-in user owns it. Asset, liability and cash-flow records are untouched, as the accepted design's confirmation dialog states, so there is no linked-record confirmation. Nothing is recoverable afterwards. A second delete of the same identifier answers not-found, the same answer any unknown identifier gets; two deletes that overlap give one 204 and not-found to the rest rather than a server error.
         */
        delete: operations["delete_1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/cash-flow-entries/{entryId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read one cash-flow entry
         * @description Returns the entry when the signed-in user owns it. An identifier belonging to another user answers not-found with the same body a missing identifier produces, so the response cannot be used to discover which identifiers exist.
         */
        get: operations["read_4"];
        /**
         * Replace a cash-flow entry
         * @description Replaces every field of the entry with the body, which is the same shape as the create body. An omitted optional member — recurrence, endDate, linkedAssetId, linkedLiabilityId, notes — is cleared, because this is a replacement rather than a patch. Nothing is frozen after creation: the type, category and amount may all change.
         */
        put: operations["replace_2"];
        post?: never;
        /**
         * Remove a cash-flow entry
         * @description Deletes the entry when the signed-in user owns it. Nothing refers to an entry, so there is never a linked-record confirmation; GET .../deletion-impact names the computed views that stop including it. Nothing is recoverable afterwards. A second delete of the same identifier answers not-found, the same answer any unknown identifier gets. Two deletes that overlap, which is what a double-tapped confirm button produces, give one 204 and not-found to the rest rather than a server error.
         */
        delete: operations["delete_2"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/assets/{assetId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read one asset
         * @description Returns the asset when the signed-in user owns it. An identifier belonging to another user answers not-found with the same body a missing identifier produces, so the response cannot be used to discover which identifiers exist.
         */
        get: operations["read_5"];
        /**
         * Replace an asset's editable metadata
         * @description Replaces the name, liquidity, the optional common fields and the four instrument fields. An omitted optional field is cleared, because this is a replacement rather than a patch, which is how a ticker recorded by mistake is removed. The instrument fields are judged against the asset's stored category, because the category is not editable here. The current value, its currency, the valuation date and the category are not editable here: a new value is recorded through POST /api/v1/assets/{assetId}/valuations and the asset follows it, and the category is chosen once when the asset is created.
         */
        put: operations["replaceMetadata"];
        post?: never;
        /**
         * Remove an asset
         * @description Deletes the asset and its valuation history when the signed-in user owns it. When a liability uses the asset as collateral or a cash-flow entry is linked to it, those records are kept with the reference cleared, and the delete is refused with 409 linked-records, carrying the same impact GET .../deletion-impact returns, unless the request says confirm=true. An asset nothing refers to deletes without it. Nothing is recoverable afterwards. A second delete of the same identifier answers not-found, the same answer any unknown identifier gets. Two deletes that overlap, which is what a double-tapped confirm button produces, give one 204 and not-found to the rest rather than a server error.
         */
        delete: operations["delete_3"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/settings/beta-all-access": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Turn beta all-access on or off
         * @description Takes effect on the next request. The change is recorded in the audit log.
         */
        put: operations["setBetaAllAccess"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/me/invitation-acceptance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Accept the invitation
         * @description Accepts the invitation shown on the welcome screen and records the member's answer to the support-access consent question, yes or no. Happens once; afterwards every member endpoint is reachable.
         */
        post: operations["accept"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/me/impersonation/end": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * End the current support session
         * @description Ends the session the impersonation token belongs to. The token stops working at once.
         */
        post: operations["end"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/liabilities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the signed-in user's liabilities
         * @description Returns every liability the viewer owns, soonest next payment first, those with no next payment date after them, and then by name. An empty catalog is an empty array and a 200, not a 404. Amounts are reported in each liability's own currency; a USD liability carries its own usdToVndRate and rateEffectiveDate, the rate the wealth snapshot converts it at. The optional q, category, currency and sort parameters narrow and reorder the catalog; without them the response is the whole catalog in the default order.
         */
        get: operations["list"];
        put?: never;
        /**
         * Add a liability to the catalog
         * @description Creates a liability owned by the signed-in user. Terms and schedule are recorded as stated and nothing is computed from them. The maturity date must not be before the start date, the next payment date must fall inside the term when the term is given, the recurring amount and frequency come as a pair, and a collateral must be an asset the signed-in user owns.
         */
        post: operations["create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/goals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the signed-in user's goals
         * @description Returns every goal the viewer owns, nearest target date first and then by name. An empty list is an empty array and a 200, not a 404. Every amount is in VND. No projection is included: completion, remaining amount, remaining time, required contribution and status arrive with issue #89. The optional q, type and sort parameters narrow and reorder the list; without them the response is every goal in the default order.
         */
        get: operations["list_1"];
        put?: never;
        /**
         * Create a goal
         * @description Creates a goal owned by the signed-in user from any of the seven templates. The target amount must be greater than zero, the allocated amount may not exceed it, and the target date must be after today as a Vietnamese civil date. The expected return is the user's own assumption, 0 to 30 percent, and is informational only.
         */
        post: operations["create_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/feedback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the signed-in user's feedback
         * @description Returns every piece of feedback the viewer has sent, newest first. Nobody else's feedback is ever included. An empty list is an empty array and a 200.
         */
        get: operations["listFeedback"];
        put?: never;
        /**
         * Send feedback from a screen
         * @description Stores the viewer's feedback against the screen it was sent from. The author is taken from the access token; an id, author or timestamp in the body is ignored. The message is stored as written and returned to its author only; it is never written to an application log.
         */
        post: operations["sendFeedback"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/cash-flow-entries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the signed-in user's cash-flow entries
         * @description Returns every income and expense entry the viewer owns, newest effective date first and then newest created first. An empty catalog is an empty array and a 200, not a 404. Amounts are reported in each entry's own currency; converting a USD entry to VND is the client's, using the rate from GET /api/v1/settings/exchange-rate. A recurring entry is one row, not one row per month: the dates it falls on are GET /api/v1/cash-flow-occurrences. The optional q, entryType, category, timing, recurrence, currency, effectiveFrom, effectiveTo and sort parameters narrow and reorder the catalog; without them the response is the whole catalog in the default order.
         */
        get: operations["list_2"];
        put?: never;
        /**
         * Add a cash-flow entry
         * @description Creates an income or expense entry owned by the signed-in user. The category must belong to the entry type. A one-time entry has an effective date and nothing else; a recurring one has a start date, a recurrence and an optional end date. Dates may be in the future: an expected entry is a legitimate one. An entry may link to one of the viewer's assets or one of their liabilities, never both; a linked record that is not the viewer's, or that does not exist, is refused with the same message either way.
         */
        post: operations["create_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Renew a session
         * @description Exchanges a refresh token for a new access token and a new refresh token. The presented token is single-use: presenting it again is treated as evidence that it leaked and revokes the whole session. A native client sends the token in the body. The web client sends no body token, the `rikkaus_refresh` cookie, and `X-Rikkaus-Client: web`; the rotated token comes back as a new cookie.
         */
        post: operations["renew"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign out
         * @description Revokes the session the refresh token belongs to. Returns 204 whether or not the token was still live, so the endpoint cannot be used to test whether a token is valid. The token comes from the body, or for the web client from the `rikkaus_refresh` cookie with `X-Rikkaus-Client: web`. Every 204 also expires the cookie.
         */
        post: operations["signOut"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/google": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Complete a Google sign-in and start a session
         * @description Exchanges an authorization code with Google using PKCE, creates the account on first sign-in, and returns an access token with a rotating refresh token. Google is the only identity provider; there is no password.
         */
        post: operations["signInWithGoogle"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/admin/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Close the admin session
         * @description Acknowledges sign-out. The admin token is stateless and short-lived, so the client discards it; nothing on the server outlives it.
         */
        post: operations["logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/admin/google": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Open an admin session
         * @description Exchanges a Google authorization code obtained with `prompt=login` and `max_age=0` for a 15-minute admin token. The Google sign-in must be at most 5 minutes old. Anyone who is not an active Admin gets 404, exactly like an unknown path.
         */
        post: operations["signInWithGoogle_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/assets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the signed-in user's assets
         * @description Returns every asset the viewer owns, newest valuation date first and then by name, so the catalog's order is the server's rather than the database's incidental one. An empty catalog is an empty array and a 200, not a 404. Values are reported in each asset's own currency; converting a USD holding to VND is the client's, using the rate from GET /api/v1/settings/exchange-rate. The optional q, category, currency, liquidity and sort parameters narrow and reorder the catalog; without them the response is the whole catalog in the default order.
         */
        get: operations["list_3"];
        put?: never;
        /**
         * Add an asset to the catalog
         * @description Creates an asset owned by the signed-in user, and the first record of its valuation history with the same value, currency, date and optional rate snapshot. All prices are manually entered; there is no market-price integration in MVP 1A. The valuation date must not be in the future and a purchase date must not be later than it, both judged as Vietnamese civil dates. A later value is recorded through POST /api/v1/assets/{assetId}/valuations, never by editing this one. The four instrument fields are optional everywhere they are accepted, and sending none of them is valid for every category. A symbol, a cost per unit or a current price per unit is accepted only for LISTED_SECURITIES, BOND, INVESTMENT_FUND and OTHER_ASSET; an interest rate only for BOND, TERM_DEPOSIT and OTHER_ASSET. currentValue is never derived from a quantity and a unit price, and a request where their product differs from it is stored as sent.
         */
        post: operations["create_3"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/assets/{assetId}/valuations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List an asset's valuation history
         * @description Returns every valuation ever recorded for the asset, newest first: latest effective date, and between two records on one date the later recorded. Exactly one record is marked current, and it is the one the asset's currentValue, currency and valuationDate are taken from. Values are in the asset's own currency with the rate the user applied; converting to VND is the client's. An asset always has at least one record, written when it was created.
         */
        get: operations["list_4"];
        put?: never;
        /**
         * Record a valuation
         * @description Appends a record to the asset's history. Nothing already recorded changes. When the new record's effective date is on or after the current record's, the asset's currentValue, currency and valuationDate become this record's in the same transaction and the response marks it current; a record dated earlier is kept as history and marks nothing. Two records on one date are a correction and its original, and the later recorded is current. To correct an earlier record, send its identifier in correctsValuationId with the reason in note; the original stays readable. The currency must be the asset's. A USD record may carry the USD/VND rate the user applied and its date, both or neither; a VND record carries neither.
         */
        post: operations["record"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/members/{memberId}/impersonation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start a read-only support session
         * @description Issues a token of at most 30 minutes that reads the member's data and refuses every write. Needs the member's consent and an active member other than the Admin. Every request made with the token is recorded, and the member sees the session and the reason in their history.
         */
        post: operations["start"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/invitations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List invitations
         * @description Newest first, optionally filtered by status.
         */
        get: operations["list_5"];
        put?: never;
        /**
         * Invite an email address
         * @description At most one pending invitation per address, and never for an address that already has an account.
         */
        post: operations["create_4"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/onboarding": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the guided-onboarding checklist
         * @description Returns the seven onboarding steps in backbone order, each done or not according to the user's own records at this moment, together with the step the user last viewed and whether they completed or dismissed the flow. A user who has recorded no progress reads as step 1, in progress; reading never creates progress.
         */
        get: operations["read_6"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Record progress through the guided onboarding
         * @description Records any of: the step the user is viewing, that they reviewed their first dashboard, and that they completed, dismissed or reopened the flow. Members left out or null are unchanged; an empty body changes nothing and returns the checklist. Whether the other six steps are done cannot be written: it is read from the user's records.
         */
        patch: operations["recordProgress"];
        trace?: never;
    };
    "/api/v1/admin/members/{memberId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a member */
        get: operations["get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Change a member's status, plan or role
         * @description Each changed field is recorded in the audit log. Suspending revokes the member's refresh tokens and ends any live support session. An Admin cannot suspend or demote themselves, and the last active Admin cannot be suspended or demoted.
         */
        patch: operations["change"];
        trace?: never;
    };
    "/api/v1/wealth-snapshot": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Summarise the signed-in user's assets, liabilities and net worth
         * @description Every amount is in VND. A USD asset is converted with the rate the user has declared in settings, returned with its effective date in exchangeRate; a USD liability is converted at its own usdToVndRate, returned on its liabilities row. Each line is converted on its own, rounded half-up to whole dong. totalAssets sums every asset's latest value, totalLiabilities every outstanding balance, netWorth is their difference, debtToAssetRatio is liabilities over assets as a six-decimal fraction, liquidAssets sums the assets marked HIGH. Without a rate a USD line keeps its original amount and its VND figure is null; every total containing it has a null amountVnd, the sum of what is known in knownAmountVnd and the count left out in excludedRecordCount; netWorth and debtToAssetRatio are null and complete is false. Nothing unavailable is ever reported as zero. debtToAssetRatio is also null when total assets are zero. assetsByCategory and assetsByLiquidity group the asset lines; largestAssets is the first five converted asset lines. upcomingLiabilityDues lists every next payment and maturity date on or before asOfDate + 30 days, past ones marked overdue. lastDataUpdate is the newest of sourceDates. Every total equals the sum of the lines returned. A user with no record gets the same structure with zeros and empty arrays. Nothing is stored.
         */
        get: operations["snapshot"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/wealth-snapshot/insights": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Judge the six insight rules over the signed-in user's wealth snapshot
         * @description Always six insights, in a fixed order. CATEGORY_CONCENTRATION is the largest asset category over total assets; DEBT_TO_ASSET_RATIO is total liabilities over total assets; LOW_LIQUIDITY_SHARE is the assets marked HIGH (kpis.liquidAssets) over total assets, ATTENTION below its minimum, each a six-decimal fraction rounded HALF_UP from the same VND totals GET /api/v1/wealth-snapshot returns. UPCOMING_LIABILITY_DUE is the days from asOfDate to the nearest next payment or maturity date, negative when overdue. STALE_VALUATION is the age in days of the oldest asset valuation; STALE_EXCHANGE_RATE the age of the declared rate's effective date. An insight is ATTENTION when its observed value compares with its threshold as threshold.comparison says, a value equal to its threshold being OK. Thresholds are system reference values configured centrally and returned in thresholds, so a result can be reproduced. An insight that cannot be observed — no asset, no liability, no due date, no declared rate where one is needed, total assets of zero — is UNAVAILABLE with observed null and unavailableReason set; nothing unavailable is reported as zero. A user with no record gets six UNAVAILABLE insights. Computed on every read; nothing is stored. No Vietnamese text is published: the client maps every constant to its copy.
         */
        get: operations["readWealthSnapshotInsights"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/meta": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Report which build of the API the caller is talking to
         * @description Unauthenticated by design. Exposes the application name, the API version, the build version and the current server time in UTC, and nothing else. The build timestamp is deliberately withheld.
         */
        get: operations["meta"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/me/support-access": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read support-access consent and any live session */
        get: operations["read_7"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/me/support-access/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List support sessions on this member
         * @description Newest first, including any live one.
         */
        get: operations["history"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/liabilities/{liabilityId}/deletion-impact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Preview what deleting a liability would do
         * @description Reads, without changing anything, what DELETE /api/v1/liabilities/{liabilityId} would do now: the cash-flow entries that would lose their link to it (listed). confirmationRequired is true when there is at least one. The pledged asset is never affected. The same not-found as GET answers another user's liability.
         */
        get: operations["deletionImpact"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/goals/{goalId}/deletion-impact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Preview what deleting a goal would do
         * @description Reads, without changing anything, what DELETE /api/v1/goals/{goalId} would do: nothing beyond the goal. No record refers to a goal, so both lists are empty and confirmationRequired is false. The same not-found as GET answers another user's goal.
         */
        get: operations["deletionImpact_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/goal-templates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the seven goal templates
         * @description Returns every template with the defaults the accepted design suggests for a new goal of that type: an expected annual return, a horizon in months, and which amount the form should prefill from figures the client already holds. Every value is a suggestion the user may change. The list is fixed and identical for every user.
         */
        get: operations["list_6"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/goal-projections": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Project every goal of the signed-in user
         * @description One projection per goal the viewer owns, in the goal list's default order: nearest target date first, then by name. An empty array when there are no goals. Computed on every read from the goal as it is stored now and today's date in Asia/Ho_Chi_Minh, and never stored, so an edit to the goal shows in the next read and the same goal on the same day gives the same bytes. The projected amount at the target date is the future value of the allocated amount plus the future value of a level monthly contribution, compounded monthly at one twelfth of the user's expected annual return, with contributions at the end of each month; the required contribution solves the same equation for the target and is rounded up to a whole 1,000 VND; the status compares the planned contribution with it against the configured system reference thresholds. An output that cannot be derived is null, never 0, and its reason is in unavailableReasons. The expected return is the user's assumption and is never presented as guaranteed.
         */
        get: operations["listGoalProjections"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/goal-projections/{goalId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Project one of the signed-in user's goals
         * @description The projection of one goal the viewer owns. Computed on every read from the goal as it is stored now and today's date in Asia/Ho_Chi_Minh, and never stored, so an edit to the goal shows in the next read and the same goal on the same day gives the same bytes. The projected amount at the target date is the future value of the allocated amount plus the future value of a level monthly contribution, compounded monthly at one twelfth of the user's expected annual return, with contributions at the end of each month; the required contribution solves the same equation for the target and is rounded up to a whole 1,000 VND; the status compares the planned contribution with it against the configured system reference thresholds. An output that cannot be derived is null, never 0, and its reason is in unavailableReasons. The expected return is the user's assumption and is never presented as guaranteed.
         */
        get: operations["readGoalProjection"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/financial-health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Compute the signed-in user's five financial-health indicators and judge the six insight rules
         * @description Always five indicators and six rules, in a fixed order. EMERGENCY_RESERVE_MONTHS is the CASH, BANK_ACCOUNT and TERM_DEPOSIT assets over the month's recurring essential expenses at their monthly equivalent (monthly x1, quarterly /3, yearly /12; one-time expenses never count), in months at one decimal. DEBT_PAYMENT_BURDEN is the month's DEBT_PRINCIPAL_PAYMENT and INTEREST_PAYMENT expense over its income. PASSIVE_INCOME_SHARE is passiveIncome.total over income and ESSENTIAL_EXPENSE_SHARE the essential-category expense over expense, each a six-decimal fraction rounded HALF_UP from the same VND totals GET /api/v1/cash-flow-reports/monthly returns for the month. FORECAST_MINIMUM_CASH_BALANCE is minimumBalance.amount of GET /api/v1/cash-flow-forecast (the three months after the current one, whatever month is asked for). Bands and rule statuses compare the rounded value with thresholds; a value equal to a limit is not beyond it. Thresholds are system reference values configured centrally and returned in thresholds, and assumptions returns the day, windows, category groups and rate, so a result can be reproduced. A USD record with no declared rate is left out with amountVnd null and makes the indicator PARTIAL, or UNAVAILABLE when nothing else is left; a missing denominator makes it UNAVAILABLE with value null, never 0. A rule over a PARTIAL or UNAVAILABLE input is NOT_EVALUATED, never OK. A user with no record gets five UNAVAILABLE indicators and six NOT_EVALUATED rules. Computed on every read; nothing is stored. No Vietnamese text is published: the client maps every constant to its copy.
         */
        get: operations["readFinancialHealth"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/cash-flow-reports/monthly": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Report the signed-in user's cash flow for one calendar month
         * @description Expands the viewer's entries into the month exactly as GET /api/v1/cash-flow-occurrences does for the window from the first to the last day of the month, and sums those occurrences. Every amount is in VND. A USD entry is converted with the rate the user has declared, one occurrence at a time, rounded half-up to whole dong; the rate and its effective date are returned in exchangeRate. Without a declared rate a USD occurrence keeps its originalAmount, its amount is null, it is left out of every total, complete is false and unconverted says how much was left out. net is income minus expense. Each composition lists the categories present, largest first, with shares apportioned by largest remainder so they sum to exactly 100.0. Passive income is income linked to an asset, grouped by asset; income in a passive-kind category with no link is reported as unassigned and not counted as passive. Every total equals the sum of the occurrences returned. A month with no occurrence is the same structure with zeros and empty arrays, and a share that cannot be computed is null. Past, current and future months are answered alike; nothing is compared with today and nothing is stored.
         */
        get: operations["monthly"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/cash-flow-occurrences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the occurrences of the signed-in user's cash-flow entries in a window
         * @description Expands every one-time and recurring entry the viewer owns into the dates it falls on from `from` to `to`, both included. A recurring entry's first occurrence is its effective date and its last is on or before its end date, both included. A day of month the month does not have moves back to that month's last day and is marked shiftedToMonthEnd; the next month returns to the entry's own day. Each occurrence belongs to the month containing its date, so two windows that meet without sharing a day count every occurrence exactly once. Dates are calendar dates with no time or zone, so the answer does not depend on when or where it is asked. Occurrences are computed on every read and never stored; editing or deleting an entry changes its occurrences immediately. Ordered by date, then by sourceEntryId. An empty window is an empty array.
         */
        get: operations["list_7"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/cash-flow-occurrences/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Preview the first occurrences of a recurring rule that is not saved yet
         * @description Lists the first `count` dates a recurring rule falls on, with the same rules as the occurrence list: the effective date is the first occurrence, the end date is included, and a day of month the month does not have moves back to that month's last day, marked shiftedToMonthEnd, while the next month returns to the rule's own day. Nothing is read or stored: an entry form calls it so the client never expands a rule itself. continues tells whether the series goes on after the last date listed.
         */
        get: operations["preview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/cash-flow-forecast": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Project the signed-in user's cash over three whole months
         * @description Three calendar months starting at `from`, or at the month after today in Asia/Ho_Chi_Minh when it is absent. Only records the user can see contribute: the occurrences of their one-time and recurring cash-flow entries, expanded with the rules of /cash-flow-occurrences; the payments of their liabilities, counted from nextPaymentDate every recurringPaymentFrequency and never after maturityDate; and their CASH and BANK_ACCOUNT assets as the opening balance, applied at the start of the first day. A liability with a recurring entry linked to it that overlaps the horizon is counted through that entry only. USD amounts are converted with the user's declared rate and each amount is rounded to whole đồng before it is added, so a month's items add up to its totals exactly. The lowest position is judged on the opening balance and at the end of every day an amount lands. Every record that could have contributed and does not is listed in excludedSources with its reason; without a declared rate, USD records are excluded and the months they fall in are partial rather than the request failing. The days between today and the horizon are not projected and are named in assumptions.notProjected. Computed on every read and never stored. The same records, day and `from` give the same bytes.
         */
        get: operations["forecast"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/cash-flow-entries/{entryId}/deletion-impact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Preview what deleting a cash-flow entry would do
         * @description Reads, without changing anything, what DELETE /api/v1/cash-flow-entries/{entryId} would do. No stored record refers to an entry, so linkedEffects is always empty and confirmationRequired always false; derivedEffects names the computed views that stop including it: occurrences, the monthly report and the forecast. An asset or liability the entry links to is not affected. The same not-found as GET answers another user's entry.
         */
        get: operations["deletionImpact_2"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the signed-in user
         * @description Confirms the access token is still valid and returns who it belongs to. This is how a client tells a live session from an expired or revoked one without having to infer it from a failed domain request.
         */
        get: operations["currentSession"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/assets/{assetId}/valuations/{valuationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read one valuation record
         * @description Returns the record when the signed-in user owns the asset and the record belongs to it. An asset of another user, or a record of any other asset, answers not-found with the same body a missing identifier produces.
         */
        get: operations["read_8"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/assets/{assetId}/deletion-impact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Preview what deleting an asset would do
         * @description Reads, without changing anything, what DELETE /api/v1/assets/{assetId} would do now: the valuation records removed with the asset (counted), the liabilities that would lose it as collateral and the cash-flow entries that would lose their link (listed). confirmationRequired is true when anything would be unlinked; the valuation history alone never requires it. The same not-found as GET answers another user's asset.
         */
        get: operations["deletionImpact_3"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/advisor-report": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Compose the signed-in user's rule-based advisor report from the insights, health rules and goals
         * @description Composes, never recalculates: every finding repeats the observed value and threshold that GET /api/v1/wealth-snapshot/insights, GET /api/v1/financial-health?month= and GET /api/v1/goal-projections return for the same user and month, and names the records behind it with the route that reads each. Findings are grouped by status: unevaluated (UNAVAILABLE, NOT_EVALUATED, a goal without a status, with the upstream reason), positive (OK, ON_TRACK) and attention (ATTENTION, AT_RISK, BEHIND). Suggestions are derived from attention only: each ATTENTION finding has a tier (1 upcoming obligations and liquidity, 2 the period's cash flow, 3 reserve and structure, 4 goals, 5 data freshness) and an action family; findings of one family that share a record (sourceType and sourceId) merge into one suggestion, which keeps the smallest tier and lists every finding. Suggestions are ranked by tier, then the nearest due date, then the largest relative deviation from the threshold, then the identifier, and the first priorityMarkerCount (3) carry priority. The advisor defines no threshold and stores nothing; the same records on the same day give the same bytes. A user with no record gets twelve unevaluated findings and empty groups, never 404. No Vietnamese text is published: the client maps every constant to its copy; action and disclaimer are reference English wording.
         */
        get: operations["readAdvisorReport"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read the operator switches */
        get: operations["read_9"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/members": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List members
         * @description Every account, newest `joinedAt` first. `q` matches email or display name, case-insensitively. Filters combine.
         */
        get: operations["list_8"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/audit-events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the audit log
         * @description Newest first, one page at a time. `memberId` matches the row's actor or subject. `from` is inclusive and `to` exclusive. The only paged collection: it grows with every request made during a support session.
         */
        get: operations["search"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/invitations/{invitationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Revoke an invitation
         * @description A pending invitation becomes `REVOKED`. Revoking one already revoked changes nothing.
         */
        delete: operations["revoke"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @description RFC 9457 problem details. Returned for every error under /api/v1/**. */
        ProblemDetail: {
            /**
             * @description Stable taxonomy identifier. A URN rather than a URL because the project owns no domain; RFC 9457 does not require it to dereference.
             * @enum {string}
             */
            type: "urn:rikkaus:problem:account-suspended" | "urn:rikkaus:problem:admin-reauthentication-required" | "urn:rikkaus:problem:admin-self-change" | "urn:rikkaus:problem:forbidden" | "urn:rikkaus:problem:impersonation-read-only" | "urn:rikkaus:problem:internal-error" | "urn:rikkaus:problem:invitation-already-accepted" | "urn:rikkaus:problem:invitation-exists" | "urn:rikkaus:problem:invitation-not-accepted" | "urn:rikkaus:problem:invitation-required" | "urn:rikkaus:problem:last-admin" | "urn:rikkaus:problem:linked-records" | "urn:rikkaus:problem:malformed-request" | "urn:rikkaus:problem:member-exists" | "urn:rikkaus:problem:member-suspended" | "urn:rikkaus:problem:method-not-allowed" | "urn:rikkaus:problem:not-acceptable" | "urn:rikkaus:problem:not-found" | "urn:rikkaus:problem:support-access-not-consented" | "urn:rikkaus:problem:unauthorized" | "urn:rikkaus:problem:unsupported-media-type" | "urn:rikkaus:problem:validation-failed";
            /** @description Short, human-readable summary. */
            title: string;
            /**
             * Format: int32
             * @description The HTTP status code.
             */
            status: number;
            /** @description Human-readable explanation, safe to display. Never contains a stack trace, an internal class name or a credential. */
            detail?: string;
            /** @description The request URI the problem occurred for. */
            instance?: string;
            /** @description Extension member. The same value as the X-Correlation-Id response header and the server's log lines for this request. */
            correlationId?: string;
            /** @description Extension member, present on validation failures only. One entry per rejected field. */
            errors?: {
                field?: string;
                message?: string;
            }[];
            /** @description Extension member, present on linked-records only. What the refused delete would do, in the shape GET .../deletion-impact returns. */
            impact?: components["schemas"]["DeletionImpact"];
        };
        /** @description Declare the USD/VND exchange rate and the date it took effect. */
        DeclareExchangeRateRequest: {
            /**
             * @description How many VND one USD buys. Must be greater than zero.
             * @example 25100
             */
            usdToVndRate: number;
            /**
             * Format: date
             * @description The date you confirm this rate took effect. Must not be in the future.
             * @example 2026-09-12
             */
            effectiveDate: string;
        };
        /** @description The reporting currency and the user-declared USD/VND exchange rate. */
        ExchangeRateResponse: {
            /**
             * @description The reporting currency. Fixed to VND for MVP 1A.
             * @example VND
             */
            baseCurrency?: string;
            /**
             * @description How many VND one USD buys, as declared by the user. Null until declared.
             * @example 25100
             */
            usdToVndRate?: number | null;
            /**
             * Format: date
             * @description The date the user declares the rate took effect. Not the time it was stored.
             * @example 2026-09-12
             */
            effectiveDate?: string | null;
            /**
             * Format: date-time
             * @description When the server stored the declaration.
             * @example 2026-09-12T02:42:00Z
             */
            updatedAt?: string | null;
        };
        /** @description Change the display name. The only editable profile field. */
        UpdateProfileRequest: {
            /**
             * @description The name to show. Trimmed before storing.
             * @example An Nguyễn
             */
            displayName: string;
        };
        /** @description The signed-in user's personal profile. */
        ProfileResponse: {
            /**
             * Format: uuid
             * @example 0f2c8d14-6b3a-4c7e-9f51-8ad2e6b40c93
             */
            id?: string;
            /**
             * @description From the verified Google identity token. Read-only here.
             * @example an.nguyen@example.com
             */
            email?: string;
            /**
             * @description The name the user chose, or the Google name if they never chose one.
             * @example An Nguyễn
             */
            displayName?: string | null;
        };
        /** @description Grants or withdraws support-access consent. */
        SupportAccessConsentRequest: {
            /** @example false */
            granted: boolean;
        };
        /** @description A support session that is live right now. */
        ActiveSupportSession: {
            /**
             * Format: uuid
             * @example 5e2d9a14-7c3b-4f61-8e05-2a9b6c1d7f48
             */
            sessionId?: string;
            /** @example Trịnh Thiện */
            adminDisplayName?: string | null;
            /**
             * Format: date-time
             * @example 2026-12-03T15:40:00Z
             */
            startedAt?: string;
            /**
             * Format: date-time
             * @example 2026-12-03T16:10:00Z
             */
            expiresAt?: string;
        };
        /** @description Whether the Rikkaus team may view this member's data read-only, and any live session. */
        SupportAccessResponse: {
            /** @example true */
            consentGranted?: boolean;
            /**
             * Format: date-time
             * @description Null when the member never answered.
             * @example 2026-11-15T02:31:00Z
             */
            consentRecordedAt?: string | null;
            /** @description The live support session, or null. */
            activeSession?: components["schemas"]["ActiveSupportSession"] | null;
        };
        /** @description Replace a liability's editable fields. The category is not editable. */
        UpdateLiabilityRequest: {
            /**
             * @description What the user calls this liability.
             * @example Vay mua nhà Vietcombank
             */
            name: string;
            /**
             * @description What is still owed, as the user now states it. Must be greater than zero.
             * @example 2376500000
             */
            outstandingBalance: number;
            /**
             * @description The currency the balance and the recurring payment are expressed in.
             * @example VND
             * @enum {string}
             */
            currency: "VND" | "USD";
            /**
             * @description VND for one USD, as the user enters it for this liability; the wealth snapshot converts the balance at this rate. Required when currency is USD, refused when it is VND, and always together with rateEffectiveDate.
             * @example 25100
             */
            usdToVndRate?: number;
            /**
             * Format: date
             * @description The date the user states that rate took effect, read in Asia/Ho_Chi_Minh. Must not be in the future. Required when currency is USD, refused when it is VND, and always together with usdToVndRate.
             * @example 2026-09-12
             */
            rateEffectiveDate?: string;
            /**
             * @description Nominal annual interest rate in percent. Omit to clear it.
             * @example 8.5
             */
            interestRate?: number;
            /**
             * Format: date
             * @description When the liability began. Omit to clear it.
             * @example 2024-03-15
             */
            startDate?: string;
            /**
             * Format: date
             * @description When it is due to be settled. Must not be before the start date. Omit to clear it.
             * @example 2044-03-15
             */
            maturityDate?: string;
            /**
             * @description The total due each period. Must be greater than zero and come with a frequency. Omit to clear the schedule.
             * @example 23500000
             */
            recurringPaymentAmount?: number;
            /**
             * @description How often the recurring payment falls due. Must come with an amount.
             * @example MONTHLY
             * @enum {string}
             */
            recurringPaymentFrequency?: "MONTHLY" | "QUARTERLY" | "SEMIANNUAL" | "YEARLY";
            /**
             * Format: date
             * @description The next date a payment is due, inside the term when the term is given. Omit to clear it.
             * @example 2027-01-05
             */
            nextPaymentDate?: string;
            /**
             * Format: uuid
             * @description The asset pledged against this liability; must be the signed-in user's. Omit to unlink.
             * @example a81d4f27-6c3e-4b19-8f55-0d2e7c9a3b64
             */
            collateralAssetId?: string;
            /**
             * @description Anything the user wants to remember. Omit to clear it.
             * @example Đã trả trước 23.500.000 ₫ tháng 12.
             */
            notes?: string;
        };
        /** @description A liability in the signed-in user's catalog. */
        LiabilityResponse: {
            /**
             * Format: uuid
             * @description The liability's identifier.
             * @example 5c0e2b7a-91d4-4f3e-8a6b-7d2c1e9f4a30
             */
            id?: string;
            /**
             * @description What the user calls this liability.
             * @example Vay mua nhà Vietcombank
             */
            name?: string;
            /**
             * @description One of the six liability categories.
             * @example BANK_LOAN
             * @enum {string}
             */
            category?: "BANK_LOAN" | "PERSONAL_LOAN" | "MARGIN_LOAN" | "CREDIT_CARD_BALANCE" | "GUARANTEE_OBLIGATION" | "OTHER_LIABILITY";
            /**
             * @description What is still owed, in its own currency.
             * @example 2400000000
             */
            outstandingBalance?: number;
            /**
             * @description The currency the amounts are expressed in.
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * @description VND for one USD, as the user entered it for this liability; the rate the wealth snapshot converts it at. Null for VND. Also null on a USD liability stored before rates were per liability whose owner had declared no rate; the next edit must supply one.
             * @example 25100
             */
            usdToVndRate?: number | null;
            /**
             * Format: date
             * @description The date the user states that rate took effect. Null exactly when usdToVndRate is.
             * @example 2026-09-12
             */
            rateEffectiveDate?: string | null;
            /**
             * @description Nominal annual rate in percent. Null when not recorded.
             * @example 8.5
             */
            interestRate?: number | null;
            /**
             * Format: date
             * @description When the liability began. Null when not recorded.
             * @example 2024-03-15
             */
            startDate?: string | null;
            /**
             * Format: date
             * @description When it is due to be settled. Null when not recorded.
             * @example 2044-03-15
             */
            maturityDate?: string | null;
            /**
             * @description The total due each period. Null when there is no recurring payment.
             * @example 23500000
             */
            recurringPaymentAmount?: number | null;
            /**
             * @description How often it falls due. Null when there is no recurring payment.
             * @example MONTHLY
             * @enum {string|null}
             */
            recurringPaymentFrequency?: "MONTHLY" | "QUARTERLY" | "SEMIANNUAL" | "YEARLY" | null;
            /**
             * Format: date
             * @description The next date a payment is due. Null when not recorded.
             * @example 2026-12-05
             */
            nextPaymentDate?: string | null;
            /**
             * Format: uuid
             * @description The pledged asset, owned by the same user. Null when none, or when that asset was deleted.
             * @example a81d4f27-6c3e-4b19-8f55-0d2e7c9a3b64
             */
            collateralAssetId?: string | null;
            /**
             * @description The user's own note. Null when not recorded.
             * @example Thế chấp căn hộ Thảo Điền.
             */
            notes?: string | null;
            /**
             * Format: date-time
             * @description When the server first stored this liability.
             * @example 2026-11-14T10:42:11.503Z
             */
            createdAt?: string;
            /**
             * Format: date-time
             * @description When the server last stored a change to it.
             * @example 2026-11-14T10:42:11.503Z
             */
            updatedAt?: string;
        };
        /** @description Create or replace a goal. The same fields for every template. */
        GoalRequest: {
            /**
             * @description What the user calls this goal.
             * @example Mua căn hộ
             */
            name: string;
            /**
             * @description Which of the seven templates this goal follows. Editable.
             * @example HOME_PURCHASE
             * @enum {string}
             */
            type: "EMERGENCY_FUND" | "HOME_PURCHASE" | "EDUCATION" | "RETIREMENT" | "NET_WORTH_GROWTH" | "DEBT_REDUCTION" | "OTHER_GOAL";
            /**
             * @description The amount to reach, in VND. Must be greater than zero.
             * @example 3500000000
             */
            targetAmount: number;
            /**
             * @description What has already been set aside for this goal, in VND. Zero or more, and never above the target amount. Omit for nothing set aside yet, which is stored as 0.00.
             * @example 1200000000
             */
            currentAllocatedAmount?: number;
            /**
             * Format: date
             * @description The date to reach the goal by. When created, or when changed, it must be after today as a Vietnamese civil date; keeping a stored date is always allowed.
             * @example 2030-12-31
             */
            targetDate: string;
            /**
             * @description What the user plans to add each month, in VND. Zero or more. Omit when not stated; that is kept distinct from zero.
             * @example 25000000
             */
            plannedMonthlyContribution?: number;
            /**
             * @description The user's own assumption for the annual return, in percent, from 0 to 30. Omit for no assumption. Informational only; never a promise.
             * @example 7
             */
            expectedAnnualReturnPercent?: number;
        };
        /** @description A financial goal owned by the signed-in user. Inputs only; projections are issue #89. */
        GoalResponse: {
            /**
             * Format: uuid
             * @description The goal's identifier.
             * @example 5c2e7d31-9a4f-4b8e-a1d6-3f7b2c9e8a40
             */
            id?: string;
            /**
             * @description What the user calls this goal.
             * @example Mua căn hộ
             */
            name?: string;
            /**
             * @description Which of the seven templates this goal follows.
             * @example HOME_PURCHASE
             * @enum {string}
             */
            type?: "EMERGENCY_FUND" | "HOME_PURCHASE" | "EDUCATION" | "RETIREMENT" | "NET_WORTH_GROWTH" | "DEBT_REDUCTION" | "OTHER_GOAL";
            /**
             * @description The currency every amount is in. Always VND.
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * @description The amount to reach.
             * @example 3500000000
             */
            targetAmount?: number;
            /**
             * @description What has been set aside so far. 0.00 when nothing yet.
             * @example 1200000000
             */
            currentAllocatedAmount?: number;
            /**
             * Format: date
             * @description The date to reach the goal by.
             * @example 2030-12-31
             */
            targetDate?: string;
            /**
             * @description Planned monthly contribution. Null when not stated.
             * @example 25000000
             */
            plannedMonthlyContribution?: number | null;
            /**
             * @description The user's assumed annual return in percent. Null when no assumption.
             * @example 7
             */
            expectedAnnualReturnPercent?: number | null;
            /**
             * Format: date-time
             * @description When the server first stored this goal.
             * @example 2026-11-14T10:35:40.512Z
             */
            createdAt?: string;
            /**
             * Format: date-time
             * @description When the server last stored a change to it.
             * @example 2026-11-14T10:35:40.512Z
             */
            updatedAt?: string;
        };
        /** @description Create or replace a cash-flow entry. The same body serves both. */
        CashFlowEntryRequest: {
            /**
             * @description Whether the money comes in or goes out. Decides the sign; the amount is always positive.
             * @example INCOME
             * @enum {string}
             */
            entryType: "INCOME" | "EXPENSE";
            /**
             * @description One of the seven income or nine expense categories. Must belong to the entry type given.
             * @example SALARY
             * @enum {string}
             */
            category: "SALARY" | "BUSINESS_INCOME" | "RENTAL_INCOME" | "DIVIDEND" | "DEPOSIT_INTEREST" | "BOND_OR_FUND_INCOME" | "OTHER_INCOME" | "LIVING_COSTS" | "HOUSING" | "EDUCATION" | "HEALTHCARE" | "INSURANCE" | "TAX_AND_FEES" | "DEBT_PRINCIPAL_PAYMENT" | "INTEREST_PAYMENT" | "OTHER_EXPENSE";
            /**
             * @description The amount, in this entry's currency. Greater than zero.
             * @example 45000000
             */
            amount: number;
            /**
             * @description The currency the amount is expressed in. No conversion is stored; the client converts with the rate from the settings resource.
             * @example VND
             * @enum {string}
             */
            currency: "VND" | "USD";
            /**
             * @description ONE_TIME or RECURRING. Decides whether recurrence and endDate may be present.
             * @example RECURRING
             * @enum {string}
             */
            timing: "ONE_TIME" | "RECURRING";
            /**
             * @description How often a recurring entry repeats. Required when timing is RECURRING and must be omitted when it is ONE_TIME.
             * @example MONTHLY
             * @enum {string}
             */
            recurrence?: "MONTHLY" | "QUARTERLY" | "YEARLY";
            /**
             * Format: date
             * @description The date a one-time entry applies, or the first date of a recurring one. May be in the future.
             * @example 2026-01-01
             */
            effectiveDate: string;
            /**
             * Format: date
             * @description The last date a recurring entry applies. Only for RECURRING; omit for open-ended. Must not be before effectiveDate.
             * @example 2029-06-30
             */
            endDate?: string;
            /**
             * Format: uuid
             * @description An asset of the signed-in user this entry refers to, such as the apartment a rent comes from. Omit to leave it unlinked, or to clear it on PUT.
             * @example a81d4f27-6c3e-4b19-8f55-0d2e7c9a3b64
             */
            linkedAssetId?: string;
            /**
             * Format: uuid
             * @description A liability of the signed-in user this entry refers to, such as the mortgage an interest payment belongs to. Must not be sent together with linkedAssetId. Omit to leave it unlinked, or to clear it on PUT.
             * @example 7d3e9a14-2c6b-4f81-a0d5-6b8e1f4c2a97
             */
            linkedLiabilityId?: string;
            /**
             * @description Anything the user wants to remember about it. Omit to clear it on PUT.
             * @example Lương tháng
             */
            notes?: string;
        };
        /** @description A cash-flow entry in the signed-in user's catalog. */
        CashFlowEntryResponse: {
            /**
             * Format: uuid
             * @description The entry's identifier.
             * @example 5c0e2b7a-91d4-4f3b-8a6e-2d7f1c9b4e30
             */
            id?: string;
            /**
             * @description INCOME or EXPENSE.
             * @example INCOME
             * @enum {string}
             */
            entryType?: "INCOME" | "EXPENSE";
            /**
             * @description One of the sixteen categories, always of the entry's type.
             * @example SALARY
             * @enum {string}
             */
            category?: "SALARY" | "BUSINESS_INCOME" | "RENTAL_INCOME" | "DIVIDEND" | "DEPOSIT_INTEREST" | "BOND_OR_FUND_INCOME" | "OTHER_INCOME" | "LIVING_COSTS" | "HOUSING" | "EDUCATION" | "HEALTHCARE" | "INSURANCE" | "TAX_AND_FEES" | "DEBT_PRINCIPAL_PAYMENT" | "INTEREST_PAYMENT" | "OTHER_EXPENSE";
            /**
             * @description The amount, in the entry's own currency. Always positive.
             * @example 45000000
             */
            amount?: number;
            /**
             * @description The currency the amount is expressed in.
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * @description ONE_TIME or RECURRING.
             * @example RECURRING
             * @enum {string}
             */
            timing?: "ONE_TIME" | "RECURRING";
            /**
             * @description MONTHLY, QUARTERLY or YEARLY for a recurring entry. Null for a one-time one.
             * @example MONTHLY
             * @enum {string|null}
             */
            recurrence?: "MONTHLY" | "QUARTERLY" | "YEARLY" | null;
            /**
             * Format: date
             * @description The date a one-time entry applies, or the first date of a recurring one.
             * @example 2026-01-01
             */
            effectiveDate?: string;
            /**
             * Format: date
             * @description The last date a recurring entry applies. Null when open-ended or one-time.
             * @example 2029-06-30
             */
            endDate?: string | null;
            /**
             * Format: uuid
             * @description The user's asset this entry refers to. Null when unlinked.
             * @example a81d4f27-6c3e-4b19-8f55-0d2e7c9a3b64
             */
            linkedAssetId?: string | null;
            /**
             * Format: uuid
             * @description The user's liability this entry refers to. Null when unlinked.
             * @example 7d3e9a14-2c6b-4f81-a0d5-6b8e1f4c2a97
             */
            linkedLiabilityId?: string | null;
            /**
             * @description The user's own note. Null when not recorded.
             * @example Lương tháng
             */
            notes?: string | null;
            /**
             * Format: date-time
             * @description When the server first stored this entry.
             * @example 2026-11-14T10:42:11.503Z
             */
            createdAt?: string;
            /**
             * Format: date-time
             * @description When the server last stored a change to it.
             * @example 2026-11-14T10:42:11.503Z
             */
            updatedAt?: string;
        };
        /** @description Replace an asset's editable metadata. The valuation is not editable here. */
        UpdateAssetMetadataRequest: {
            /**
             * @description What the user calls this asset.
             * @example Tài khoản USD dự phòng
             */
            name: string;
            /**
             * @description How readily the user judges this asset can be turned into cash.
             * @example HIGH
             * @enum {string}
             */
            liquidity: "HIGH" | "MEDIUM" | "LOW";
            /**
             * @description Purchase value or cost basis, in the asset's own currency. Omit to clear it.
             * @example 19500
             */
            purchaseValue?: number;
            /**
             * Format: date
             * @description When the asset was acquired. Must not be in the future and must not be later than the asset's stored valuation date. Omit to clear it.
             * @example 2024-03-18
             */
            purchaseDate?: string;
            /**
             * @description Units held. Must be greater than zero when present. Omit to clear it.
             * @example 20000
             */
            quantity?: number;
            /**
             * @description Where the asset is held or stored. Omit to clear it.
             * @example Ngân hàng An Tín
             */
            institution?: string;
            /**
             * @description Anything the user wants to remember. Omit to clear it.
             * @example Đã chuyển sang kỳ hạn 6 tháng.
             */
            notes?: string;
            /**
             * @description Ticker, ISIN or fund code, as the user types it. Nothing resolves it against a market. Omit to clear it. Accepted for LISTED_SECURITIES, BOND, INVESTMENT_FUND and OTHER_ASSET; any other category refuses it.
             * @example VCB
             */
            symbol?: string;
            /**
             * @description What one unit cost, in this asset's own currency. Entered by the user and never multiplied by the quantity. Accepted for the same four categories as the symbol.
             * @example 21800
             */
            costPerUnit?: number;
            /**
             * @description What one unit is worth now, in this asset's own currency. Entered by the user; currentValue is a separate field and is never derived from this one. Accepted for the same four categories as the symbol.
             * @example 24150
             */
            currentPricePerUnit?: number;
            /**
             * @description Interest rate or expected yield as a percent per year, so 6.2500 is 6.25%. No interest is accrued and no yield projected from it. Accepted for BOND, TERM_DEPOSIT and OTHER_ASSET only: a listed security has no rate, and a fund's expected return belongs in the notes.
             * @example 6.25
             */
            interestRate?: number;
            /**
             * Format: int32
             * @description A term deposit's term in months, from 1 to 600. Entered by the user; nothing is accrued from it. Accepted for TERM_DEPOSIT only.
             * @example 12
             */
            termMonths?: number;
            /**
             * Format: date
             * @description The date a term deposit matures. Entered by the user and never derived from termMonths on the server. May be in the future; must not be earlier than purchaseDate. Accepted for TERM_DEPOSIT only.
             * @example 2027-09-12
             */
            maturityDate?: string;
        };
        /** @description An asset in the signed-in user's catalog. */
        AssetResponse: {
            /**
             * Format: uuid
             * @description The asset's identifier.
             * @example 3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10
             */
            id?: string;
            /**
             * @description What the user calls this asset.
             * @example Tài khoản USD
             */
            name?: string;
            /**
             * @description One of the eleven asset categories.
             * @example BANK_ACCOUNT
             * @enum {string}
             */
            category?: "CASH" | "BANK_ACCOUNT" | "TERM_DEPOSIT" | "LISTED_SECURITIES" | "BOND" | "INVESTMENT_FUND" | "REAL_ESTATE" | "PRIVATE_BUSINESS_EQUITY" | "VEHICLE_OR_VALUABLE_ASSET" | "COLLECTIBLE" | "OTHER_ASSET";
            /**
             * @description What the asset is worth, in its own currency: the value of the current record in its valuation history.
             * @example 20000
             */
            currentValue?: number;
            /**
             * @description The currency the values are expressed in.
             * @example USD
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * Format: date
             * @description The date the user states the value was accurate: the effective date of the current valuation record.
             * @example 2026-09-12
             */
            valuationDate?: string;
            /**
             * @description How readily the user judges it can be turned into cash.
             * @example HIGH
             * @enum {string}
             */
            liquidity?: "HIGH" | "MEDIUM" | "LOW";
            /**
             * @description Purchase value or cost basis. Null when not recorded.
             * @example 19500
             */
            purchaseValue?: number | null;
            /**
             * Format: date
             * @description When the asset was acquired. Null when not recorded.
             * @example 2024-03-18
             */
            purchaseDate?: string | null;
            /**
             * @description Units held. Null when not recorded.
             * @example 20000
             */
            quantity?: number | null;
            /**
             * @description Where it is held or stored. Null when not recorded.
             * @example Ngân hàng An Tín
             */
            institution?: string | null;
            /**
             * @description The user's own note. Null when not recorded.
             * @example Tiền gửi dự phòng bằng USD.
             */
            notes?: string | null;
            /**
             * @description Ticker, ISIN or fund code. Null when not recorded.
             * @example VCB
             */
            symbol?: string | null;
            /**
             * @description What one unit cost. Null when not recorded.
             * @example 21800
             */
            costPerUnit?: number | null;
            /**
             * @description What one unit is worth now. Null when not recorded. currentValue is not derived from it.
             * @example 24150
             */
            currentPricePerUnit?: number | null;
            /**
             * @description Interest rate or expected yield as a percent per year, so 6.2500 is 6.25%. Null when not recorded.
             * @example 6.25
             */
            interestRate?: number | null;
            /**
             * Format: int32
             * @description A term deposit's term in months. Null when not recorded.
             * @example 12
             */
            termMonths?: number | null;
            /**
             * Format: date
             * @description The date a term deposit matures, as the user stated it. Null when not recorded.
             * @example 2027-09-12
             */
            maturityDate?: string | null;
            /**
             * Format: date-time
             * @description When the server first stored this asset.
             * @example 2026-09-12T02:42:11.503Z
             */
            createdAt?: string;
            /**
             * Format: date-time
             * @description When the server last stored a change to it.
             * @example 2026-09-12T02:42:11.503Z
             */
            updatedAt?: string;
        };
        /** @description Turns the beta all-access switch on or off. */
        BetaAllAccessRequest: {
            /** @example false */
            enabled: boolean;
        };
        /** @description Operator switches, read on every request. */
        AppSettings: {
            /**
             * @description While true, a FREE member can use every member feature.
             * @example true
             */
            betaAllAccess?: boolean;
            /**
             * Format: date-time
             * @example 2026-12-03T09:15:00Z
             */
            updatedAt?: string;
        };
        /** @description Accepts the invitation and answers the support-access consent question. */
        InvitationAcceptanceRequest: {
            /**
             * @description Whether the Rikkaus team may view this member's financial data read-only when helping them. Every access is recorded and the member can withdraw it in settings.
             * @example true
             */
            supportAccessConsent: boolean;
        };
        /** @description The signed-in user. */
        AuthenticatedUserResponse: {
            /**
             * Format: uuid
             * @example 0f2c8d14-6b3a-4c7e-9f51-8ad2e6b40c93
             */
            id?: string;
            /** @example an.nguyen@example.com */
            email?: string;
            /** @example An Nguyễn */
            displayName?: string | null;
            /**
             * @description False until the member accepts the invitation screen; until then every other member endpoint answers 403 `invitation-not-accepted`.
             * @example true
             */
            invitationAccepted?: boolean;
            /**
             * @description The member's plan.
             * @example FREE
             * @enum {string}
             */
            plan?: "FREE" | "PAID";
            /**
             * @description Present, and true, only for an Admin. Omitted for everyone else.
             * @example true
             */
            adminPortal?: boolean | null;
        };
        /** @description Create a liability. The category is chosen here and cannot be changed later. */
        CreateLiabilityRequest: {
            /**
             * @description What the user calls this liability.
             * @example Vay mua nhà Vietcombank
             */
            name: string;
            /**
             * @description One of the six liability categories.
             * @example BANK_LOAN
             * @enum {string}
             */
            category: "BANK_LOAN" | "PERSONAL_LOAN" | "MARGIN_LOAN" | "CREDIT_CARD_BALANCE" | "GUARANTEE_OBLIGATION" | "OTHER_LIABILITY";
            /**
             * @description What is still owed, in this liability's currency, as the user states it. Must be greater than zero.
             * @example 2400000000
             */
            outstandingBalance: number;
            /**
             * @description The currency the balance and the recurring payment are expressed in. A USD liability also carries usdToVndRate and rateEffectiveDate.
             * @example VND
             * @enum {string}
             */
            currency: "VND" | "USD";
            /**
             * @description VND for one USD, as the user enters it for this liability; the wealth snapshot converts the balance at this rate. Required when currency is USD, refused when it is VND, and always together with rateEffectiveDate.
             * @example 25100
             */
            usdToVndRate?: number;
            /**
             * Format: date
             * @description The date the user states that rate took effect, read in Asia/Ho_Chi_Minh. Must not be in the future. Required when currency is USD, refused when it is VND, and always together with usdToVndRate.
             * @example 2026-09-12
             */
            rateEffectiveDate?: string;
            /**
             * @description Nominal annual interest rate in percent, as the user states it: 8.5 means 8.5 % per year. Recorded only; nothing accrues from it.
             * @example 8.5
             */
            interestRate?: number;
            /**
             * Format: date
             * @description When the liability began.
             * @example 2024-03-15
             */
            startDate?: string;
            /**
             * Format: date
             * @description When it is due to be settled. Must not be before the start date.
             * @example 2044-03-15
             */
            maturityDate?: string;
            /**
             * @description The total due each period, in the liability's currency. Must be greater than zero, and must come with a frequency.
             * @example 23500000
             */
            recurringPaymentAmount?: number;
            /**
             * @description How often the recurring payment falls due. Must come with an amount.
             * @example MONTHLY
             * @enum {string}
             */
            recurringPaymentFrequency?: "MONTHLY" | "QUARTERLY" | "SEMIANNUAL" | "YEARLY";
            /**
             * Format: date
             * @description The next date a payment is due. Must fall between the start and maturity dates when those are given. May be in the past.
             * @example 2026-12-05
             */
            nextPaymentDate?: string;
            /**
             * Format: uuid
             * @description The asset pledged against this liability. Must identify an asset the signed-in user owns; any other identifier is refused with the field named.
             * @example a81d4f27-6c3e-4b19-8f55-0d2e7c9a3b64
             */
            collateralAssetId?: string;
            /**
             * @description Anything the user wants to remember about it.
             * @example Thế chấp căn hộ Thảo Điền.
             */
            notes?: string;
        };
        /** @description Feedback sent from one screen of the app. */
        FeedbackRequest: {
            /**
             * @description The screen the feedback was sent from, as a route-like code: lowercase ASCII letters and digits in segments joined by '-' or '/', at most 64 characters.
             * @example catalog/assets
             */
            screen: string;
            /**
             * @description What kind of feedback this is. Omit when the user did not choose one.
             * @example BUG
             * @enum {string}
             */
            category?: "BUG" | "IDEA" | "QUESTION" | "OTHER";
            /**
             * @description The user's own words. Surrounding blank space is removed; must not be blank, at most 2000 characters, and must not contain U+0000.
             * @example Màn hình danh mục tài sản không hiển thị tỷ giá cập nhật 12/09/2026 sau khi lưu.
             */
            message: string;
        };
        /** @description Feedback the signed-in user sent. */
        FeedbackResponse: {
            /**
             * Format: uuid
             * @description The feedback's identifier.
             * @example 4b7e2c19-8a3d-4f60-9e15-2c8d7a1f5b36
             */
            id?: string;
            /**
             * @description The screen code it was sent from.
             * @example catalog/assets
             */
            screen?: string;
            /**
             * @description BUG, IDEA, QUESTION or OTHER; null when the user did not choose one.
             * @example BUG
             * @enum {string|null}
             */
            category?: "BUG" | "IDEA" | "QUESTION" | "OTHER" | null;
            /**
             * @description The user's own words, as stored.
             * @example Màn hình danh mục tài sản không hiển thị tỷ giá cập nhật 12/09/2026 sau khi lưu.
             */
            message?: string;
            /**
             * Format: date-time
             * @description When the server stored it.
             * @example 2026-11-14T11:52:07.318204Z
             */
            createdAt?: string;
        };
        /** @description Carries the refresh token identifying the session to renew or end. */
        RefreshSessionRequest: {
            /**
             * @description The refresh token returned by the most recent sign-in or renewal. Required for native clients. The web client omits it (or the whole body) and sends the `rikkaus_refresh` cookie with `X-Rikkaus-Client: web` instead.
             * @example 1mQ7rVx0Yb3TkPzFhLdW8sNcJgA6eRuq2ZoXiB4ySvE
             */
            refreshToken?: string;
        };
        /** @description A signed-in session: an access token, its lifetime, and the refresh token. */
        SessionResponse: {
            /**
             * @description Signed JWT to send as `Authorization: Bearer`.
             * @example eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIwZjJjOGQxNCJ9.placeholder-signature
             */
            accessToken?: string;
            /** @example Bearer */
            tokenType?: string;
            /**
             * Format: int64
             * @description Seconds until the access token expires.
             * @example 900
             */
            expiresInSeconds?: number;
            /**
             * @description Single-use token for renewing the session. Rotated on every renewal. Present for native clients only; a request sent with `X-Rikkaus-Client: web` receives it in the HttpOnly `rikkaus_refresh` cookie and this field is omitted.
             * @example 1mQ7rVx0Yb3TkPzFhLdW8sNcJgA6eRuq2ZoXiB4ySvE
             */
            refreshToken?: string;
            user?: components["schemas"]["AuthenticatedUserResponse"];
        };
        /** @description Completes a Google sign-in started by the client. */
        GoogleSignInRequest: {
            /**
             * @description The authorization code Google returned to the client's redirect URI.
             * @example 4/0AbUR2VPlaceholderAuthorizationCode
             */
            authorizationCode: string;
            /**
             * @description The PKCE code verifier for the challenge sent when the flow started.
             * @example dBjftJeZ4CVPmB92K27uhbUJU1p1r-wW1gFWFOEjXk
             */
            codeVerifier: string;
            /**
             * @description The redirect URI used to obtain the code. Must appear in the server's allowlist.
             * @example https://app.rikkaus.example/auth/callback
             */
            redirectUri: string;
        };
        /** @description The Admin the session belongs to. */
        AdminIdentity: {
            /**
             * Format: uuid
             * @example 6b1d2f4e-8a3c-4f0e-9d27-5c18e0a7b392
             */
            id?: string;
            /** @example admin@example.com */
            email?: string;
            /** @example Trịnh Thiện */
            displayName?: string | null;
        };
        /** @description A 15-minute admin session. No refresh token; sign in through the admin gate again. */
        AdminSessionResponse: {
            /** @description Bearer token for `/api/v1/admin/**` only. Refused on every member path. */
            accessToken?: string;
            /** @example Bearer */
            tokenType?: string;
            /**
             * Format: int64
             * @example 900
             */
            expiresInSeconds?: number;
            /**
             * Format: date-time
             * @example 2026-12-03T16:24:00Z
             */
            expiresAt?: string;
            admin?: components["schemas"]["AdminIdentity"];
        };
        /** @description Create an asset with the fields every category shares. */
        CreateAssetRequest: {
            /**
             * @description What the user calls this asset.
             * @example Tài khoản USD
             */
            name: string;
            /**
             * @description One of the eleven asset categories.
             * @example BANK_ACCOUNT
             * @enum {string}
             */
            category: "CASH" | "BANK_ACCOUNT" | "TERM_DEPOSIT" | "LISTED_SECURITIES" | "BOND" | "INVESTMENT_FUND" | "REAL_ESTATE" | "PRIVATE_BUSINESS_EQUITY" | "VEHICLE_OR_VALUABLE_ASSET" | "COLLECTIBLE" | "OTHER_ASSET";
            /**
             * @description What the asset is worth, in this asset's currency. Entered by the user; there is no price feed. Must be greater than zero.
             * @example 20000
             */
            currentValue: number;
            /**
             * @description The currency the values are expressed in. The reporting currency is separately fixed to VND and is read from the settings resource.
             * @example USD
             * @enum {string}
             */
            currency: "VND" | "USD";
            /**
             * Format: date
             * @description The date the user states this value was accurate. Must not be in the future, judged as a Vietnamese civil date.
             * @example 2026-09-12
             */
            valuationDate: string;
            /**
             * @description The USD/VND rate the user applied to currentValue, kept with the first record of the valuation history as the rate used. Only for a USD asset, and only together with rateEffectiveDate.
             * @example 25100
             */
            usdToVndRate?: number;
            /**
             * Format: date
             * @description The date the user states that rate took effect. Must not be in the future. Only together with usdToVndRate.
             * @example 2026-09-12
             */
            rateEffectiveDate?: string;
            /**
             * @description How readily the user judges this asset can be turned into cash.
             * @example HIGH
             * @enum {string}
             */
            liquidity: "HIGH" | "MEDIUM" | "LOW";
            /**
             * @description Purchase value or cost basis, in the same currency.
             * @example 19500
             */
            purchaseValue?: number;
            /**
             * Format: date
             * @description When the asset was acquired. Must not be in the future and must not be later than the valuation date.
             * @example 2024-03-18
             */
            purchaseDate?: string;
            /**
             * @description Units held, where that is meaningful. Must be greater than zero.
             * @example 20000
             */
            quantity?: number;
            /**
             * @description Where the asset is held or stored.
             * @example Ngân hàng An Tín
             */
            institution?: string;
            /**
             * @description Anything the user wants to remember about it.
             * @example Tiền gửi dự phòng bằng USD.
             */
            notes?: string;
            /**
             * @description Ticker, ISIN or fund code, as the user types it. Nothing resolves it against a market. Accepted for LISTED_SECURITIES, BOND, INVESTMENT_FUND and OTHER_ASSET; any other category refuses it.
             * @example VCB
             */
            symbol?: string;
            /**
             * @description What one unit cost, in this asset's own currency. Entered by the user and never multiplied by the quantity. Accepted for the same four categories as the symbol.
             * @example 21800
             */
            costPerUnit?: number;
            /**
             * @description What one unit is worth now, in this asset's own currency. Entered by the user; currentValue is a separate field and is never derived from this one. Accepted for the same four categories as the symbol.
             * @example 24150
             */
            currentPricePerUnit?: number;
            /**
             * @description Interest rate or expected yield as a percent per year, so 6.2500 is 6.25%. No interest is accrued and no yield projected from it. Accepted for BOND, TERM_DEPOSIT and OTHER_ASSET only: a listed security has no rate, and a fund's expected return belongs in the notes.
             * @example 6.25
             */
            interestRate?: number;
            /**
             * Format: int32
             * @description A term deposit's term in months, from 1 to 600. Entered by the user; nothing is accrued from it. Accepted for TERM_DEPOSIT only.
             * @example 12
             */
            termMonths?: number;
            /**
             * Format: date
             * @description The date a term deposit matures. Entered by the user and never derived from termMonths on the server. May be in the future; must not be earlier than purchaseDate. Accepted for TERM_DEPOSIT only.
             * @example 2027-09-12
             */
            maturityDate?: string;
        };
        /** @description Record what an asset is worth. Appended to the history; the asset's current value follows when this is the newest record. */
        RecordValuationRequest: {
            /**
             * @description What the asset is worth, in the asset's own currency. The original amount, never a converted one. Must be greater than zero.
             * @example 21250
             */
            value: number;
            /**
             * @description The currency of the value. Must be the asset's currency.
             * @example USD
             * @enum {string}
             */
            currency: "VND" | "USD";
            /**
             * Format: date
             * @description The date the user states this value was true. Must not be in the future and not before the asset's purchase date, judged as a Vietnamese civil date. Decides whether this record becomes the current one.
             * @example 2026-09-14
             */
            effectiveDate: string;
            /**
             * @description The USD/VND rate the user applied to this value: a snapshot kept with the record, not a reference to the settings rate. Only on a USD record, and only together with rateEffectiveDate.
             * @example 25100
             */
            usdToVndRate?: number;
            /**
             * Format: date
             * @description The date the user states that rate took effect. Must not be in the future. Only together with usdToVndRate.
             * @example 2026-09-12
             */
            rateEffectiveDate?: string;
            /**
             * @description Why this record exists. Required when correcting an earlier record; otherwise optional.
             * @example Cập nhật số dư sau khi đối chiếu sao kê.
             */
            note?: string;
            /**
             * Format: uuid
             * @description The earlier record of this asset that this one corrects. The original is kept unchanged and stays readable; this record carries the reason in note.
             * @example 6d2f8a41-3b9c-4e07-8f15-2a7c4e9b0d63
             */
            correctsValuationId?: string;
        };
        /** @description One record in an asset's valuation history. */
        AssetValuationResponse: {
            /**
             * Format: uuid
             * @description The record's identifier.
             * @example 9c4e2b7a-1d35-4f68-a0c2-7e5b3d9f1a24
             */
            id?: string;
            /**
             * Format: uuid
             * @description The asset this record belongs to.
             * @example 3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10
             */
            assetId?: string;
            /**
             * @description What the asset was worth, in its own currency.
             * @example 21250
             */
            value?: number;
            /**
             * @description The currency of the value.
             * @example USD
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * Format: date
             * @description The date the user states the value was true.
             * @example 2026-09-14
             */
            effectiveDate?: string;
            /**
             * @description The USD/VND rate the user applied when recording this value. Null on a VND record, and null when the user did not capture it.
             * @example 25100
             */
            usdToVndRate?: number | null;
            /**
             * Format: date
             * @description The date the user states that rate took effect. Null whenever usdToVndRate is.
             * @example 2026-09-12
             */
            rateEffectiveDate?: string | null;
            /**
             * @description The user's note, or the reason for a correction. Null when not given.
             * @example Cập nhật số dư sau khi đối chiếu sao kê.
             */
            note?: string | null;
            /**
             * Format: uuid
             * @description The record this one corrects, when it is a correction. Null otherwise.
             * @example 6d2f8a41-3b9c-4e07-8f15-2a7c4e9b0d63
             */
            correctsValuationId?: string | null;
            /**
             * @description True on exactly one record of an asset: the one its current value, currency and valuation date are taken from. Latest effective date wins; between two on the same date, the later recorded.
             * @example true
             */
            current?: boolean;
            /**
             * Format: date-time
             * @description When the server stored this record.
             * @example 2026-09-14T03:11:47.902Z
             */
            recordedAt?: string;
        };
        /** @description Starts a read-only support session. */
        StartImpersonationRequest: {
            /**
             * @description Why the member's data is needed. Shown to the member.
             * @example Kiểm tra số dư USD hiển thị sai
             */
            reason: string;
        };
        /** @description The member being viewed. */
        ImpersonatedMember: {
            /**
             * Format: uuid
             * @example 0f2c8d14-5b7a-4e91-a3c6-8d2e7f1b9a40
             */
            id?: string;
            /** @example minh.anh@example.com */
            email?: string;
            /** @example Nguyễn Minh Anh */
            displayName?: string | null;
        };
        /** @description A read-only support session of at most 30 minutes. */
        ImpersonationSessionResponse: {
            /**
             * Format: uuid
             * @example 5e2d9a14-7c3b-4f61-8e05-2a9b6c1d7f48
             */
            sessionId?: string;
            /** @description Member-audience bearer token whose subject is the member and actor the Admin. */
            accessToken?: string;
            /** @example Bearer */
            tokenType?: string;
            /**
             * Format: int64
             * @example 1800
             */
            expiresInSeconds?: number;
            /**
             * Format: date-time
             * @example 2026-12-03T16:10:00Z
             */
            expiresAt?: string;
            /**
             * @description Always true: every write is refused.
             * @example true
             */
            readOnly?: boolean;
            member?: components["schemas"]["ImpersonatedMember"];
        };
        /** @description Invites an email address on a plan. */
        CreateInvitationRequest: {
            /**
             * Format: email
             * @example tran.thu.ha@example.com
             */
            email: string;
            /**
             * @example PAID
             * @enum {string}
             */
            plan: "FREE" | "PAID";
        };
        /** @description Who may sign in for the first time, and on which plan. */
        Invitation: {
            /**
             * Format: uuid
             * @example 3a9e5c71-2d48-4b06-9f13-7e8c4d2a6b05
             */
            id?: string;
            /** @example tran.thu.ha@example.com */
            email?: string;
            /**
             * @example PAID
             * @enum {string}
             */
            plan?: "FREE" | "PAID";
            /**
             * @example PENDING
             * @enum {string}
             */
            status?: "PENDING" | "ACCEPTED" | "REVOKED";
            /**
             * Format: date-time
             * @example 2026-12-01T03:05:00Z
             */
            invitedAt?: string;
            /**
             * @description Display name of the inviting Admin
             * @example Trịnh Thiện
             */
            invitedBy?: string | null;
            /**
             * Format: date-time
             * @example 2026-12-02T08:41:00Z
             */
            acceptedAt?: string | null;
        };
        /** @description Record progress through the guided onboarding. Send only what changed. */
        UpdateOnboardingRequest: {
            /**
             * Format: int32
             * @description The step the user is now viewing, 1 to 7 in the backbone order. The client resumes here next time.
             * @example 3
             */
            currentStep?: number;
            /**
             * @description Whether the user has reviewed their first dashboard. true records the first review and keeps its moment if sent again; false withdraws it.
             * @example true
             */
            dashboardReviewed?: boolean;
            /**
             * @description COMPLETED or DISMISSED ends the guided flow; IN_PROGRESS reopens it. Completion does not require every step to be done.
             * @example COMPLETED
             * @enum {string}
             */
            status?: "IN_PROGRESS" | "COMPLETED" | "DISMISSED";
        };
        /** @description The signed-in user's guided-onboarding checklist and where they are in it. */
        OnboardingResponse: {
            /**
             * @description Where the user stands in the flow as a whole.
             * @example IN_PROGRESS
             * @enum {string}
             */
            status?: "IN_PROGRESS" | "COMPLETED" | "DISMISSED";
            /**
             * Format: int32
             * @description The step the user last viewed, 1 to 7. 1 until the client records one.
             * @example 3
             */
            currentStep?: number;
            /** @description All seven steps, always in backbone order. */
            steps?: components["schemas"]["OnboardingStepState"][];
            /**
             * Format: date-time
             * @description When the user first reviewed their dashboard. Null until the client records it.
             * @example 2026-11-14T12:05:41.208Z
             */
            dashboardReviewedAt?: string | null;
            /**
             * Format: date-time
             * @description When the user completed the flow. Null unless status is COMPLETED.
             */
            completedAt?: string | null;
            /**
             * Format: date-time
             * @description When the user dismissed the flow. Null unless status is DISMISSED.
             */
            dismissedAt?: string | null;
        };
        /** @description One checklist step and whether it is done now. */
        OnboardingStepState: {
            /**
             * Format: int32
             * @description The step's position, 1 to 7.
             * @example 1
             */
            step?: number;
            /**
             * @description Which step this is. The client maps it to its copy.
             * @example EXCHANGE_RATE
             * @enum {string}
             */
            key?: "EXCHANGE_RATE" | "CASH_AND_BANK_ACCOUNTS" | "MAJOR_ASSETS" | "LIABILITIES" | "RECURRING_CASH_FLOWS" | "DASHBOARD_REVIEW" | "FIRST_GOAL";
            /**
             * @description Whether the user's records satisfy this step right now. Deleting the last such record makes it false again.
             * @example true
             */
            done?: boolean;
        };
        /** @description Changes a member's status, plan or role. Omitted fields are left unchanged. */
        ChangeMemberRequest: {
            /**
             * @example SUSPENDED
             * @enum {string}
             */
            status?: "ACTIVE" | "SUSPENDED";
            /**
             * @example PAID
             * @enum {string}
             */
            plan?: "FREE" | "PAID";
            /**
             * @example ADMIN
             * @enum {string}
             */
            role?: "ADMIN" | "MEMBER";
        };
        /** @description A member as the admin portal lists it. */
        AdminMember: {
            /**
             * Format: uuid
             * @example 0f2c8d14-5b7a-4e91-a3c6-8d2e7f1b9a40
             */
            id?: string;
            /** @example minh.anh@example.com */
            email?: string;
            /** @example Nguyễn Minh Anh */
            displayName?: string | null;
            /**
             * @example MEMBER
             * @enum {string}
             */
            role?: "ADMIN" | "MEMBER";
            /**
             * @example ACTIVE
             * @enum {string}
             */
            status?: "ACTIVE" | "SUSPENDED";
            /**
             * @example FREE
             * @enum {string}
             */
            plan?: "FREE" | "PAID";
            /**
             * Format: date-time
             * @example 2026-11-15T02:30:00Z
             */
            joinedAt?: string;
            /**
             * Format: date-time
             * @example 2026-12-02T14:14:00Z
             */
            lastSignedInAt?: string | null;
            /**
             * @description Whether the member currently allows read-only support access.
             * @example true
             */
            supportAccessConsent?: boolean;
        };
        /** @description An asset as the snapshot counts it. */
        WealthSnapshotAsset: {
            /**
             * Format: uuid
             * @example 4b8d2e61-7a03-4f59-8c1e-d6a9b3f0e742
             */
            id?: string;
            /** @example Tài khoản USD */
            name?: string;
            /** @example BANK_ACCOUNT */
            category?: string;
            /** @example HIGH */
            liquidity?: string;
            /**
             * @description The current value in the asset's own currency.
             * @example 20000
             */
            value?: number;
            /**
             * @example USD
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * @description value in VND; null when USD and no rate is declared.
             * @example 502000000
             */
            valueVnd?: number | null;
            /**
             * Format: date
             * @example 2026-09-12
             */
            valuationDate?: string;
        };
        /** @description One asset category and the sum of its assets. */
        WealthSnapshotCategory: {
            /**
             * @description The asset category code.
             * @example REAL_ESTATE
             */
            category?: string;
            /**
             * @description The sum, or null when a record is excluded.
             * @example 6100000000
             */
            amountVnd?: number | null;
            /**
             * @description The sum of the converted records.
             * @example 6100000000
             */
            knownAmountVnd?: number;
            /**
             * Format: int32
             * @example 1
             */
            recordCount?: number;
            /**
             * Format: int32
             * @example 0
             */
            excludedRecordCount?: number;
        };
        /** @description One date a liability falls due. */
        WealthSnapshotDue: {
            /**
             * Format: uuid
             * @description GET /api/v1/liabilities/{id} reads it.
             * @example 9c2e7b14-5d38-4a61-b0f9-3e8d1a6c2b57
             */
            liabilityId?: string;
            /** @example Khoản vay mua nhà */
            name?: string;
            /** @example BANK_LOAN */
            category?: string;
            /**
             * @description PAYMENT is nextPaymentDate; MATURITY is maturityDate.
             * @example PAYMENT
             * @enum {string}
             */
            dueKind?: "PAYMENT" | "MATURITY";
            /**
             * Format: date
             * @example 2026-12-20
             */
            dueDate?: string;
            /**
             * @description dueDate is before asOfDate.
             * @example false
             */
            overdue?: boolean;
            /**
             * @description The recurring payment for PAYMENT, the outstanding balance for MATURITY, in the liability's currency. Null when no recurring payment is stated.
             * @example 18750000
             */
            amount?: number | null;
            /**
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * @description amount in VND at the liability's own rate; null when amount is null or it is USD and the liability has no rate.
             * @example 18750000
             */
            amountVnd?: number | null;
        };
        /** @description The settings rate, as used for every USD asset in this snapshot. */
        WealthSnapshotExchangeRate: {
            /**
             * @description VND for one USD.
             * @example 25100
             */
            usdToVndRate?: number;
            /**
             * Format: date
             * @description The date the user states the rate took effect.
             * @example 2026-09-12
             */
            effectiveDate?: string;
        };
        /** @description The six KPIs of the dashboard. */
        WealthSnapshotKpis: {
            /** @description Every asset's latest value, converted to VND. */
            totalAssets?: components["schemas"]["WealthSnapshotTotal"];
            /** @description Every liability's outstanding balance, converted to VND. */
            totalLiabilities?: components["schemas"]["WealthSnapshotTotal"];
            /**
             * @description totalAssets minus totalLiabilities; may be negative. Null when either amountVnd is null.
             * @example 10470000000
             */
            netWorth?: number | null;
            /**
             * @description totalLiabilities / totalAssets as a fraction, six decimals, HALF_UP (0.127645 is 12.7645 %). Null when total assets are zero or either amountVnd is null.
             * @example 0.127645
             */
            debtToAssetRatio?: number | null;
            /** @description Assets whose liquidity is HIGH, converted to VND. */
            liquidAssets?: components["schemas"]["WealthSnapshotTotal"];
            /**
             * Format: date
             * @description The newest date in sourceDates; null when there is no source.
             * @example 2026-09-19
             */
            lastDataUpdate?: string | null;
        };
        /** @description The five largest assets by VND value. */
        WealthSnapshotLargestAssets: {
            /** @description At most five, in the order of assets: largest valueVnd, then Vietnamese name, then id. */
            items?: components["schemas"]["WealthSnapshotRankedAsset"][];
            /**
             * Format: int32
             * @description Assets that could not be ranked because they could not be converted.
             * @example 0
             */
            excludedRecordCount?: number;
        };
        /** @description A liability as the snapshot counts it. */
        WealthSnapshotLiability: {
            /**
             * Format: uuid
             * @example 9c2e7b14-5d38-4a61-b0f9-3e8d1a6c2b57
             */
            id?: string;
            /** @example Khoản vay mua nhà */
            name?: string;
            /** @example BANK_LOAN */
            category?: string;
            /**
             * @description In the liability's own currency.
             * @example 1500000000
             */
            outstandingBalance?: number;
            /**
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * @description VND for one USD, the liability's own rate that outstandingBalanceVnd is converted at. Null for VND, and on a USD liability that has no rate yet.
             * @example 25100
             */
            usdToVndRate?: number | null;
            /**
             * Format: date
             * @description The date the user states that rate took effect. Null exactly when usdToVndRate is.
             * @example 2026-09-12
             */
            rateEffectiveDate?: string | null;
            /**
             * @description outstandingBalance in VND at the liability's own usdToVndRate; null when USD and the liability has no rate.
             * @example 1500000000
             */
            outstandingBalanceVnd?: number | null;
            /**
             * Format: date
             * @example 2026-12-20
             */
            nextPaymentDate?: string | null;
            /**
             * Format: date
             * @example 2041-09-20
             */
            maturityDate?: string | null;
            /** @example 18750000 */
            recurringPaymentAmount?: number | null;
            /** @example MONTHLY */
            recurringPaymentFrequency?: string | null;
            /**
             * Format: date
             * @description The day, in timeZone, the liability was last saved.
             * @example 2026-11-22
             */
            updatedOn?: string;
        };
        /** @description One liquidity level and the sum of its assets. */
        WealthSnapshotLiquidity: {
            /**
             * @description HIGH, MEDIUM or LOW.
             * @example HIGH
             */
            liquidity?: string;
            /**
             * @description The sum, or null when a record is excluded.
             * @example 3180000000
             */
            amountVnd?: number | null;
            /**
             * @description The sum of the converted records.
             * @example 3180000000
             */
            knownAmountVnd?: number;
            /**
             * Format: int32
             * @example 4
             */
            recordCount?: number;
            /**
             * Format: int32
             * @example 0
             */
            excludedRecordCount?: number;
        };
        /** @description A ranked asset; the same figures as its row in assets. */
        WealthSnapshotRankedAsset: {
            /**
             * Format: uuid
             * @description GET /api/v1/assets/{id} reads it.
             * @example 6a1f3c9e-2b47-4d85-9e10-c7b4a2d8f531
             */
            assetId?: string;
            /** @example Căn hộ Thảo Điền */
            name?: string;
            /** @example REAL_ESTATE */
            category?: string;
            /** @example LOW */
            liquidity?: string;
            /** @example 6100000000 */
            valueVnd?: number;
            /**
             * Format: date
             * @example 2026-08-02
             */
            valuationDate?: string;
        };
        /** @description The signed-in user's assets, liabilities and net worth in VND, with every line they are summed from. */
        WealthSnapshotResponse: {
            /**
             * Format: date
             * @description Today in timeZone; the day the due-date window starts.
             * @example 2026-11-22
             */
            asOfDate?: string;
            /**
             * @description The zone asOfDate is read in.
             * @example Asia/Ho_Chi_Minh
             */
            timeZone?: string;
            /**
             * @description The reporting currency. Always VND.
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /** @description The USD/VND rate declared in settings, which every USD asset is converted with; null when none is declared. USD liabilities are converted at their own usdToVndRate instead. */
            exchangeRate?: components["schemas"]["WealthSnapshotExchangeRate"] | null;
            /**
             * @description False when at least one USD asset could not be converted because no settings rate is declared, or a USD liability has no rate of its own. The affected totals are then null.
             * @example true
             */
            complete?: boolean;
            kpis?: components["schemas"]["WealthSnapshotKpis"];
            /** @description One row per category that has an asset, largest knownAmountVnd first, then by category. Not grouped into an other slice. */
            assetsByCategory?: components["schemas"]["WealthSnapshotCategory"][];
            /** @description One row per liquidity level that has an asset, in the order HIGH, MEDIUM, LOW. */
            assetsByLiquidity?: components["schemas"]["WealthSnapshotLiquidity"][];
            largestAssets?: components["schemas"]["WealthSnapshotLargestAssets"];
            upcomingLiabilityDues?: components["schemas"]["WealthSnapshotUpcomingDues"];
            /** @description The date every source contributes, for the freshness screen. Newest first; on one day ASSET, LIABILITY, EXCHANGE_RATE, then by Vietnamese name and id. */
            sourceDates?: components["schemas"]["WealthSnapshotSourceDate"][];
            /** @description Every asset, largest valueVnd first (unconverted last), then by Vietnamese name, then id. Every asset total sums these. */
            assets?: components["schemas"]["WealthSnapshotAsset"][];
            /** @description Every liability, largest outstandingBalanceVnd first (unconverted last), then by Vietnamese name, then id. */
            liabilities?: components["schemas"]["WealthSnapshotLiability"][];
        };
        /** @description The date one source contributes to the snapshot. */
        WealthSnapshotSourceDate: {
            /**
             * @example ASSET
             * @enum {string}
             */
            sourceType?: "ASSET" | "LIABILITY" | "EXCHANGE_RATE";
            /**
             * Format: uuid
             * @description The asset or liability; null for EXCHANGE_RATE.
             * @example 6a1f3c9e-2b47-4d85-9e10-c7b4a2d8f531
             */
            sourceId?: string | null;
            /**
             * @description Its name; null for EXCHANGE_RATE.
             * @example Danh mục cổ phiếu HOSE
             */
            name?: string | null;
            /**
             * Format: date
             * @description An asset's valuationDate, the day (in timeZone) a liability was last saved, or the settings rate's effectiveDate. The settings rate is listed only when it converted an asset.
             * @example 2026-09-19
             */
            date?: string;
        };
        /** @description A sum over records that may include unconverted USD ones. amountVnd is null when any record is excluded; knownAmountVnd is always the sum of the converted records. */
        WealthSnapshotTotal: {
            /**
             * @description The total, or null when excludedRecordCount > 0.
             * @example 12002000000
             */
            amountVnd?: number | null;
            /**
             * @description The sum of the records that were converted.
             * @example 12002000000
             */
            knownAmountVnd?: number;
            /**
             * Format: int32
             * @description Every record in the set.
             * @example 11
             */
            recordCount?: number;
            /**
             * Format: int32
             * @description Records left out for want of a rate: the settings rate for an asset, the liability's own rate for a liability.
             * @example 0
             */
            excludedRecordCount?: number;
        };
        /** @description Liability dates on or before asOfDate + windowDays, past ones included. */
        WealthSnapshotUpcomingDues: {
            /**
             * Format: int32
             * @description How many days ahead of asOfDate count as upcoming.
             * @example 30
             */
            windowDays?: number;
            /**
             * Format: date
             * @description asOfDate + windowDays, included.
             * @example 2026-12-22
             */
            windowEnd?: string;
            /** @description By dueDate, PAYMENT before MATURITY, then Vietnamese name, then liabilityId. */
            items?: components["schemas"]["WealthSnapshotDue"][];
        };
        /** @description One rule's result. */
        SnapshotInsight: {
            /**
             * @description The rule. A stable constant the client maps to its copy.
             * @example CATEGORY_CONCENTRATION
             * @enum {string}
             */
            ruleId?: "CATEGORY_CONCENTRATION" | "DEBT_TO_ASSET_RATIO" | "LOW_LIQUIDITY_SHARE" | "UPCOMING_LIABILITY_DUE" | "STALE_VALUATION" | "STALE_EXCHANGE_RATE";
            /**
             * @description ATTENTION when observed.value compares with threshold.value as threshold.comparison says; OK when it does not; UNAVAILABLE when nothing could be observed.
             * @example ATTENTION
             * @enum {string}
             */
            status?: "ATTENTION" | "OK" | "UNAVAILABLE";
            /** @description What the rule measured; null exactly when status is UNAVAILABLE. */
            observed?: components["schemas"]["SnapshotInsightObserved"] | null;
            threshold?: components["schemas"]["SnapshotInsightThreshold"];
            /** @description The source records behind the observation, for links to them. Shares: the assets of the largest category, or the LOW ones. Debt: every liability. Due: every date within the window when ATTENTION, else the nearest one. Valuation: every stale asset oldest first when ATTENTION, else the oldest. Rate: the settings rate, then every USD asset it converts; USD liabilities carry their own rate and are not listed. Unavailable for want of a rate: the USD records that need one. */
            evidence?: components["schemas"]["SnapshotInsightEvidence"][];
            /**
             * @description Why nothing could be observed; null unless status is UNAVAILABLE.
             * @enum {string|null}
             */
            unavailableReason?: "NO_ASSETS" | "NO_LIABILITIES" | "NO_DUE_DATES" | "MISSING_EXCHANGE_RATE" | "ZERO_TOTAL_ASSETS" | null;
        };
        /** @description One source record and the figures the rule read from it. */
        SnapshotInsightEvidence: {
            /**
             * @example ASSET
             * @enum {string}
             */
            sourceType?: "ASSET" | "LIABILITY" | "EXCHANGE_RATE";
            /**
             * Format: uuid
             * @description GET /api/v1/assets/{id} or /api/v1/liabilities/{id} reads it; null for EXCHANGE_RATE, which GET /api/v1/settings/exchange-rate reads.
             * @example 6a1f3c9e-2b47-4d85-9e10-c7b4a2d8f531
             */
            sourceId?: string | null;
            /**
             * @description null for EXCHANGE_RATE.
             * @example Căn hộ Thảo Điền
             */
            name?: string | null;
            /**
             * @description The asset or liability category code; null for EXCHANGE_RATE.
             * @example REAL_ESTATE
             */
            category?: string | null;
            /**
             * @description HIGH, MEDIUM or LOW for an asset; null otherwise.
             * @example LOW
             */
            liquidity?: string | null;
            /**
             * @description Which date this row carries: an asset's VALUATION_DATE, a liability's UPDATED_ON (the day in timeZone it was last saved), NEXT_PAYMENT_DATE, MATURITY_DATE, or the RATE_EFFECTIVE_DATE.
             * @example VALUATION_DATE
             * @enum {string}
             */
            dateKind?: "VALUATION_DATE" | "UPDATED_ON" | "NEXT_PAYMENT_DATE" | "MATURITY_DATE" | "RATE_EFFECTIVE_DATE";
            /**
             * Format: date
             * @example 2026-10-07
             */
            date?: string;
            /**
             * Format: int32
             * @description asOfDate minus date, for VALUATION_DATE, UPDATED_ON and RATE_EFFECTIVE_DATE; null otherwise.
             * @example 48
             */
            ageDays?: number | null;
            /**
             * Format: int32
             * @description date minus asOfDate, for NEXT_PAYMENT_DATE and MATURITY_DATE, negative when overdue; null otherwise.
             */
            daysUntilDue?: number | null;
            /** @description date is before asOfDate; set on due rows only. */
            overdue?: boolean | null;
            /**
             * @description In the record's currency: an asset's value, a liability's outstanding balance, the recurring payment for NEXT_PAYMENT_DATE (null when none is stated) or the balance for MATURITY_DATE; null for EXCHANGE_RATE.
             * @example 7500000000
             */
            amount?: number | null;
            /**
             * @description null for EXCHANGE_RATE.
             * @example VND
             * @enum {string|null}
             */
            currency?: "VND" | "USD" | null;
            /**
             * @description amount in VND; null when amount is null or it is USD without a rate (the settings rate for an asset, its own rate for a liability).
             * @example 7500000000
             */
            amountVnd?: number | null;
            /** @description VND for one USD: the settings rate on the EXCHANGE_RATE row, and the liability's own rate on a USD LIABILITY row. Null on ASSET rows and VND liabilities. */
            usdToVndRate?: number | null;
        };
        /** @description The measured value and how it was obtained. */
        SnapshotInsightObserved: {
            /**
             * @description A FRACTION with six decimals, HALF_UP (0.624896 is 62.4896 %), or whole DAYS (negative for an overdue due date).
             * @example 0.624896
             */
            value?: number;
            /**
             * @example FRACTION
             * @enum {string}
             */
            unit?: "FRACTION" | "DAYS";
            /**
             * @description The largest asset category for CATEGORY_CONCENTRATION; null otherwise.
             * @example REAL_ESTATE
             */
            subject?: string | null;
            /**
             * @description For a FRACTION, the VND amount divided; null for DAYS.
             * @example 7500000000
             */
            numeratorVnd?: number | null;
            /**
             * @description For a FRACTION, the VND amount divided by; null for DAYS.
             * @example 12002000000
             */
            denominatorVnd?: number | null;
            /**
             * Format: date
             * @description For DAYS, the date counted: the nearest due date, the oldest valuation date or the rate's effective date; null for a FRACTION.
             */
            date?: string | null;
        };
        /** @description The system reference threshold the rule was judged against. */
        SnapshotInsightThreshold: {
            /**
             * @description GREATER_THAN: ATTENTION when observed.value > value. LESS_THAN: ATTENTION when observed.value < value. AT_MOST: ATTENTION when observed.value <= value.
             * @example GREATER_THAN
             * @enum {string}
             */
            comparison?: "GREATER_THAN" | "LESS_THAN" | "AT_MOST";
            /** @example 0.5 */
            value?: number;
            /**
             * @example FRACTION
             * @enum {string}
             */
            unit?: "FRACTION" | "DAYS";
        };
        /** @description Every system reference threshold in force, configured centrally under rikkaus.snapshot.insights. Returned so a result can be reproduced after the configuration changes. */
        SnapshotInsightThresholds: {
            /**
             * @description CATEGORY_CONCENTRATION is ATTENTION above this share.
             * @example 0.5
             */
            maxCategoryShare?: number;
            /**
             * @description DEBT_TO_ASSET_RATIO is ATTENTION above this ratio.
             * @example 0.4
             */
            maxDebtToAssetRatio?: number;
            /**
             * @description LOW_LIQUIDITY_SHARE is ATTENTION when the liquid (HIGH) share is below this.
             * @example 0.2
             */
            minLiquidShare?: number;
            /**
             * Format: int32
             * @description UPCOMING_LIABILITY_DUE is ATTENTION when the nearest due date is at most this many days after asOfDate, an overdue one included.
             * @example 30
             */
            dueWindowDays?: number;
            /**
             * Format: int32
             * @description STALE_VALUATION is ATTENTION above this age in days.
             * @example 30
             */
            maxValuationAgeDays?: number;
            /**
             * Format: int32
             * @description STALE_EXCHANGE_RATE is ATTENTION above this age in days.
             * @example 5
             */
            maxExchangeRateAgeDays?: number;
        };
        /** @description The six wealth snapshot insight rules judged for the signed-in user, with their evidence. */
        SnapshotInsightsResponse: {
            /**
             * Format: date
             * @description Today in timeZone; every age and due day counts from it.
             * @example 2026-11-24
             */
            asOfDate?: string;
            /**
             * @description The zone asOfDate is read in.
             * @example Asia/Ho_Chi_Minh
             */
            timeZone?: string;
            /**
             * @description The wealth snapshot's own flag: false when a USD asset could not be converted for want of a settings rate, or a USD liability has no rate of its own.
             * @example true
             */
            complete?: boolean;
            thresholds?: components["schemas"]["SnapshotInsightThresholds"];
            /** @description Always six, in the order CATEGORY_CONCENTRATION, DEBT_TO_ASSET_RATIO, LOW_LIQUIDITY_SHARE, UPCOMING_LIABILITY_DUE, STALE_VALUATION, STALE_EXCHANGE_RATE. */
            insights?: components["schemas"]["SnapshotInsight"][];
        };
        MetaResponse: {
            application?: string;
            apiVersion?: string;
            buildVersion?: string;
            /** Format: date-time */
            serverTime?: string;
        };
        /** @description One support session on this member, past or live. */
        SupportAccessEntry: {
            /**
             * Format: uuid
             * @example 5e2d9a14-7c3b-4f61-8e05-2a9b6c1d7f48
             */
            sessionId?: string;
            /** @example Trịnh Thiện */
            adminDisplayName?: string | null;
            /** @example Kiểm tra số dư USD hiển thị sai */
            reason?: string;
            /**
             * Format: date-time
             * @example 2026-12-03T15:40:00Z
             */
            startedAt?: string;
            /**
             * Format: date-time
             * @description Null while the session is live.
             * @example 2026-12-03T15:52:00Z
             */
            endedAt?: string | null;
            /**
             * @description Null while the session is live.
             * @example EXITED
             * @enum {string|null}
             */
            endCause?: "EXITED" | "EXPIRED" | "CONSENT_WITHDRAWN" | "REVOKED" | null;
            /**
             * Format: int32
             * @description Requests the Admin made during the session.
             * @example 14
             */
            requestCount?: number;
        };
        /** @description What deleting this record does to other stored records and to computed views, read from the database at the moment of the request. */
        DeletionImpact: {
            /**
             * @description The kind of record being deleted.
             * @example ASSET
             * @enum {string}
             */
            recordType?: "ASSET" | "ASSET_VALUATION" | "LIABILITY" | "CASH_FLOW_ENTRY" | "GOAL";
            /**
             * Format: uuid
             * @description The record being deleted.
             */
            recordId?: string;
            /**
             * @description True when at least one linkedEffects entry is UNLINKED. A DELETE of this record then answers 409 linked-records unless it carries confirm=true.
             * @example true
             */
            confirmationRequired?: boolean;
            /** @description Stored records the delete removes or changes. Only kinds with at least one affected record appear. */
            linkedEffects?: components["schemas"]["LinkedRecordEffect"][];
            /** @description Computed views that will no longer include this record. Descriptive: nothing is stored for them and nothing is counted. */
            derivedEffects?: ("CASH_FLOW_OCCURRENCES" | "MONTHLY_CASH_FLOW_REPORTS" | "CASH_FLOW_FORECAST")[];
        };
        /** @description One kind of stored record the delete reaches, and what happens to it. */
        LinkedRecordEffect: {
            /**
             * @description The kind of record affected.
             * @example LIABILITY
             * @enum {string}
             */
            recordType?: "ASSET" | "ASSET_VALUATION" | "LIABILITY" | "CASH_FLOW_ENTRY" | "GOAL";
            /**
             * @description DELETED: removed together with the record. UNLINKED: kept, with the field named in field set to null.
             * @example UNLINKED
             * @enum {string}
             */
            effect?: "DELETED" | "UNLINKED";
            /**
             * @description For UNLINKED, the response member that becomes null on each affected record. Null for DELETED.
             * @example collateralAssetId
             */
            field?: string | null;
            /**
             * Format: int64
             * @description How many records are affected. Always at least 1.
             * @example 1
             */
            count?: number;
            /** @description The affected records, for UNLINKED. Empty for DELETED, where only the count is given. */
            records?: components["schemas"]["LinkedRecordReference"][];
        };
        /** @description An affected record, identified for display. */
        LinkedRecordReference: {
            /**
             * Format: uuid
             * @description The affected record's identifier.
             */
            id?: string;
            /**
             * @description The user's label for it: a liability's name, a cash-flow entry's notes. Null for an entry recorded without notes.
             * @example Vay mua nhà Vietcombank
             */
            label?: string | null;
            /**
             * @description The affected record's category constant.
             * @example BANK_LOAN
             */
            category?: string;
        };
        /** @description A goal template: a type and the suggested defaults for a new goal of that type. */
        GoalTemplateResponse: {
            /**
             * @description The type a goal created from this template carries.
             * @example EMERGENCY_FUND
             * @enum {string}
             */
            type?: "EMERGENCY_FUND" | "HOME_PURCHASE" | "EDUCATION" | "RETIREMENT" | "NET_WORTH_GROWTH" | "DEBT_REDUCTION" | "OTHER_GOAL";
            /**
             * @description The suggested expected annual return, in percent. A suggestion, not a promise.
             * @example 3
             */
            defaultExpectedAnnualReturnPercent?: number;
            /**
             * Format: int32
             * @description How many months from today to suggest as the target date.
             * @example 18
             */
            defaultHorizonMonths?: number;
            /**
             * @description Which amount the form should suggest, and from what figure the client already holds.
             * @example TARGET_FROM_SIX_MONTHS_OF_EXPENSES
             * @enum {string}
             */
            amountPrefill?: "NONE" | "TARGET_FROM_SIX_MONTHS_OF_EXPENSES" | "ALLOCATED_FROM_CURRENT_NET_WORTH" | "TARGET_FROM_TOTAL_LIABILITIES";
        };
        /** @description A goal's projection on today's date in Asia/Ho_Chi_Minh. Computed on every read and never stored. The method is stated in `method` and in docs/api-contract-conventions.md. */
        GoalProjection: {
            /**
             * Format: uuid
             * @description The projected goal's identifier.
             * @example 9d4b1f68-2c7e-4a35-b8f0-6e1a5d3c7b92
             */
            goalId?: string;
            /**
             * @description The goal's name.
             * @example Mua nhà cho con
             */
            goalName?: string;
            /**
             * @description The currency every amount is in. Always VND.
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * Format: date
             * @description The reference day: today in Asia/Ho_Chi_Minh.
             * @example 2026-11-22
             */
            asOfDate?: string;
            /**
             * @description ACTIVE when at least one contribution month remains; DUE_THIS_MONTH when the target date is today or later this month; EXPIRED when it is before asOfDate.
             * @example ACTIVE
             * @enum {string}
             */
            timeline?: "ACTIVE" | "DUE_THIS_MONTH" | "EXPIRED";
            /**
             * @description Whether the allocated amount already meets the target amount.
             * @example false
             */
            targetReached?: boolean;
            /**
             * @description currentAllocatedAmount / targetAmount × 100, rounded down to 2 decimals, at most 100.
             * @example 40
             */
            completionPercent?: number;
            /**
             * @description targetAmount − currentAllocatedAmount, never below 0.
             * @example 1800000000
             */
            remainingAmount?: number;
            /**
             * Format: int32
             * @description Contribution months from the month after asOfDate through the target month, both included. 0 when DUE_THIS_MONTH or EXPIRED.
             * @example 57
             */
            remainingMonths?: number;
            /**
             * Format: int32
             * @description Days since the target date. Null unless EXPIRED.
             * @example 22
             */
            daysPastTargetDate?: number | null;
            /**
             * @description The level monthly contribution that reaches the target, rounded up to a whole 1,000 VND; 0.00 when nothing more is needed. Null when not ACTIVE, or when the expected return is missing and the goal is not yet funded.
             * @example 21371000
             */
            requiredMonthlyContribution?: number | null;
            /**
             * @description plannedMonthlyContribution / requiredMonthlyContribution × 100, rounded down to 2 decimals; 100.00 when nothing is required. Null when either is unavailable.
             * @example 116.98
             */
            contributionCoveragePercent?: number | null;
            /**
             * @description Coverage against the system reference thresholds in the assumptions. Null whenever the coverage is unavailable, including every DUE_THIS_MONTH and EXPIRED goal.
             * @example ON_TRACK
             * @enum {string|null}
             */
            status?: "ON_TRACK" | "AT_RISK" | "BEHIND" | null;
            /** @description The projected amount at the target date as its two parts. Null unless ACTIVE with both a planned contribution and an expected return. */
            projectedAtTargetDate?: components["schemas"]["GoalProjectionBreakdown"] | null;
            /** @description Intermediate figures for redoing the arithmetic. Null unless ACTIVE with an expected return. */
            calculation?: components["schemas"]["GoalProjectionCalculation"] | null;
            /** @description Why each null output is null. Empty when every output is available. */
            unavailableReasons?: ("TARGET_DATE_PASSED" | "NO_CONTRIBUTION_MONTH" | "PLANNED_MONTHLY_CONTRIBUTION_MISSING" | "EXPECTED_ANNUAL_RETURN_MISSING")[];
            /** @description Every assumption behind the projection, in a fixed order, with who supplied it. */
            assumptions?: components["schemas"]["GoalProjectionAssumption"][];
            /** @description The projection method in words. */
            method?: components["schemas"]["GoalProjectionMethod"];
            /**
             * @description States that the expected return is the user's assumption and is not guaranteed.
             * @example The expected annual return is the user's own assumption, not a guaranteed, promised or predicted return. Projected amounts illustrate what the entered figures would produce if that return were earned every month; actual results will differ.
             */
            disclaimer?: string;
        };
        /** @description One line of the assumption ledger. */
        GoalProjectionAssumption: {
            /**
             * @description Which assumption.
             * @example EXPECTED_ANNUAL_RETURN_PERCENT
             * @enum {string}
             */
            key?: "TARGET_AMOUNT" | "CURRENT_ALLOCATED_AMOUNT" | "TARGET_DATE" | "PLANNED_MONTHLY_CONTRIBUTION" | "EXPECTED_ANNUAL_RETURN_PERCENT" | "AS_OF_DATE" | "TIME_ZONE" | "FIRST_CONTRIBUTION_MONTH" | "COMPOUNDING" | "CONTRIBUTION_TIMING" | "REQUIRED_CONTRIBUTION_ROUNDING" | "ON_TRACK_MIN_COVERAGE_PERCENT" | "AT_RISK_MIN_COVERAGE_PERCENT" | "INFLATION" | "TAXES_AND_FEES" | "RETURN_VARIABILITY" | "CASH_FLOW_LINK";
            /**
             * @description USER_ENTERED on the goal, a SYSTEM convention, or NOT_MODELLED by the projection.
             * @example USER_ENTERED
             * @enum {string}
             */
            source?: "USER_ENTERED" | "SYSTEM" | "NOT_MODELLED";
            /**
             * @description The value as canonical text: a plain decimal, an ISO date or month, or an identifier. Null when the user did not state it or it is NOT_MODELLED.
             * @example 6.00
             */
            value?: string | null;
        };
        /** @description The projected amount at the target date, in two parts. */
        GoalProjectionBreakdown: {
            /**
             * @description currentAllocatedAmount × g, rounded to whole VND by dropping the fraction; written with 2 decimals.
             * @example 1594581665
             */
            fromAllocated?: number;
            /**
             * @description plannedMonthlyContribution × (g − 1) / r, or × n when r = 0, rounded to whole VND by dropping the fraction; written with 2 decimals.
             * @example 1644090271
             */
            fromContributions?: number;
            /**
             * @description fromAllocated + fromContributions, exactly.
             * @example 3238671936
             */
            total?: number;
            /**
             * @description total − targetAmount. Positive is a surplus, negative a shortfall.
             * @example 238671936
             */
            gapToTarget?: number;
        };
        /** @description Intermediate figures, rounded for display only. */
        GoalProjectionCalculation: {
            /**
             * @description expectedAnnualReturnPercent / 12, in percent, rounded half up to 6 decimals.
             * @example 0.5
             */
            monthlyRatePercent?: number;
            /**
             * @description g = (1 + r)^n, rounded half up to 10 decimals.
             * @example 1.3288180543
             */
            growthFactor?: number;
        };
        /** @description The projection method in words, as implemented. */
        GoalProjectionMethod: {
            /** @example FUTURE_VALUE_MONTHLY_COMPOUNDING */
            name?: string;
            remainingMonths?: string;
            monthlyRate?: string;
            projectedAmount?: string;
            requiredMonthlyContribution?: string;
            status?: string;
            rounding?: string;
        };
        /** @description Two days, both included. */
        DateRange: {
            /**
             * Format: date
             * @example 2026-12-01
             */
            from?: string;
            /**
             * Format: date
             * @example 2027-02-28
             */
            to?: string;
        };
        /** @description Every input a figure depends on that is not a record, so the result can be reproduced: the day, the month, the forecast horizon, the obligation window, the category groups and the declared rate. */
        FinancialHealthAssumptions: {
            /**
             * Format: date
             * @description Today in timeZone; the default month and both windows count from it.
             * @example 2026-11-27
             */
            asOfDate?: string;
            /** @example Asia/Ho_Chi_Minh */
            timeZone?: string;
            /**
             * @description The month the cash-flow indicators read, YYYY-MM: the query's month or the current one.
             * @example 2026-11
             */
            month?: string;
            /**
             * Format: date
             * @example 2026-11-01
             */
            monthFrom?: string;
            /**
             * Format: date
             * @example 2026-11-30
             */
            monthTo?: string;
            /** @description The forecast FORECAST_MINIMUM_CASH_BALANCE reads: always the three months after the current one, as GET /api/v1/cash-flow-forecast without from, whatever month is asked for. */
            forecastHorizon?: components["schemas"]["DateRange"];
            /** @description asOfDate to asOfDate plus thresholds.dueWindowDays, both included: where LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS looks for obligations. */
            obligationWindow?: components["schemas"]["DateRange"];
            /**
             * @description The asset categories of the liquid group, the reserve's numerator.
             * @example [
             *       "CASH",
             *       "BANK_ACCOUNT",
             *       "TERM_DEPOSIT"
             *     ]
             */
            liquidAssetCategories?: string[];
            /**
             * @description The asset categories the forecast starts from and the liquidity rule compares with what falls due.
             * @example [
             *       "CASH",
             *       "BANK_ACCOUNT"
             *     ]
             */
            cashAccountCategories?: string[];
            /** @description The expense categories counted as essential, configured under rikkaus.cashflow.health.essential-categories. */
            essentialCategories?: ("SALARY" | "BUSINESS_INCOME" | "RENTAL_INCOME" | "DIVIDEND" | "DEPOSIT_INTEREST" | "BOND_OR_FUND_INCOME" | "OTHER_INCOME" | "LIVING_COSTS" | "HOUSING" | "EDUCATION" | "HEALTHCARE" | "INSURANCE" | "TAX_AND_FEES" | "DEBT_PRINCIPAL_PAYMENT" | "INTEREST_PAYMENT" | "OTHER_EXPENSE")[];
            /** @description The only categories counted as debt payments; a HOUSING entry linked to the same loan is not added. */
            debtPaymentCategories?: ("SALARY" | "BUSINESS_INCOME" | "RENTAL_INCOME" | "DIVIDEND" | "DEPOSIT_INTEREST" | "BOND_OR_FUND_INCOME" | "OTHER_INCOME" | "LIVING_COSTS" | "HOUSING" | "EDUCATION" | "HEALTHCARE" | "INSURANCE" | "TAX_AND_FEES" | "DEBT_PRINCIPAL_PAYMENT" | "INTEREST_PAYMENT" | "OTHER_EXPENSE")[];
            /** @description The declared USD/VND rate every USD record was converted with; null when none is declared. */
            exchangeRate?: components["schemas"]["FinancialHealthExchangeRate"] | null;
        };
        /** @description How the value was obtained and the records behind it. */
        FinancialHealthCalculation: {
            /**
             * @example LIQUID_ASSETS_OVER_MONTHLY_RECURRING_ESSENTIAL_EXPENSE
             * @enum {string}
             */
            formula?: "LIQUID_ASSETS_OVER_MONTHLY_RECURRING_ESSENTIAL_EXPENSE" | "DEBT_PAYMENTS_OVER_INCOME" | "LOWEST_PROJECTED_CASH_BALANCE" | "ASSET_LINKED_INCOME_OVER_INCOME" | "ESSENTIAL_EXPENSE_OVER_EXPENSE";
            /**
             * @description The VND amount divided: the sum of the NUMERATOR or SHARE_PART sources with an amountVnd. null for the minimum balance and when UNAVAILABLE.
             * @example 1850000000
             */
            numeratorVnd?: number | null;
            /**
             * @description The VND amount divided by: the sum of the DENOMINATOR sources' monthly equivalents for the reserve, the month's total income or expense for a share or the burden. null for the minimum balance and when UNAVAILABLE.
             * @example 61600000
             */
            denominatorVnd?: number | null;
            /** @description For FORECAST_MINIMUM_CASH_BALANCE: the month of recurring essential expense the value is banded against (OK at and above it, WATCH from zero, ATTENTION below zero); null otherwise or when it cannot be known. */
            referenceVnd?: number | null;
            /**
             * Format: date
             * @description For FORECAST_MINIMUM_CASH_BALANCE: the earliest date the lowest balance is reached.
             */
            observedOn?: string | null;
            /** @description The records behind the figure, a USD one without a declared rate with amountVnd null. Reserve: liquid assets (NUMERATOR) and recurring essential expenses (DENOMINATOR). Burden: debt payments (NUMERATOR) and income occurrences (DENOMINATOR). Shares: the month's income or expense occurrences, SHARE_PART or SHARE_REST. Minimum balance: OPENING_BALANCE accounts, then every PROJECTED_INCOME and PROJECTED_EXPENSE amount up to observedOn, so the opening balance plus them is value. */
            sources?: components["schemas"]["FinancialHealthSource"][];
        };
        /** @description The declared rate: VND for one USD, and the day the user says it was true. */
        FinancialHealthExchangeRate: {
            /** @example 25100 */
            usdToVndRate?: number;
            /**
             * Format: date
             * @example 2026-09-12
             */
            effectiveDate?: string;
        };
        /** @description One indicator. */
        FinancialHealthIndicator: {
            /**
             * @description A stable constant the client maps to its copy.
             * @example EMERGENCY_RESERVE_MONTHS
             * @enum {string}
             */
            indicatorId?: "EMERGENCY_RESERVE_MONTHS" | "DEBT_PAYMENT_BURDEN" | "FORECAST_MINIMUM_CASH_BALANCE" | "PASSIVE_INCOME_SHARE" | "ESSENTIAL_EXPENSE_SHARE";
            /**
             * @description COMPLETE: every input read and converted. PARTIAL: computed from what could be converted, a USD record left out for want of a rate (or, for the minimum balance, a forecast record the user can fix). UNAVAILABLE: nothing could be computed.
             * @example COMPLETE
             * @enum {string}
             */
            availability?: "COMPLETE" | "PARTIAL" | "UNAVAILABLE";
            /**
             * @description MONTHS at one decimal, a FRACTION at six (HALF_UP), or VND at two; null exactly when UNAVAILABLE. Never 0 in place of a missing denominator.
             * @example 30
             */
            value?: number | null;
            /**
             * @example MONTHS
             * @enum {string}
             */
            unit?: "MONTHS" | "FRACTION" | "VND";
            /**
             * @description OK, WATCH or ATTENTION against thresholds (the minimum balance against calculation.referenceVnd and zero); HIGH, MEDIUM or LOW for PASSIVE_INCOME_SHARE, informational only. null when not determined.
             * @example OK
             * @enum {string|null}
             */
            band?: "OK" | "WATCH" | "ATTENTION" | "HIGH" | "MEDIUM" | "LOW" | null;
            /**
             * @description Why band is null; null when band is set.
             * @enum {string|null}
             */
            bandNotDeterminedReason?: "INDICATOR_UNAVAILABLE" | "PARTIAL_INPUTS" | "NO_RECURRING_ESSENTIAL_EXPENSES" | null;
            /**
             * @description Why nothing could be computed; set exactly when UNAVAILABLE.
             * @enum {string|null}
             */
            unavailableReason?: "NO_LIQUID_ASSETS" | "NO_RECURRING_ESSENTIAL_EXPENSES" | "NO_INCOME" | "NO_EXPENSES" | "NO_CASH_ACCOUNTS" | "NO_LIABILITIES" | "NO_CASH_FLOW_IN_MONTH" | "MISSING_EXCHANGE_RATE" | "FORECAST_INCOMPLETE" | null;
            /**
             * @description What the value leaves out; set exactly when PARTIAL.
             * @enum {string|null}
             */
            partialReason?: "NO_LIQUID_ASSETS" | "NO_RECURRING_ESSENTIAL_EXPENSES" | "NO_INCOME" | "NO_EXPENSES" | "NO_CASH_ACCOUNTS" | "NO_LIABILITIES" | "NO_CASH_FLOW_IN_MONTH" | "MISSING_EXCHANGE_RATE" | "FORECAST_INCOMPLETE" | null;
            calculation?: components["schemas"]["FinancialHealthCalculation"];
        };
        /** @description The measured value. */
        FinancialHealthObserved: {
            /**
             * @description Spending: income minus expense, VND. Forecast: the lowest projected balance, VND. Reserve, burden: the indicator's value. Liquidity: cash and bank accounts, VND. Concentration: the largest category's share, FRACTION.
             * @example 0.733333
             */
            value?: number;
            /**
             * @example FRACTION
             * @enum {string}
             */
            unit?: "MONTHS" | "FRACTION" | "VND";
            /**
             * @description The largest income category for INCOME_CONCENTRATION; null otherwise.
             * @example SALARY
             */
            subject?: string | null;
            /**
             * Format: date
             * @description The date of the lowest balance for FORECAST_CASH_NEGATIVE; null otherwise.
             */
            date?: string | null;
        };
        /** @description The signed-in user's five financial-health indicators and six insight rules for one month. */
        FinancialHealthResponse: {
            assumptions?: components["schemas"]["FinancialHealthAssumptions"];
            thresholds?: components["schemas"]["FinancialHealthThresholds"];
            /** @description Always five, in the order EMERGENCY_RESERVE_MONTHS, DEBT_PAYMENT_BURDEN, FORECAST_MINIMUM_CASH_BALANCE, PASSIVE_INCOME_SHARE, ESSENTIAL_EXPENSE_SHARE. */
            indicators?: components["schemas"]["FinancialHealthIndicator"][];
            /** @description Always six, in the order SPENDING_EXCEEDS_INCOME, FORECAST_CASH_NEGATIVE, RESERVE_BELOW_REFERENCE, HIGH_DEBT_PAYMENT_BURDEN, LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS, INCOME_CONCENTRATION. */
            rules?: components["schemas"]["FinancialHealthRule"][];
        };
        /** @description One rule's result. */
        FinancialHealthRule: {
            /**
             * @example INCOME_CONCENTRATION
             * @enum {string}
             */
            ruleId?: "SPENDING_EXCEEDS_INCOME" | "FORECAST_CASH_NEGATIVE" | "RESERVE_BELOW_REFERENCE" | "HIGH_DEBT_PAYMENT_BURDEN" | "LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS" | "INCOME_CONCENTRATION";
            /**
             * @description ATTENTION when observed.value compares with threshold.value as threshold.comparison says; OK when it does not; NOT_EVALUATED when it could not be judged. Never OK over a partial or unavailable input.
             * @example ATTENTION
             * @enum {string}
             */
            status?: "ATTENTION" | "OK" | "NOT_EVALUATED";
            /**
             * @description The indicator whose value the rule judges; null when it reads the records itself.
             * @enum {string|null}
             */
            dependsOn?: "EMERGENCY_RESERVE_MONTHS" | "DEBT_PAYMENT_BURDEN" | "FORECAST_MINIMUM_CASH_BALANCE" | "PASSIVE_INCOME_SHARE" | "ESSENTIAL_EXPENSE_SHARE" | null;
            /** @description What the rule measured; null exactly when NOT_EVALUATED. */
            observed?: components["schemas"]["FinancialHealthObserved"] | null;
            threshold?: components["schemas"]["FinancialHealthThreshold"];
            /** @description The records behind the judgement. A rule on an indicator: that indicator's sources. Spending: the month's occurrences. Liquidity: the CASH_ACCOUNT assets, then every PAYMENT_DUE and MATURITY_DUE in the window by date. Concentration: the occurrences of the largest category. */
            evidence?: components["schemas"]["FinancialHealthSource"][];
            /**
             * @description Why the rule was not judged; set exactly when NOT_EVALUATED.
             * @enum {string|null}
             */
            notEvaluatedReason?: "INDICATOR_PARTIAL" | "INDICATOR_UNAVAILABLE" | "NO_CASH_FLOW_IN_MONTH" | "NO_INCOME" | "NO_CASH_ACCOUNTS" | "NO_LIABILITIES" | "MISSING_EXCHANGE_RATE" | null;
        };
        /** @description One source record and the figures read from it. */
        FinancialHealthSource: {
            /**
             * @example CASH_FLOW_ENTRY
             * @enum {string}
             */
            sourceType?: "CASH_FLOW_ENTRY" | "ASSET" | "LIABILITY";
            /**
             * Format: uuid
             * @description GET /api/v1/cash-flow-entries/{id}, /api/v1/assets/{id} or /api/v1/liabilities/{id} reads it.
             * @example 6a1f3c9e-2b47-4d85-9e10-c7b4a2d8f531
             */
            sourceId?: string;
            /**
             * @description The record's category code.
             * @example SALARY
             */
            category?: string;
            /**
             * @example SHARE_REST
             * @enum {string}
             */
            role?: "NUMERATOR" | "DENOMINATOR" | "SHARE_PART" | "SHARE_REST" | "OPENING_BALANCE" | "PROJECTED_INCOME" | "PROJECTED_EXPENSE" | "INCOME" | "EXPENSE" | "CASH_ACCOUNT" | "PAYMENT_DUE" | "MATURITY_DUE";
            /**
             * Format: date
             * @description The occurrence date of a month's line, the effective date of a recurring essential expense, an asset's valuation date, a projected date, or a due date.
             * @example 2026-11-05
             */
            date?: string;
            /**
             * @description In the record's own currency.
             * @example 132000000
             */
            amount?: number;
            /**
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * @description amount in VND; null when it is USD and no rate is declared.
             * @example 132000000
             */
            amountVnd?: number | null;
            /**
             * @description MONTHLY, QUARTERLY or YEARLY for a recurring entry, a liability's payment frequency; null for a one-time entry or an asset.
             * @example MONTHLY
             */
            cadence?: string | null;
            /** @description For a reserve DENOMINATOR row: amountVnd divided by the months its cadence spans (1, 3 or 12), HALF_UP to two decimals; null otherwise. */
            monthlyEquivalentVnd?: number | null;
        };
        /** @description What the rule was judged against. */
        FinancialHealthThreshold: {
            /**
             * @description LESS_THAN: ATTENTION when observed.value < value. GREATER_THAN: when >.
             * @example GREATER_THAN
             * @enum {string}
             */
            comparison?: "LESS_THAN" | "GREATER_THAN";
            /**
             * @description Zero for spending and forecast, a configured value, or for liquidity the VND sum of the obligations in assumptions.obligationWindow; null only when that sum holds a USD amount with no declared rate.
             * @example 0.6
             */
            value?: number | null;
            /**
             * @example FRACTION
             * @enum {string}
             */
            unit?: "MONTHS" | "FRACTION" | "VND";
            /**
             * @description The rikkaus.cashflow.health property the value comes from (for liquidity, the window it is summed over); null for a threshold fixed by the rule.
             * @example max-income-source-share
             */
            property?: string | null;
        };
        /** @description Every system reference value in force, configured centrally under rikkaus.cashflow.health. The review fixture of design #81, not an approved business configuration. A value equal to a limit is not beyond it. */
        FinancialHealthThresholds: {
            /**
             * @description EMERGENCY_RESERVE_MONTHS is OK at and above this.
             * @example 6
             */
            reserveOkMinMonths?: number;
            /**
             * @description EMERGENCY_RESERVE_MONTHS is ATTENTION below this and WATCH from here to reserveOkMinMonths; RESERVE_BELOW_REFERENCE fires below it.
             * @example 3
             */
            minReserveMonths?: number;
            /**
             * @description DEBT_PAYMENT_BURDEN is OK at and below this.
             * @example 0.25
             */
            debtBurdenOkMax?: number;
            /**
             * @description DEBT_PAYMENT_BURDEN is WATCH up to this and ATTENTION above it; HIGH_DEBT_PAYMENT_BURDEN fires above it.
             * @example 0.35
             */
            maxDebtPaymentBurden?: number;
            /**
             * @description PASSIVE_INCOME_SHARE is HIGH at and above this.
             * @example 0.5
             */
            passiveIncomeHighMin?: number;
            /**
             * @description PASSIVE_INCOME_SHARE is MEDIUM at and above this, LOW below.
             * @example 0.2
             */
            passiveIncomeMediumMin?: number;
            /**
             * @description ESSENTIAL_EXPENSE_SHARE is OK at and below this.
             * @example 0.7
             */
            essentialShareOkMax?: number;
            /**
             * @description ESSENTIAL_EXPENSE_SHARE is WATCH up to this and ATTENTION above it.
             * @example 0.8
             */
            essentialShareWatchMax?: number;
            /**
             * Format: int32
             * @description The days after asOfDate an obligation still counts as upcoming.
             * @example 30
             */
            dueWindowDays?: number;
            /**
             * @description INCOME_CONCENTRATION fires above this share.
             * @example 0.6
             */
            maxIncomeSourceShare?: number;
        };
        /** @description Income, expense, net, composition and passive income of one calendar month, in VND. */
        MonthlyCashFlowReport: {
            /**
             * @description The month reported, YYYY-MM.
             * @example 2026-09
             */
            month?: string;
            /**
             * Format: date
             * @description The first day of the month, included.
             * @example 2026-09-01
             */
            from?: string;
            /**
             * Format: date
             * @description The last day of the month, included.
             * @example 2026-09-30
             */
            to?: string;
            /**
             * @description The currency every amount except originalAmount and unconverted is in.
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /** @description The USD/VND rate the user has declared, applied to every USD line. Null when none is declared, in which case no USD line is converted. */
            exchangeRate?: components["schemas"]["MonthlyCashFlowReportRate"] | null;
            /**
             * @description False when a USD line could not be converted for lack of a rate. The totals then cover only the converted lines and unconverted says what was left out.
             * @example true
             */
            complete?: boolean;
            totals?: components["schemas"]["MonthlyCashFlowReportTotals"];
            unconverted?: components["schemas"]["MonthlyCashFlowReportUnconverted"];
            /** @description Income by category, largest amount first, then by category name. */
            incomeComposition?: components["schemas"]["MonthlyCashFlowReportCategoryShare"][];
            /** @description Expense by category, largest amount first, then by category name. */
            expenseComposition?: components["schemas"]["MonthlyCashFlowReportCategoryShare"][];
            passiveIncome?: components["schemas"]["MonthlyCashFlowReportPassiveIncome"];
            /** @description Every occurrence in the month, ordered by date and then by sourceEntryId, as GET /api/v1/cash-flow-occurrences orders them. */
            occurrences?: components["schemas"]["MonthlyCashFlowReportLine"][];
        };
        /** @description One asset's linked income in the month. */
        MonthlyCashFlowReportAssetIncome: {
            /**
             * Format: uuid
             * @description The asset; GET /api/v1/assets/{assetId} reads its name.
             * @example 6a1f3c2e-8b47-4d09-9e5a-1c7b2d4f8e60
             */
            assetId?: string;
            /**
             * @description Sum of the lines linked to this asset.
             * @example 18000000
             */
            amount?: number;
            /**
             * @description amount as a percent of total income, one decimal, rounded on its own.
             * @example 10
             */
            sharePercentOfIncome?: number;
            /**
             * Format: int32
             * @example 1
             */
            occurrenceCount?: number;
            /** @example false */
            partial?: boolean;
        };
        /** @description One category's part of its type's total. */
        MonthlyCashFlowReportCategoryShare: {
            /**
             * @example HOUSING
             * @enum {string}
             */
            category?: "SALARY" | "BUSINESS_INCOME" | "RENTAL_INCOME" | "DIVIDEND" | "DEPOSIT_INTEREST" | "BOND_OR_FUND_INCOME" | "OTHER_INCOME" | "LIVING_COSTS" | "HOUSING" | "EDUCATION" | "HEALTHCARE" | "INSURANCE" | "TAX_AND_FEES" | "DEBT_PRINCIPAL_PAYMENT" | "INTEREST_PAYMENT" | "OTHER_EXPENSE";
            /**
             * @description Sum of the category's converted lines.
             * @example 18750000
             */
            amount?: number;
            /**
             * @description Percent of the type's total at one decimal. The rows of one composition are apportioned by largest remainder so they sum to exactly 100.0. Null when the type's total is zero.
             * @example 20.4
             */
            sharePercent?: number | null;
            /**
             * Format: int32
             * @description How many lines of the month are in this category.
             * @example 1
             */
            occurrenceCount?: number;
            /**
             * @description True when a line of this category is unconverted and left out of amount.
             * @example false
             */
            partial?: boolean;
        };
        /** @description One occurrence in the month, traceable to its entry by sourceEntryId and occurrenceDate. */
        MonthlyCashFlowReportLine: {
            /**
             * Format: uuid
             * @description The entry; GET /api/v1/cash-flow-entries/{id} reads it.
             * @example 9b4d6f12-7e3a-4c58-b1d9-0a2e5c7f8d61
             */
            sourceEntryId?: string;
            /**
             * Format: date
             * @example 2026-09-15
             */
            occurrenceDate?: string;
            /**
             * Format: int32
             * @description Position in the entry's series, 1 for a one-time entry.
             * @example 2
             */
            sequence?: number;
            /** @example false */
            shiftedToMonthEnd?: boolean;
            /**
             * @example INCOME
             * @enum {string}
             */
            entryType?: "INCOME" | "EXPENSE";
            /**
             * @example DEPOSIT_INTEREST
             * @enum {string}
             */
            category?: "SALARY" | "BUSINESS_INCOME" | "RENTAL_INCOME" | "DIVIDEND" | "DEPOSIT_INTEREST" | "BOND_OR_FUND_INCOME" | "OTHER_INCOME" | "LIVING_COSTS" | "HOUSING" | "EDUCATION" | "HEALTHCARE" | "INSURANCE" | "TAX_AND_FEES" | "DEBT_PRINCIPAL_PAYMENT" | "INTEREST_PAYMENT" | "OTHER_EXPENSE";
            /**
             * @description Null for a one-time entry.
             * @example YEARLY
             * @enum {string|null}
             */
            recurrence?: "MONTHLY" | "QUARTERLY" | "YEARLY" | null;
            /**
             * Format: uuid
             * @description The asset the entry is linked to. Null when it has none.
             */
            linkedAssetId?: string | null;
            /**
             * @description The entry's note. Null when it has none.
             * @example Lãi tiền gửi USD
             */
            notes?: string | null;
            /**
             * @description The entry's amount in its own currency.
             * @example 1200
             */
            originalAmount?: number;
            /**
             * @example USD
             * @enum {string}
             */
            originalCurrency?: "VND" | "USD";
            /**
             * @description The amount in VND: the original for a VND entry, originalAmount times exchangeRate.usdToVndRate rounded half-up to whole dong for a USD one. Null for a USD entry when no rate is declared.
             * @example 30120000
             */
            amount?: number | null;
        };
        /** @description Income linked to an asset, grouped by that asset. Passive income is decided by the link the user entered, never inferred from a category. */
        MonthlyCashFlowReportPassiveIncome: {
            /**
             * @description Sum of byAsset.
             * @example 22500000
             */
            total?: number;
            /**
             * @description total as a percent of total income, one decimal. Null when there is no income.
             * @example 12.5
             */
            sharePercentOfIncome?: number | null;
            /** @description One row per linked asset, largest amount first, then by assetId. */
            byAsset?: components["schemas"]["MonthlyCashFlowReportAssetIncome"][];
            unassigned?: components["schemas"]["MonthlyCashFlowReportUnassigned"];
        };
        /** @description The declared rate the report applied. */
        MonthlyCashFlowReportRate: {
            /**
             * @description How many VND one USD buys.
             * @example 25100
             */
            usdToVndRate?: number;
            /**
             * Format: date
             * @description The date the user declared the rate took effect.
             * @example 2026-09-12
             */
            effectiveDate?: string;
        };
        /** @description The month's totals over converted lines. */
        MonthlyCashFlowReportTotals: {
            /**
             * @description Sum of the INCOME lines' amount.
             * @example 180000000
             */
            income?: number;
            /**
             * @description Sum of the EXPENSE lines' amount.
             * @example 92000000
             */
            expense?: number;
            /**
             * @description income minus expense, and nothing else. Negative when spending exceeds income.
             * @example 88000000
             */
            net?: number;
        };
        /** @description Income in RENTAL_INCOME, DIVIDEND, DEPOSIT_INTEREST or BOND_OR_FUND_INCOME with no asset link. Shown so it can be linked; not counted in passive income. */
        MonthlyCashFlowReportUnassigned: {
            /** @example 30120000 */
            amount?: number;
            /**
             * Format: int32
             * @example 1
             */
            occurrenceCount?: number;
            /** @example false */
            partial?: boolean;
        };
        /** @description The USD lines left out of every total because no rate is declared. */
        MonthlyCashFlowReportUnconverted: {
            /**
             * Format: int32
             * @description How many lines have a null amount.
             * @example 0
             */
            occurrenceCount?: number;
            /**
             * @description Sum of the unconverted INCOME lines' originalAmount, in USD.
             * @example 0
             */
            income?: number;
            /**
             * @description Sum of the unconverted EXPENSE lines' originalAmount, in USD.
             * @example 0
             */
            expense?: number;
        };
        /** @description A date on which one of the signed-in user's cash-flow entries applies. */
        CashFlowOccurrenceResponse: {
            /**
             * Format: uuid
             * @description The entry this occurrence comes from; GET /api/v1/cash-flow-entries/{id} reads it.
             * @example 9b4d6f12-7e3a-4c58-b1d9-0a2e5c7f8d61
             */
            sourceEntryId?: string;
            /**
             * Format: date
             * @description The calendar date the occurrence falls on.
             * @example 2026-02-28
             */
            occurrenceDate?: string;
            /**
             * Format: int32
             * @description The occurrence's position in its entry's series, counted from the effective date. Always 1 for a one-time entry.
             * @example 2
             */
            sequence?: number;
            /**
             * @description True when the entry's day of month does not exist in this month, so the occurrence was moved back to the month's last day.
             * @example true
             */
            shiftedToMonthEnd?: boolean;
            /**
             * @description INCOME or EXPENSE, as on the entry.
             * @example INCOME
             * @enum {string}
             */
            entryType?: "INCOME" | "EXPENSE";
            /**
             * @description The entry's category.
             * @example SALARY
             * @enum {string}
             */
            category?: "SALARY" | "BUSINESS_INCOME" | "RENTAL_INCOME" | "DIVIDEND" | "DEPOSIT_INTEREST" | "BOND_OR_FUND_INCOME" | "OTHER_INCOME" | "LIVING_COSTS" | "HOUSING" | "EDUCATION" | "HEALTHCARE" | "INSURANCE" | "TAX_AND_FEES" | "DEBT_PRINCIPAL_PAYMENT" | "INTEREST_PAYMENT" | "OTHER_EXPENSE";
            /**
             * @description The entry's amount, in its own currency. Always positive.
             * @example 45000000
             */
            amount?: number;
            /**
             * @description The currency the amount is expressed in.
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * @description MONTHLY, QUARTERLY or YEARLY for a recurring entry. Null for a one-time one.
             * @example MONTHLY
             * @enum {string|null}
             */
            recurrence?: "MONTHLY" | "QUARTERLY" | "YEARLY" | null;
        };
        /** @description One date of a previewed rule. */
        CashFlowSchedulePreviewOccurrence: {
            /**
             * Format: date
             * @description The calendar date the occurrence falls on.
             * @example 2026-02-28
             */
            occurrenceDate?: string;
            /**
             * Format: int32
             * @description The occurrence's position in the series; 1 is the effective date.
             * @example 2
             */
            sequence?: number;
            /**
             * @description True when the rule's day of month does not exist in this month, so the occurrence was moved back to the month's last day.
             * @example true
             */
            shiftedToMonthEnd?: boolean;
        };
        /** @description The first occurrences of a recurring rule that is not saved yet. */
        CashFlowSchedulePreviewResponse: {
            /** @description The occurrences, earliest first. The first is always the effective date. */
            occurrences?: components["schemas"]["CashFlowSchedulePreviewOccurrence"][];
            /**
             * @description True when the series has more occurrences after the last one listed: it has no end date, or its end date is later.
             * @example true
             */
            continues?: boolean;
        };
        /** @description One day an amount lands and the projected cash at its end. */
        CashFlowForecastDay: {
            /**
             * Format: date
             * @description The day.
             * @example 2027-01-15
             */
            date?: string;
            /**
             * @description The VND sum of the day's INCOME items minus its EXPENSE items. Amounts of one day are netted; the forecast has no time of day.
             * @example -18500000
             */
            net?: number;
            /**
             * @description Projected cash at the end of the day.
             * @example 105765000
             */
            closingBalance?: number;
        };
        /** @description The three whole calendar months the forecast covers. */
        CashFlowForecastHorizon: {
            /**
             * Format: date
             * @description The first day, included.
             * @example 2026-12-01
             */
            from?: string;
            /**
             * Format: date
             * @description The last day, included.
             * @example 2027-02-28
             */
            to?: string;
            months?: string[];
        };
        /** @description One projected amount and the record it comes from. */
        CashFlowForecastItem: {
            /**
             * Format: date
             * @description The day the amount lands.
             * @example 2027-01-15
             */
            date?: string;
            /**
             * @description INCOME raises the projected cash, EXPENSE lowers it.
             * @example EXPENSE
             * @enum {string}
             */
            direction?: "INCOME" | "EXPENSE";
            /**
             * @description CASH_FLOW_ENTRY or LIABILITY.
             * @example LIABILITY
             * @enum {string}
             */
            sourceType?: "CASH_FLOW_ENTRY" | "LIABILITY" | "ASSET";
            /**
             * Format: uuid
             * @description The record; GET /api/v1/cash-flow-entries/{id} or /api/v1/liabilities/{id} reads it.
             * @example 8e2f4a90-1c37-4d5b-b6a8-0f9d3e7c2b14
             */
            sourceId?: string;
            /**
             * @description The record's category.
             * @example BANK_LOAN
             */
            category?: string;
            /**
             * @description The amount in the record's own currency.
             * @example 18500000
             */
            amount?: number;
            /**
             * @description The record's currency.
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * @description The amount in VND, rounded to whole đồng.
             * @example 18500000
             */
            amountVnd?: number;
            /**
             * @description MONTHLY, QUARTERLY or YEARLY for an entry; MONTHLY, QUARTERLY, SEMIANNUAL or YEARLY for a liability; null for a one-time entry.
             * @example MONTHLY
             */
            cadence?: string | null;
            /**
             * Format: int32
             * @description The date's position in the record's series: counted from an entry's effective date, or from a liability's next payment date.
             * @example 2
             */
            sequence?: number;
            /**
             * @description True when the record's day of month does not exist in this month.
             * @example false
             */
            shiftedToMonthEnd?: boolean;
        };
        /** @description One calendar month of the horizon. */
        CashFlowForecastMonth: {
            /** @example 2027-01 */
            month?: string;
            /**
             * @description The VND sum of the month's INCOME items.
             * @example 105000000
             */
            income?: number;
            /**
             * @description The VND sum of the month's EXPENSE items.
             * @example 90000000
             */
            expense?: number;
            /**
             * @description income minus expense.
             * @example 15000000
             */
            net?: number;
            /**
             * @description Projected cash at the start of the month's first day.
             * @example 124265000
             */
            openingBalance?: number;
            /**
             * @description Projected cash at the end of the month's last day.
             * @example 139265000
             */
            closingBalance?: number;
            /**
             * @description The lowest of the month's opening balance and every end-of-day balance on a day an amount lands.
             * @example 89065000
             */
            lowestBalance?: number;
            /**
             * Format: date
             * @description The earliest date the lowest balance is reached.
             * @example 2027-01-20
             */
            lowestBalanceDate?: string;
            /**
             * @description True when an excluded record would have contributed to this month: a liability falling due in it without a schedule, or a USD amount without a rate.
             * @example true
             */
            partial?: boolean;
            /** @description Ordered by date, then CASH_FLOW_ENTRY before LIABILITY, then sourceId. */
            items?: components["schemas"]["CashFlowForecastItem"][];
            /** @description Every day of the month an amount lands, ordered by date, with the balance after that day's amounts. Empty when nothing lands. The balance path of the horizon is the opening balance followed by these days. */
            days?: components["schemas"]["CashFlowForecastDay"][];
        };
        /** @description The cash the projection starts from, applied at the start of the horizon's first day. */
        CashFlowForecastOpeningBalance: {
            /**
             * @description The sum of the counted sources, in VND.
             * @example 147200000
             */
            amount?: number;
            /**
             * Format: date
             * @description The first day of the horizon.
             * @example 2026-12-01
             */
            appliedOn?: string;
            /** @description The cash and bank accounts counted, ordered by sourceId. A USD account without a declared rate is in excludedSources instead. */
            sources?: components["schemas"]["CashFlowForecastOpeningSource"][];
        };
        /** @description A cash or bank account counted in the opening balance. */
        CashFlowForecastOpeningSource: {
            /**
             * @description Always ASSET.
             * @example ASSET
             * @enum {string}
             */
            sourceType?: "CASH_FLOW_ENTRY" | "LIABILITY" | "ASSET";
            /**
             * Format: uuid
             * @description The asset; GET /api/v1/assets/{id} reads it.
             * @example 3d7a51c2-8f04-4b6e-9a21-c5e0f8b2d419
             */
            sourceId?: string;
            /**
             * @description CASH or BANK_ACCOUNT.
             * @example BANK_ACCOUNT
             */
            category?: string;
            /**
             * Format: date
             * @description The date the user states the value was true.
             * @example 2026-11-20
             */
            valuationDate?: string;
            /**
             * @description The value in the asset's own currency.
             * @example 2000
             */
            amount?: number;
            /**
             * @description The asset's currency.
             * @example USD
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /**
             * @description The value in VND.
             * @example 50200000
             */
            amountVnd?: number;
        };
        /** @description A three-month projection of the signed-in user's cash from the records they can see. */
        CashFlowForecastResponse: {
            horizon?: components["schemas"]["CashFlowForecastHorizon"];
            openingBalance?: components["schemas"]["CashFlowForecastOpeningBalance"];
            months?: components["schemas"]["CashFlowForecastMonth"][];
            minimumBalance?: components["schemas"]["CashFlowForecastMinimumBalance"];
            /** @description Records that could have contributed and do not, each with its reason. Ordered by sourceType, then sourceId. */
            excludedSources?: components["schemas"]["CashFlowForecastExclusion"][];
            /**
             * @description True when any month is partial or a cash or bank account could not be counted in the opening balance.
             * @example true
             */
            partial?: boolean;
            assumptions?: components["schemas"]["CashFlowForecastAssumptions"];
        };
        /** @description The inputs the projection rests on. */
        CashFlowForecastAssumptions: {
            /**
             * Format: date
             * @description The day the forecast was computed, in timeZone.
             * @example 2026-11-22
             */
            asOfDate?: string;
            /**
             * @description The zone today is read in.
             * @example Asia/Ho_Chi_Minh
             */
            timeZone?: string;
            /**
             * @description The currency every total is expressed in.
             * @example VND
             * @enum {string}
             */
            currency?: "VND" | "USD";
            /** @description The rate USD amounts were converted with. Null when the user has declared none. */
            exchangeRate?: components["schemas"]["CashFlowForecastExchangeRate"] | null;
            /** @description The asset categories the opening balance is made of. */
            openingBalanceCategories?: string[];
            /** @description The days between today and the horizon that are not projected. Null when there are none. */
            notProjected?: components["schemas"]["CashFlowForecastDateRange"] | null;
        };
        /** @description A range of calendar days, both included. */
        CashFlowForecastDateRange: {
            /**
             * Format: date
             * @example 2026-11-23
             */
            from?: string;
            /**
             * Format: date
             * @example 2026-11-30
             */
            to?: string;
        };
        /** @description The user-declared USD/VND rate the forecast used. */
        CashFlowForecastExchangeRate: {
            /**
             * @description How many VND one USD buys.
             * @example 25100
             */
            usdToVndRate?: number;
            /**
             * Format: date
             * @description The date the user declares the rate took effect.
             * @example 2026-09-12
             */
            effectiveDate?: string;
        };
        /** @description A record that could have contributed to the forecast and does not. */
        CashFlowForecastExclusion: {
            /**
             * @example LIABILITY
             * @enum {string}
             */
            sourceType?: "CASH_FLOW_ENTRY" | "LIABILITY" | "ASSET";
            /**
             * Format: uuid
             * @example c41b7e2d-6a95-4f08-8d3c-27e1b9f05a6e
             */
            sourceId?: string;
            /**
             * @example NO_PAYMENT_SCHEDULE
             * @enum {string}
             */
            reason?: "NO_OCCURRENCE_IN_HORIZON" | "NO_PAYMENT_SCHEDULE" | "NO_NEXT_PAYMENT_DATE" | "NO_PAYMENT_IN_HORIZON" | "COVERED_BY_LINKED_ENTRIES" | "EXCHANGE_RATE_MISSING";
            /** @description The horizon months it would have contributed to, when known. Each is marked partial. */
            affectedMonths?: string[];
            /** @description For COVERED_BY_LINKED_ENTRIES, the recurring entries linked to the liability that count it instead. Empty otherwise. */
            linkedEntryIds?: string[];
        };
        /** @description The lowest projected cash position in the horizon and how it reads. */
        CashFlowForecastMinimumBalance: {
            /**
             * Format: date
             * @description The earliest date the lowest position is reached.
             * @example 2027-01-20
             */
            date?: string;
            /** @example 2027-01 */
            month?: string;
            /**
             * @description The lowest position, in VND.
             * @example 89065000
             */
            amount?: number;
            /**
             * @description True when the lowest position is below zero.
             * @example false
             */
            negative?: boolean;
            /**
             * @description One month of projected expense: the horizon's expense divided by three.
             * @example 78166666.67
             */
            referenceThreshold?: number;
            /**
             * @description INSUFFICIENT_DATA when no cash or bank account was counted; else NEGATIVE below zero, THIN below the threshold, ADEQUATE otherwise.
             * @example ADEQUATE
             * @enum {string}
             */
            status?: "ADEQUATE" | "THIN" | "NEGATIVE" | "INSUFFICIENT_DATA";
        };
        /** @description A record behind a finding, openable from the report. */
        AdvisorAffectedRecord: {
            /**
             * @example ASSET
             * @enum {string}
             */
            sourceType?: "ASSET" | "LIABILITY" | "CASH_FLOW_ENTRY" | "EXCHANGE_RATE" | "GOAL";
            /**
             * Format: uuid
             * @description null for EXCHANGE_RATE, which has no identifier.
             */
            sourceId?: string | null;
            /**
             * @description The record's name as the user entered it; null when the upstream evidence carries none (financial-health rows, the exchange rate).
             * @example Căn hộ Thảo Điền
             */
            name?: string | null;
            /**
             * @description The route that reads the record.
             * @example /api/v1/assets/6a1f3c9e-2b47-4d85-9e10-c7b4a2d8f531
             */
            route?: string;
        };
        /** @description One upstream result, with what it observed, the threshold it was judged against and its records. */
        AdvisorFinding: {
            /**
             * @description The rule-code registry: WEALTH_SNAPSHOT:<ruleId>, FINANCIAL_HEALTH:<ruleId>, or GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:<goalId>.
             * @example WEALTH_SNAPSHOT:CATEGORY_CONCENTRATION
             */
            findingId?: string;
            /**
             * @example WEALTH_SNAPSHOT
             * @enum {string}
             */
            source?: "WEALTH_SNAPSHOT" | "FINANCIAL_HEALTH" | "GOAL_PROJECTION";
            /**
             * @description The upstream rule constant of GET /api/v1/wealth-snapshot/insights or GET /api/v1/financial-health; GOAL_CONTRIBUTION_COVERAGE for a goal.
             * @example CATEGORY_CONCENTRATION
             */
            ruleId?: string;
            /**
             * @description OK, ATTENTION or NOT_EVALUATED: snapshot UNAVAILABLE and a goal without a status read as NOT_EVALUATED, ON_TRACK as OK, AT_RISK and BEHIND as ATTENTION.
             * @example ATTENTION
             * @enum {string}
             */
            status?: "OK" | "ATTENTION" | "NOT_EVALUATED";
            /**
             * Format: int32
             * @description Priority tier 1 to 5 when ATTENTION, null otherwise: 1 upcoming obligations and liquidity, 2 the period's cash flow, 3 reserve and structure, 4 goals, 5 data freshness.
             * @example 3
             */
            tier?: number | null;
            /**
             * @description Set exactly when ATTENTION.
             * @example REVIEW_ASSET_CONCENTRATION
             * @enum {string|null}
             */
            actionFamily?: "RECONCILE_CASH_WITH_OBLIGATIONS" | "REVIEW_PERIOD_SPENDING" | "REVIEW_DEBT_PAYMENTS" | "RECONCILE_CASH_WITH_RESERVE" | "REVIEW_INCOME_SOURCES" | "REVIEW_ASSET_CONCENTRATION" | "REVIEW_DEBT_LEVEL" | "REVIEW_GOAL_PLAN" | "REFRESH_RECORD" | null;
            /** @description The upstream observation, unchanged; null exactly when NOT_EVALUATED. */
            observed?: components["schemas"]["AdvisorObserved"] | null;
            threshold?: components["schemas"]["AdvisorThreshold"];
            /** @description The upstream evidence rows, each record once by (sourceType, sourceId), in upstream order. */
            affectedRecords?: components["schemas"]["AdvisorAffectedRecord"][];
            /**
             * Format: date
             * @description UPCOMING_LIABILITY_DUE: the nearest due date. LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS: the earliest payment or maturity in the window. A goal: its target date. null otherwise.
             * @example 2026-11-30
             */
            dueDate?: string | null;
            /**
             * @description |observed.value - threshold.value| / threshold.value, six decimals HALF_UP; for a goal (100 - coverage) / 100, negative when the plan covers more than required. null when the threshold is zero or a value is missing.
             * @example 0.249792
             */
            relativeDeviation?: number | null;
            /**
             * @description The item-level note, the data limit of this finding: USER_ASSUMED_RETURN for a goal, FORECAST_FROM_ENTERED_SCHEDULES for FORECAST_CASH_NEGATIVE, USER_DECLARED_EXCHANGE_RATE when a record is the rate or in USD, else MANUAL_ENTRY_NOT_RECONCILED.
             * @example MANUAL_ENTRY_NOT_RECONCILED
             * @enum {string}
             */
            noteId?: "MANUAL_ENTRY_NOT_RECONCILED" | "USER_DECLARED_EXCHANGE_RATE" | "USER_ASSUMED_RETURN" | "FORECAST_FROM_ENTERED_SCHEDULES";
            /**
             * @description Set exactly when NOT_EVALUATED: the upstream unavailableReason or notEvaluatedReason, or a goal's first unavailableReasons entry (TIMELINE_<timeline> when it has none).
             * @example NO_LIABILITIES
             */
            reason?: string | null;
        };
        /** @description What the upstream rule measured. */
        AdvisorObserved: {
            /**
             * @description The upstream observed.value; for a goal contributionCoveragePercent.
             * @example 0.624896
             */
            value?: number;
            /**
             * @example FRACTION
             * @enum {string}
             */
            unit?: "FRACTION" | "DAYS" | "MONTHS" | "VND" | "PERCENT";
            /**
             * @description The upstream subject, such as the largest category; null otherwise.
             * @example REAL_ESTATE
             */
            subject?: string | null;
            /**
             * Format: date
             * @description The upstream observed date; null otherwise.
             */
            date?: string | null;
            /**
             * @description Snapshot: the upstream numerator. Health: the numerator of the indicator in dependsOn. Goal: the planned monthly contribution. null otherwise.
             * @example 7500000000
             */
            numeratorVnd?: number | null;
            /**
             * @description Snapshot: the upstream denominator. Health: the denominator of the indicator in dependsOn. Goal: the required monthly contribution. null otherwise.
             * @example 12002000000
             */
            denominatorVnd?: number | null;
        };
        /** @description The signed-in user's rule-based advisor report: every finding of the wealth-snapshot insights, the financial-health rules and the goal projections, grouped, and the suggestions derived from the findings needing attention. */
        AdvisorReportResponse: {
            /**
             * Format: date
             * @description Today in timeZone, as GET /api/v1/financial-health states it.
             * @example 2026-11-28
             */
            asOfDate?: string;
            /** @example Asia/Ho_Chi_Minh */
            timeZone?: string;
            /**
             * @description The month the FINANCIAL_HEALTH findings read, YYYY-MM.
             * @example 2026-11
             */
            month?: string;
            /** @description The report-level note, always shown and never dismissible: informational, based on user-entered data and system reference thresholds, not financial advice, no outcome guaranteed. */
            disclaimer?: string;
            /**
             * Format: int32
             * @description How many of the first suggestions carry priority: true.
             * @example 3
             */
            priorityMarkerCount?: number;
            /** @description Always three, in the order WEALTH_SNAPSHOT, FINANCIAL_HEALTH, GOAL_PROJECTION. */
            sources?: components["schemas"]["AdvisorSource"][];
            unevaluated?: components["schemas"]["AdvisorUnevaluated"];
            /** @description Findings judged and within their threshold: a snapshot or health rule OK, a goal ON_TRACK. Source order. */
            positive?: components["schemas"]["AdvisorFinding"][];
            /** @description Findings judged and beyond their threshold: a snapshot or health rule ATTENTION, a goal AT_RISK or BEHIND. Source order. Merging suggestions never removes a finding from here. */
            attention?: components["schemas"]["AdvisorFinding"][];
            /** @description Derived from attention only, in rank order: tier ascending, then dueDate nearest first (null last), then relativeDeviation descending (null last), then suggestionId ascending. */
            suggestions?: components["schemas"]["AdvisorSuggestion"][];
        };
        /** @description One upstream report the advisor read. */
        AdvisorSource: {
            /**
             * @example FINANCIAL_HEALTH
             * @enum {string}
             */
            source?: "WEALTH_SNAPSHOT" | "FINANCIAL_HEALTH" | "GOAL_PROJECTION";
            /**
             * @description The route that publishes the same findings for the same user and month.
             * @example /api/v1/financial-health?month=2026-11
             */
            route?: string;
            /**
             * Format: int32
             * @description Findings taken from it: 6 for each rule report, one per goal for goals.
             * @example 6
             */
            findingCount?: number;
        };
        /** @description One action to consider, from one or more findings of one family that share a record. */
        AdvisorSuggestion: {
            /**
             * @description The findingIds joined by +.
             * @example WEALTH_SNAPSHOT:UPCOMING_LIABILITY_DUE+FINANCIAL_HEALTH:LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS
             */
            suggestionId?: string;
            /**
             * Format: int32
             * @description 1-based.
             * @example 1
             */
            rank?: number;
            /**
             * @description true for the first priorityMarkerCount suggestions.
             * @example true
             */
            priority?: boolean;
            /**
             * Format: int32
             * @description The smallest tier of its findings.
             * @example 1
             */
            tier?: number;
            /**
             * @example RECONCILE_CASH_WITH_OBLIGATIONS
             * @enum {string}
             */
            actionFamily?: "RECONCILE_CASH_WITH_OBLIGATIONS" | "REVIEW_PERIOD_SPENDING" | "REVIEW_DEBT_PAYMENTS" | "RECONCILE_CASH_WITH_RESERVE" | "REVIEW_INCOME_SOURCES" | "REVIEW_ASSET_CONCENTRATION" | "REVIEW_DEBT_LEVEL" | "REVIEW_GOAL_PLAN" | "REFRESH_RECORD";
            /**
             * @description One per actionFamily; the constant the client maps to the approved action copy.
             * @example COMPARE_CASH_WITH_UPCOMING_OBLIGATIONS
             * @enum {string}
             */
            actionId?: "COMPARE_CASH_WITH_UPCOMING_OBLIGATIONS" | "REVIEW_LARGEST_PERIOD_EXPENSES" | "CHECK_DEBT_PAYMENTS_AGAINST_INCOME" | "COMPARE_LIQUID_ASSETS_WITH_RESERVE" | "REVIEW_INCOME_SOURCE_MIX" | "REVIEW_ASSET_CATEGORY_SHARE" | "REVIEW_LIABILITIES_AGAINST_ASSETS" | "CONSIDER_GOAL_PLAN_OPTIONS" | "UPDATE_STALE_RECORD";
            /** @description Reference English wording: one step, in the frames "You may review / compare / check / update / consider ... then review the result.", naming the first affected record when it has a name. Never a promise, a prediction, an order, urgency, or a product or institution. */
            action?: string;
            /** @description One, or several when findings of the same actionFamily share a record (transitively); each also stays in attention. */
            findingIds?: string[];
            /** @description The union of the findings' records, each once. */
            affectedRecords?: components["schemas"]["AdvisorAffectedRecord"][];
            /**
             * Format: date
             * @description The nearest of the findings' due dates.
             */
            dueDate?: string | null;
            /** @description The largest of the findings' relative deviations. */
            relativeDeviation?: number | null;
            /** @description The findings' notes, each once, in finding order. */
            noteIds?: ("MANUAL_ENTRY_NOT_RECONCILED" | "USER_DECLARED_EXCHANGE_RATE" | "USER_ASSUMED_RETURN" | "FORECAST_FROM_ENTERED_SCHEDULES")[];
        };
        /** @description The upstream threshold, unchanged; the advisor defines none. */
        AdvisorThreshold: {
            /**
             * @description GREATER_THAN: ATTENTION when observed > value. LESS_THAN: when <. AT_MOST: when <=.
             * @example GREATER_THAN
             * @enum {string}
             */
            comparison?: "GREATER_THAN" | "LESS_THAN" | "AT_MOST";
            /**
             * @description null only when the upstream threshold is itself an unconvertible sum.
             * @example 0.5
             */
            value?: number | null;
            /**
             * @example FRACTION
             * @enum {string}
             */
            unit?: "FRACTION" | "DAYS" | "MONTHS" | "VND" | "PERCENT";
            /**
             * @description The fully qualified configuration property the value comes from, when there is one.
             * @example rikkaus.snapshot.insights.max-category-share
             */
            property?: string | null;
        };
        /** @description The "not enough data" block shown above the three groups: every snapshot insight UNAVAILABLE, every health rule NOT_EVALUATED and every goal without a status. None gives rise to a suggestion. */
        AdvisorUnevaluated: {
            /**
             * Format: int32
             * @example 3
             */
            count?: number;
            findings?: components["schemas"]["AdvisorFinding"][];
        };
        /** @description One audit row. Never holds a token, a reason or a financial value. */
        AuditEvent: {
            /**
             * Format: uuid
             * @example 9c3f1e27-6a5b-4d80-b2e4-1f7a8c9d0e36
             */
            id?: string;
            /**
             * Format: date-time
             * @example 2026-12-03T15:40:12Z
             */
            occurredAt?: string;
            /**
             * @example IMPERSONATION_REQUEST
             * @enum {string}
             */
            type?: "BOOTSTRAP_PROMOTION" | "ADMIN_SIGN_IN" | "ADMIN_SIGN_IN_REFUSED" | "INVITATION_CREATED" | "INVITATION_REVOKED" | "INVITATION_ACCEPTED" | "MEMBER_STATUS_CHANGED" | "MEMBER_PLAN_CHANGED" | "MEMBER_ROLE_CHANGED" | "SETTING_CHANGED" | "SUPPORT_CONSENT_CHANGED" | "IMPERSONATION_STARTED" | "IMPERSONATION_REQUEST" | "IMPERSONATION_ENDED";
            /** @description Who acted. Null for the system, such as a bootstrap promotion. */
            actor?: components["schemas"]["AuditParty"] | null;
            /** @description Whom it concerned. */
            subject?: components["schemas"]["AuditParty"] | null;
            /**
             * Format: uuid
             * @example 5e2d9a14-7c3b-4f61-8e05-2a9b6c1d7f48
             */
            impersonationSessionId?: string | null;
            /** @example GET */
            httpMethod?: string | null;
            /**
             * @description The route template, never the concrete path or query.
             * @example /api/v1/assets
             */
            pathTemplate?: string | null;
            /**
             * Format: int32
             * @example 200
             */
            outcomeStatus?: number | null;
            /** @description Event-specific fields, such as `from` and `to` for a change. */
            detail?: {
                [key: string]: unknown;
            };
        };
        /** @description One page of audit rows. `page` is zero-based. */
        AuditEventPage: {
            items?: components["schemas"]["AuditEvent"][];
            /**
             * Format: int32
             * @example 0
             */
            page?: number;
            /**
             * Format: int32
             * @example 50
             */
            size?: number;
            /**
             * Format: int64
             * @example 42
             */
            totalItems?: number;
            /**
             * Format: int32
             * @example 1
             */
            totalPages?: number;
        };
        /** @description An account named in an audit row. */
        AuditParty: {
            /**
             * Format: uuid
             * @example 6b1d2f4e-8a3c-4f0e-9d27-5c18e0a7b392
             */
            id?: string;
            /** @example Trịnh Thiện */
            displayName?: string | null;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: {
        /** @description Correlation identifier. Send one matching ^[A-Za-z0-9-]{8,64}$ to have it echoed; anything else is replaced with a generated value and the request still succeeds. Always returned. */
        "X-Correlation-Id": string;
    };
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    read: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The settings of the signed-in user */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExchangeRateResponse"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    declare: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeclareExchangeRateRequest"];
            };
        };
        responses: {
            /** @description The rate was stored */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExchangeRateResponse"];
                };
            };
            /** @description The rate is missing or not positive, or the effective date is missing or in the future */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    read_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The profile of the signed-in user */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileResponse"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    update: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProfileRequest"];
            };
        };
        responses: {
            /** @description The profile after the change */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileResponse"];
                };
            };
            /** @description The display name is blank or longer than 120 characters */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    changeConsent: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SupportAccessConsentRequest"];
            };
        };
        responses: {
            /** @description The consent after the change */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SupportAccessResponse"];
                };
            };
            /** @description `granted` is missing */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description `impersonation-read-only`: sent during a support session */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    read_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                liabilityId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The liability */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LiabilityResponse"];
                };
            };
            /** @description The identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such liability, or it belongs to another user */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    replace: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                liabilityId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateLiabilityRequest"];
            };
        };
        responses: {
            /** @description The liability as it now stands */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LiabilityResponse"];
                };
            };
            /** @description A required field is missing, the balance is not greater than zero, an amount is too precise, a recurring payment is not positive or is half-stated, a USD liability lacks its rate or a VND one carries a rate, a date is inconsistent or the rate date is in the future, or the collateral is not an asset the signed-in user owns */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such liability, it belongs to another user, or a concurrent request removed it first */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete: {
        parameters: {
            query?: {
                /**
                 * @description true once the user has seen and accepted the linked-record effects. Absent or false: a liability with linked entries is not deleted.
                 * @example true
                 */
                confirm?: boolean;
            };
            header?: never;
            path: {
                liabilityId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The liability no longer exists */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description The identifier in the path is not a UUID, or confirm is not a boolean */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such liability, it belongs to another user, or a concurrent request removed it first */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description linked-records: cash-flow entries would be unlinked and confirm=true was not sent. Nothing was deleted; the impact member says what the confirmed delete would do */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    read_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                goalId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The goal */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GoalResponse"];
                };
            };
            /** @description The identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such goal, or it belongs to another user */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    replace_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                goalId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GoalRequest"];
            };
        };
        responses: {
            /** @description The goal as it now stands */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GoalResponse"];
                };
            };
            /** @description A required field is missing, an amount is negative, zero where it must be positive or too precise, the allocated amount exceeds the target, the return is outside 0 to 30, or a changed target date is not after today */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such goal, it belongs to another user, or a concurrent request removed it first */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                goalId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The goal no longer exists */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description The identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such goal, it belongs to another user, or a concurrent request removed it first */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    read_4: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entryId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The entry */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashFlowEntryResponse"];
                };
            };
            /** @description The identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such entry, or it belongs to another user */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    replace_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entryId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CashFlowEntryRequest"];
            };
        };
        responses: {
            /** @description The entry as it now stands */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashFlowEntryResponse"];
                };
            };
            /** @description The same refusals as on create, or the identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such entry, it belongs to another user, or a concurrent request removed it first */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entryId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The entry no longer exists */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description The identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such entry, it belongs to another user, or a concurrent request removed it first */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    read_5: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                assetId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The asset */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AssetResponse"];
                };
            };
            /** @description The identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such asset, or it belongs to another user */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    replaceMetadata: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                assetId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateAssetMetadataRequest"];
            };
        };
        responses: {
            /** @description The asset as it now stands */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AssetResponse"];
                };
            };
            /** @description The name or liquidity is missing, a value is negative or too precise, a quantity is not positive, the purchase date is in the future or later than the asset's stored valuation date, or an instrument field was sent for an asset whose stored category does not accept it */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such asset, it belongs to another user, or a concurrent request removed it first */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    delete_3: {
        parameters: {
            query?: {
                /**
                 * @description true once the user has seen and accepted the linked-record effects. Absent or false: an asset with linked records is not deleted.
                 * @example true
                 */
                confirm?: boolean;
            };
            header?: never;
            path: {
                assetId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The asset no longer exists */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description The identifier in the path is not a UUID, or confirm is not a boolean */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such asset, it belongs to another user, or a concurrent request removed it first */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description linked-records: other records would be unlinked and confirm=true was not sent. Nothing was deleted; the impact member says what the confirmed delete would do */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    setBetaAllAccess: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BetaAllAccessRequest"];
            };
        };
        responses: {
            /** @description The switches after the change */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AppSettings"];
                };
            };
            /** @description `enabled` is missing */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Not found. Also the answer to every token that is not a live admin session, so the admin API cannot be told apart from an unknown path. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    accept: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InvitationAcceptanceRequest"];
            };
        };
        responses: {
            /** @description Accepted; the user now has `invitationAccepted: true` */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AuthenticatedUserResponse"];
                };
            };
            /** @description `supportAccessConsent` is missing */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No member access token, or it has expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Sent during a support session, which is read-only */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The invitation was already accepted */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    end: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Ended */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not an impersonation token, or the session already ended */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list: {
        parameters: {
            query?: {
                /**
                 * @description Searches the name and notes. Substring match that ignores letter case and Vietnamese diacritics, so "thao dien" finds "Căn hộ Thảo Điền". Surrounding spaces are ignored and an empty value means no search. % and _ are literal characters, not wildcards. At most 120 characters; a longer value or one containing U+0000 is rejected as validation-failed naming q.
                 * @example vietcombank
                 */
                q?: string;
                /**
                 * @description Keeps the liabilities in these categories. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example BANK_LOAN
                 */
                category?: ("BANK_LOAN" | "PERSONAL_LOAN" | "MARGIN_LOAN" | "CREDIT_CARD_BALANCE" | "GUARANTEE_OBLIGATION" | "OTHER_LIABILITY")[];
                /**
                 * @description Keeps the liabilities in these currencies. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example VND
                 */
                currency?: ("VND" | "USD")[];
                /**
                 * @description nextPaymentDate (the default) lists the soonest payment first; -nextPaymentDate the latest first; name and -name by name. A liability with no next payment date is last in both date orders. One key; a leading - sorts descending. Ties are broken by the default order and then by id, so the order is stable between requests. Any other key, or more than one, is rejected as validation-failed naming sort.
                 * @example name
                 */
                sort?: "nextPaymentDate" | "-nextPaymentDate" | "name" | "-name";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The viewer's catalog, possibly empty */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LiabilityResponse"][];
                };
            };
            /** @description A search longer than 120 characters or containing U+0000, an unknown category or currency, or an unknown sort key. Every rejected parameter is named in errors, and the value sent is never repeated. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateLiabilityRequest"];
            };
        };
        responses: {
            /** @description The liability was created */
            201: {
                headers: {
                    /** @description The new liability's URI, as /api/v1/liabilities/{liabilityId}. */
                    Location?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LiabilityResponse"];
                };
            };
            /** @description A required field is missing, the balance is not greater than zero, an amount is too precise, a recurring payment is not positive or is half-stated, a USD liability lacks its rate or a VND one carries a rate, a date is inconsistent or the rate date is in the future, or the collateral is not an asset the signed-in user owns. An unrecognised category, currency or frequency is a malformed-request instead, because the body cannot be parsed. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_1: {
        parameters: {
            query?: {
                /**
                 * @description Searches the name. Substring match that ignores letter case and Vietnamese diacritics, so "thao dien" finds "Căn hộ Thảo Điền". Surrounding spaces are ignored and an empty value means no search. % and _ are literal characters, not wildcards. At most 120 characters; a longer value or one containing U+0000 is rejected as validation-failed naming q.
                 * @example quy du phong
                 */
                q?: string;
                /**
                 * @description Keeps the goals created from these templates. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example EMERGENCY_FUND
                 */
                type?: ("EMERGENCY_FUND" | "HOME_PURCHASE" | "EDUCATION" | "RETIREMENT" | "NET_WORTH_GROWTH" | "DEBT_REDUCTION" | "OTHER_GOAL")[];
                /**
                 * @description targetDate (the default) lists the nearest target date first and then by name; -targetDate the furthest first; name and -name by name. One key; a leading - sorts descending. Ties are broken by the default order and then by id, so the order is stable between requests. Any other key, or more than one, is rejected as validation-failed naming sort.
                 * @example name
                 */
                sort?: "targetDate" | "-targetDate" | "name" | "-name";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The viewer's goals, possibly empty */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GoalResponse"][];
                };
            };
            /** @description A search longer than 120 characters or containing U+0000, an unknown type, or an unknown sort key. Every rejected parameter is named in errors, and the value sent is never repeated. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GoalRequest"];
            };
        };
        responses: {
            /** @description The goal was created */
            201: {
                headers: {
                    /** @description The new goal's URI, as /api/v1/goals/{goalId}. */
                    Location?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GoalResponse"];
                };
            };
            /** @description A required field is missing, an amount is negative, zero where it must be positive or too precise, the allocated amount exceeds the target, the return is outside 0 to 30, or the target date is not after today. An unrecognised type is a malformed-request instead, because the body cannot be parsed. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    listFeedback: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The viewer's feedback, possibly empty */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeedbackResponse"][];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    sendFeedback: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FeedbackRequest"];
            };
        };
        responses: {
            /** @description The feedback was stored. No Location header: there is no route for one entry. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeedbackResponse"];
                };
            };
            /** @description validation-failed when the screen is missing or not a screen code, or the message is missing, blank, longer than 2000 characters or contains U+0000; every problem is reported at once in the errors array. malformed-request when the body cannot be parsed, including an unknown category. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_2: {
        parameters: {
            query?: {
                /**
                 * @description Searches the notes, the entry's one free-text field. Substring match that ignores letter case and Vietnamese diacritics, so "thao dien" finds "Căn hộ Thảo Điền". Surrounding spaces are ignored and an empty value means no search. % and _ are literal characters, not wildcards. At most 120 characters; a longer value or one containing U+0000 is rejected as validation-failed naming q.
                 * @example hoc phi
                 */
                q?: string;
                /**
                 * @description Keeps the entries of these types. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example EXPENSE
                 */
                entryType?: ("INCOME" | "EXPENSE")[];
                /**
                 * @description Keeps the entries in these categories. A category that does not belong to a type kept by entryType simply matches nothing. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example EDUCATION
                 */
                category?: ("SALARY" | "BUSINESS_INCOME" | "RENTAL_INCOME" | "DIVIDEND" | "DEPOSIT_INTEREST" | "BOND_OR_FUND_INCOME" | "OTHER_INCOME" | "LIVING_COSTS" | "HOUSING" | "EDUCATION" | "HEALTHCARE" | "INSURANCE" | "TAX_AND_FEES" | "DEBT_PRINCIPAL_PAYMENT" | "INTEREST_PAYMENT" | "OTHER_EXPENSE")[];
                /**
                 * @description Keeps one-time or recurring entries. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example RECURRING
                 */
                timing?: ("ONE_TIME" | "RECURRING")[];
                /**
                 * @description Keeps the recurring entries with these recurrences; a one-time entry has none and is never kept by this filter. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example MONTHLY
                 */
                recurrence?: ("MONTHLY" | "QUARTERLY" | "YEARLY")[];
                /**
                 * @description Keeps the entries in these currencies. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example VND
                 */
                currency?: ("VND" | "USD")[];
                /**
                 * @description Keeps the entries whose stored effective date is on or after this date, as YYYY-MM-DD. It filters the start date of a recurring entry, not the dates it falls on; those are GET /api/v1/cash-flow-occurrences.
                 * @example 2026-09-01
                 */
                effectiveFrom?: string;
                /**
                 * @description Keeps the entries whose stored effective date is on or before this date, as YYYY-MM-DD. Must not be before effectiveFrom.
                 * @example 2026-09-30
                 */
                effectiveTo?: string;
                /**
                 * @description -effectiveDate (the default) lists the newest effective date first and then the newest created; effectiveDate the oldest first. One key; a leading - sorts descending. Ties are broken by the default order and then by id, so the order is stable between requests. Any other key, or more than one, is rejected as validation-failed naming sort.
                 * @example effectiveDate
                 */
                sort?: "-effectiveDate" | "effectiveDate";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The viewer's catalog, possibly empty */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashFlowEntryResponse"][];
                };
            };
            /** @description A search longer than 120 characters or containing U+0000, an unknown entry type, category, timing, recurrence or currency, a date that is not a calendar date in the form YYYY-MM-DD, effectiveTo before effectiveFrom, or an unknown sort key. Every rejected parameter is named in errors, and the value sent is never repeated. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_2: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CashFlowEntryRequest"];
            };
        };
        responses: {
            /** @description The entry was created */
            201: {
                headers: {
                    /** @description The new entry's URI, as /api/v1/cash-flow-entries/{entryId}. */
                    Location?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashFlowEntryResponse"];
                };
            };
            /** @description A required field is missing, the amount is not positive or too precise, the category does not belong to the entry type, the recurrence or end date does not fit the timing, the end date precedes the effective date, a linked asset or liability is not the viewer's, or both links are sent together. Every problem is reported at once in the errors array. An unrecognised constant is a malformed-request instead, because the body cannot be parsed. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    renew: {
        parameters: {
            query?: never;
            header?: {
                /**
                 * @description Send `web` from the browser client. The refresh token is then set as the HttpOnly, SameSite=Strict cookie `rikkaus_refresh` (Path=/api/v1/auth) and omitted from the body. Omit the header from a native client to keep the token in the body.
                 * @example web
                 */
                "X-Rikkaus-Client"?: string;
            };
            path?: never;
            cookie?: {
                /** @description The web client's refresh token, set by a previous sign-in or renewal. */
                rikkaus_refresh?: string;
            };
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RefreshSessionRequest"];
            };
        };
        responses: {
            /** @description The session was renewed */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionResponse"];
                };
            };
            /** @description No refresh token in the body or in an honoured cookie */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The refresh token is unknown, expired, already used, or revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The refresh cookie was sent without `X-Rikkaus-Client: web`, or from an origin that is not allowlisted. Refused before the token is read, so the session is untouched. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    signOut: {
        parameters: {
            query?: never;
            header?: {
                /**
                 * @description Send `web` from the browser client. The refresh token is then set as the HttpOnly, SameSite=Strict cookie `rikkaus_refresh` (Path=/api/v1/auth) and omitted from the body. Omit the header from a native client to keep the token in the body.
                 * @example web
                 */
                "X-Rikkaus-Client"?: string;
            };
            path?: never;
            cookie?: {
                /** @description The web client's refresh token, set by a previous sign-in or renewal. */
                rikkaus_refresh?: string;
            };
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RefreshSessionRequest"];
            };
        };
        responses: {
            /** @description The session is no longer usable and the cookie is cleared */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No refresh token in the body or in an honoured cookie */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The refresh cookie was sent without `X-Rikkaus-Client: web`, or from an origin that is not allowlisted */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    signInWithGoogle: {
        parameters: {
            query?: never;
            header?: {
                /**
                 * @description Send `web` from the browser client. The refresh token is then set as the HttpOnly, SameSite=Strict cookie `rikkaus_refresh` (Path=/api/v1/auth) and omitted from the body. Omit the header from a native client to keep the token in the body.
                 * @example web
                 */
                "X-Rikkaus-Client"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GoogleSignInRequest"];
            };
        };
        responses: {
            /** @description The session was established */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionResponse"];
                };
            };
            /** @description A field is missing, or the redirect URI is not allowlisted */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Google rejected the code, or the identity could not be verified */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description `X-Rikkaus-Client: web` was sent from an origin that is not allowlisted */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Signed out */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No admin token, or it has expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    signInWithGoogle_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GoogleSignInRequest"];
            };
        };
        responses: {
            /** @description The admin session was opened */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminSessionResponse"];
                };
            };
            /** @description A field is missing, or the redirect URI is not allowlisted */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Google rejected the code, or the Google sign-in is older than 5 minutes (`admin-reauthentication-required`) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Not an active Admin */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_3: {
        parameters: {
            query?: {
                /**
                 * @description Searches the name, symbol, institution and notes. Substring match that ignores letter case and Vietnamese diacritics, so "thao dien" finds "Căn hộ Thảo Điền". Surrounding spaces are ignored and an empty value means no search. % and _ are literal characters, not wildcards. At most 120 characters; a longer value or one containing U+0000 is rejected as validation-failed naming q.
                 * @example thao dien
                 */
                q?: string;
                /**
                 * @description Keeps the assets in these categories. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example BANK_ACCOUNT
                 */
                category?: ("CASH" | "BANK_ACCOUNT" | "TERM_DEPOSIT" | "LISTED_SECURITIES" | "BOND" | "INVESTMENT_FUND" | "REAL_ESTATE" | "PRIVATE_BUSINESS_EQUITY" | "VEHICLE_OR_VALUABLE_ASSET" | "COLLECTIBLE" | "OTHER_ASSET")[];
                /**
                 * @description Keeps the assets valued in these currencies. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example VND
                 */
                currency?: ("VND" | "USD")[];
                /**
                 * @description Keeps the assets with these liquidity levels. Repeat the parameter or separate values with commas; a record matching any of them is kept, and different parameters must all match. Values are the exact constant names. An empty value is ignored; any other unknown value is rejected as validation-failed naming this parameter.
                 * @example HIGH
                 */
                liquidity?: ("HIGH" | "MEDIUM" | "LOW")[];
                /**
                 * @description -valuationDate (the default) lists the newest valuation first and then by name; valuationDate the oldest first; name and -name by name. One key; a leading - sorts descending. Ties are broken by the default order and then by id, so the order is stable between requests. Any other key, or more than one, is rejected as validation-failed naming sort.
                 * @example name
                 */
                sort?: "-valuationDate" | "valuationDate" | "name" | "-name";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The viewer's catalog, possibly empty */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AssetResponse"][];
                };
            };
            /** @description A search longer than 120 characters or containing U+0000, an unknown category, currency or liquidity, or an unknown sort key. Every rejected parameter is named in errors, and the value sent is never repeated. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_3: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateAssetRequest"];
            };
        };
        responses: {
            /** @description The asset was created */
            201: {
                headers: {
                    /** @description The new asset's URI, as /api/v1/assets/{assetId}. */
                    Location?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AssetResponse"];
                };
            };
            /** @description A required field is missing, a value is negative or too precise, a quantity is not positive, a date is impossible, the rate snapshot is incomplete or given for a VND asset, or an instrument field was sent for a category that does not accept it. An unrecognised category, currency or liquidity is a malformed-request instead, because the body cannot be parsed. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_4: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                assetId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The history, current record first */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AssetValuationResponse"][];
                };
            };
            /** @description The asset identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such asset, or it belongs to another user */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method. The history cannot be edited or deleted */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    record: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                assetId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RecordValuationRequest"];
            };
        };
        responses: {
            /** @description The record was appended */
            201: {
                headers: {
                    /** @description The new record's URI, as /api/v1/assets/{assetId}/valuations/{valuationId}. */
                    Location?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AssetValuationResponse"];
                };
            };
            /** @description A required field is missing, the value is negative or too precise, the currency is not the asset's, a date is in the future or before the purchase date, the rate snapshot is incomplete or on a VND record, or a correction names a record that is not this asset's or carries no note. An unrecognised currency is a malformed-request instead, because the body cannot be parsed. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such asset, it belongs to another user, or a concurrent request removed it first */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method. The history cannot be edited or deleted */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    start: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                memberId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StartImpersonationRequest"];
            };
        };
        responses: {
            /** @description The session started */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ImpersonationSessionResponse"];
                };
            };
            /** @description The reason is missing or not 5–500 characters */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Not found. Also the answer to every token that is not a live admin session, so the admin API cannot be told apart from an unknown path. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description `support-access-not-consented`, `member-suspended` or `admin-self-change` */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_5: {
        parameters: {
            query?: {
                status?: "PENDING" | "ACCEPTED" | "REVOKED";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The invitations */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Invitation"][];
                };
            };
            /** @description Not found. Also the answer to every token that is not a live admin session, so the admin API cannot be told apart from an unknown path. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    create_4: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateInvitationRequest"];
            };
        };
        responses: {
            /** @description The invitation was created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Invitation"];
                };
            };
            /** @description The email or plan is missing or invalid */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Not found. Also the answer to every token that is not a live admin session, so the admin API cannot be told apart from an unknown path. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description `invitation-exists` or `member-exists` */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    read_6: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The checklist of the signed-in user */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OnboardingResponse"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    recordProgress: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateOnboardingRequest"];
            };
        };
        responses: {
            /** @description The checklist after recording the progress */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OnboardingResponse"];
                };
            };
            /** @description currentStep is outside 1 to 7 (validation-failed), or the body is not valid JSON, has an unknown status or a currentStep that is not a whole number (malformed-request) */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The request body is not JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                memberId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The member */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminMember"];
                };
            };
            /** @description Not found. Also the answer to every token that is not a live admin session, so the admin API cannot be told apart from an unknown path. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    change: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                memberId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangeMemberRequest"];
            };
        };
        responses: {
            /** @description The member after the change */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminMember"];
                };
            };
            /** @description A value is not one of the allowed values */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Not found. Also the answer to every token that is not a live admin session, so the admin API cannot be told apart from an unknown path. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description `admin-self-change` or `last-admin` */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    snapshot: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The snapshot, possibly of a user with no record yet */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WealthSnapshotResponse"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    readWealthSnapshotInsights: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The six insights, possibly all unavailable for a user with no record yet */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SnapshotInsightsResponse"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    meta: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description API metadata */
            200: {
                headers: {
                    /** @description Correlation identifier for this request */
                    "X-Correlation-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MetaResponse"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    read_7: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The consent and live session */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SupportAccessResponse"];
                };
            };
            /** @description No member access token, or it has expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    history: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The sessions */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SupportAccessEntry"][];
                };
            };
            /** @description No member access token, or it has expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    deletionImpact: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                liabilityId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description What the delete would do */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeletionImpact"];
                };
            };
            /** @description The identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such liability, or it belongs to another user */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    deletionImpact_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                goalId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description What the delete would do */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeletionImpact"];
                };
            };
            /** @description The identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such goal, or it belongs to another user */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_6: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The seven templates, in the backbone's order */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GoalTemplateResponse"][];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method; the templates are read-only */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    listGoalProjections: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The viewer's goal projections, possibly empty */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GoalProjection"][];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    readGoalProjection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /**
                 * @description The goal's identifier.
                 * @example 9d4b1f68-2c7e-4a35-b8f0-6e1a5d3c7b92
                 */
                goalId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The goal's projection */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GoalProjection"];
                };
            };
            /** @description The goal identifier is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No goal with this identifier is visible to the viewer: it does not exist, or it belongs to someone else. The two are deliberately indistinguishable. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    readFinancialHealth: {
        parameters: {
            query?: {
                /** @description The calendar month the cash-flow indicators read, YYYY-MM. Absent means the current month in Asia/Ho_Chi_Minh. Past and future months are accepted. */
                month?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The five indicators and six rules, possibly all unavailable for a user with no record yet */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FinancialHealthResponse"];
                };
            };
            /** @description month is present but blank or not a calendar month in the form YYYY-MM. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    monthly: {
        parameters: {
            query: {
                /** @description The calendar month to report, YYYY-MM. */
                month: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The report, possibly of an empty month */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MonthlyCashFlowReport"];
                };
            };
            /** @description month is missing, blank, or not a calendar month in the form YYYY-MM. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_7: {
        parameters: {
            query: {
                /** @description The first day of the window, included. */
                from: string;
                /** @description The last day of the window, included. Not before from, and less than 24 months after it. */
                to: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The occurrences in the window, possibly none */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashFlowOccurrenceResponse"][];
                };
            };
            /** @description from or to is missing, blank, not a calendar date in the form YYYY-MM-DD, to is before from, or the window is 24 months or longer. Every problem is reported at once in the errors array. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    preview: {
        parameters: {
            query: {
                /** @description MONTHLY, QUARTERLY or YEARLY. */
                recurrence: "MONTHLY" | "QUARTERLY" | "YEARLY";
                /** @description The first occurrence, included. */
                effectiveDate: string;
                /** @description The last day an occurrence may fall on, included. Not before effectiveDate. */
                endDate?: string;
                /** @description How many occurrences to list, 1 to 24. Defaults to 6. */
                count?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The rule's first occurrences */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashFlowSchedulePreviewResponse"];
                };
            };
            /** @description recurrence is missing or not MONTHLY, QUARTERLY or YEARLY; effectiveDate is missing or not a calendar date; endDate is not a calendar date or is before effectiveDate; or count is not a whole number from 1 to 24. Every problem is reported at once in the errors array. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    forecast: {
        parameters: {
            query?: {
                /** @description The first month, YYYY-MM. Defaults to the month after today; from that month to 12 months after the current one. */
                from?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The forecast. Always three months, possibly with no items. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashFlowForecastResponse"];
                };
            };
            /** @description from is not a month in the form YYYY-MM, is before the month after today, or is more than 12 months after the current month. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    deletionImpact_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entryId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description What the delete would do */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeletionImpact"];
                };
            };
            /** @description The identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such entry, or it belongs to another user */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    currentSession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The session is live */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AuthenticatedUserResponse"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    read_8: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                assetId: string;
                valuationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The record */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AssetValuationResponse"];
                };
            };
            /** @description An identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such asset or record, or the asset belongs to another user */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method. A record is never edited or deleted */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    deletionImpact_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                assetId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description What the delete would do */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeletionImpact"];
                };
            };
            /** @description The identifier in the path is not a UUID */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No such asset, or it belongs to another user */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    readAdvisorReport: {
        parameters: {
            query?: {
                /** @description The calendar month the FINANCIAL_HEALTH findings read, YYYY-MM. Absent means the current month in Asia/Ho_Chi_Minh. The snapshot and goal findings are always as of today. */
                month?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The report, possibly with every finding unevaluated for a user with no record yet */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdvisorReportResponse"];
                };
            };
            /** @description month is present but blank or not a calendar month in the form YYYY-MM; the same answer GET /api/v1/financial-health gives. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description No access token, or it has expired or been revoked */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Wrong HTTP method */
            405: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description The requested media type cannot be produced */
            406: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    read_9: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The switches */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AppSettings"];
                };
            };
            /** @description Not found. Also the answer to every token that is not a live admin session, so the admin API cannot be told apart from an unknown path. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    list_8: {
        parameters: {
            query?: {
                /**
                 * @description Part of an email or display name
                 * @example minh.anh
                 */
                q?: string;
                status?: "ACTIVE" | "SUSPENDED";
                plan?: "FREE" | "PAID";
                role?: "ADMIN" | "MEMBER";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The members */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminMember"][];
                };
            };
            /** @description A filter value is not one of the allowed values */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Not found. Also the answer to every token that is not a live admin session, so the admin API cannot be told apart from an unknown path. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    search: {
        parameters: {
            query?: {
                type?: "BOOTSTRAP_PROMOTION" | "ADMIN_SIGN_IN" | "ADMIN_SIGN_IN_REFUSED" | "INVITATION_CREATED" | "INVITATION_REVOKED" | "INVITATION_ACCEPTED" | "MEMBER_STATUS_CHANGED" | "MEMBER_PLAN_CHANGED" | "MEMBER_ROLE_CHANGED" | "SETTING_CHANGED" | "SUPPORT_CONSENT_CHANGED" | "IMPERSONATION_STARTED" | "IMPERSONATION_REQUEST" | "IMPERSONATION_ENDED";
                memberId?: string;
                /** @example 2026-12-01T00:00:00Z */
                from?: string;
                /** @example 2026-12-04T00:00:00Z */
                to?: string;
                /**
                 * @description Zero-based page
                 * @example 0
                 */
                page?: number;
                /**
                 * @description Rows per page, 1–200. Default 50.
                 * @example 50
                 */
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description One page of audit rows */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AuditEventPage"];
                };
            };
            /** @description `page` is negative, `size` is outside 1–200, or a filter is malformed */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description Not found. Also the answer to every token that is not a live admin session, so the admin API cannot be told apart from an unknown path. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    revoke: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                invitationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Revoked */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not found. Also the answer to every token that is not a live admin session, so the admin API cannot be told apart from an unknown path. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
            /** @description `invitation-already-accepted` */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
}
