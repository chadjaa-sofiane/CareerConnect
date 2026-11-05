import App from "./App";
import { ApolloClient, ApolloProvider } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { onError } from "@apollo/client/link/error";
import { createUploadLink } from "apollo-upload-client";
import cache, { clearSession, isAuthError, isLoggedIn } from "./cache";

const authLink = setContext((_, { headers }) => {
  const token = sessionStorage.getItem("accessToken");
  return {
    headers: {
      ...headers,
      authorization: token ? `bearer ${token}` : "",
    },
  };
});

const httpLink = createUploadLink({
  uri: "/graphql",
});

/**
 * If any request is rejected because our credentials are no longer valid (token signed with an
 * old secret, account deleted / database reset...), drop the stale session and go to the login
 * page instead of leaving the UI stuck. The dashboard hooks handle their own requests; this is
 * the safety net for everything else (mutations, profile pages...).
 */
const sessionLink = onError(({ graphQLErrors }) => {
  if (!isLoggedIn() || !isAuthError(graphQLErrors)) return;
  // flipping isLoggedIn makes <AuthRoute> redirect to /login (no page reload, notice is kept)
  clearSession(
    "Your session has expired or the account no longer exists. Please log in again."
  );
});

const client = new ApolloClient({
  link: sessionLink.concat(authLink.concat(httpLink)),
  cache,
});

const ApolloApp = () => (
  <ApolloProvider client={client}>
    <App />
  </ApolloProvider>
);
export default ApolloApp;
