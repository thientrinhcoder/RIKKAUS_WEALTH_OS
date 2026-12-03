package com.rikkaus.wealth.membership.api;

import org.springframework.http.MediaType;

/** Shared strings for the membership slice's OpenAPI annotations. */
final class AdminApiDocs {

    static final String PROBLEM_JSON = MediaType.APPLICATION_PROBLEM_JSON_VALUE;
    static final String PROBLEM_SCHEMA_REF = "#/components/schemas/ProblemDetail";
    static final String JSON = MediaType.APPLICATION_JSON_VALUE;
    static final String HIDDEN_NOT_FOUND =
            "Not found. Also the answer to every token that is not a live admin session, so the admin API "
                    + "cannot be told apart from an unknown path.";

    private AdminApiDocs() {}
}
