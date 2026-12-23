// Shared by the proxy, the auth tRPC router and the login page.

export const SESSION_COOKIE = "shotmap_session";
// Stay signed in for 90 days.
export const SESSION_MAX_AGE_SECONDS = 90 * 24 * 60 * 60;

export const LOGIN_PATH = "/login";
