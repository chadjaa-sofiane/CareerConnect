import { InMemoryCache, makeVar } from "@apollo/client";

const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        isLoggedIn() {
          return isLoggedIn();
        },
        userInfo() {
          return userInfo();
        },
        searchText() {
          return searchText();
        },
      },
    },
  },
});

export const isLoggedIn = makeVar(!!localStorage.getItem("refreshToken"));
export const userInfo = makeVar(null);
export const searchText = makeVar(" ");
/** message shown on the login page after the session was dropped (expired / account gone) */
export const sessionNotice = makeVar("");

/** forget both tokens and the cached profile; `notice` is displayed on the login page */
export const clearSession = (notice = "") => {
  localStorage.removeItem("refreshToken");
  sessionStorage.removeItem("accessToken");
  userInfo(null);
  isLoggedIn(false);
  sessionNotice(notice);
};

/** true when the API rejected our credentials (invalid token, or the account no longer exists) */
export const isAuthError = (graphQLErrors = []) =>
  graphQLErrors.some(
    (e) =>
      e?.extensions?.code === "UNAUTHENTICATED" ||
      /Access denied! You need to be authorized/i.test(e?.message || "")
  );

export default cache;
