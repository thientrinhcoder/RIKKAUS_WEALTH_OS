/**
 * Account vocabulary shared by the identity and membership slices: role, status and plan.
 *
 * <p>The values are stored on {@code wealth.users}, which the identity slice owns; the membership slice
 * reads and changes them through {@code identity.application}. Keeping the enumerations here lets both use
 * the same type without either depending on the other's domain.
 */
package com.rikkaus.wealth.shared.account;
