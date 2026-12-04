package com.rikkaus.wealth.shared.account;

/**
 * What an account may do beyond its own data.
 *
 * <p>In {@code shared} because two slices act on it: {@code identity} stores it and decides sign-in, and
 * {@code membership} changes it from the admin portal. Neither may reach into the other's domain package.
 */
public enum AccountRole {
    ADMIN,
    MEMBER
}
