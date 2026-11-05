import { useState, useEffect, useCallback } from "react";
import { useHistory, useLocation } from "react-router";
import {
  gql,
  useApolloClient,
  useLazyQuery,
  useMutation,
  useQuery,
} from "@apollo/client";
import { isLoggedIn, userInfo, clearSession, isAuthError, sessionNotice } from "../cache";
import { GET_MY_INFO } from "../graphql/queries";

export const useForm = (initialState = {}) => {
  const [state, setState] = useState(initialState);
  const onChange = (e, el) => {
    const { name, value, checked, type } = e.target;
    const input = type === "checkbox" ? checked : value;
    if (el) {
      return setState({
        ...state,
        [el]: {
          ...state[el],
          [name]: input,
        },
      });
    }
    setState({
      ...state,
      [name]: input,
    });
  };
  return [state, onChange, setState];
};

const REFRESH_TOKEN = gql`
  query refreshToken($refreshToken: String!) {
    refreshToken(refreshToken: $refreshToken)
  }
`;

const SESSION_EXPIRED = "Your session has expired or the account no longer exists. Please log in again.";

/** Drop the session and go to the login page (used when the API rejects our tokens). */
export const useEndSession = () => {
  const client = useApolloClient();
  return useCallback(
    (notice = SESSION_EXPIRED) => {
      clearSession(notice); // isLoggedIn(false) -> <AuthRoute> redirects to /login
      client.cache.evict({ fieldName: "getMyInfo" });
      client.cache.gc();
    },
    [client]
  );
};

/**
 * Step 1 of the dashboard bootstrap: make sure we hold an access token.
 * Returns true once a token is available (either already in sessionStorage or freshly
 * obtained from the refresh token). A rejected refresh token ends the session.
 */
export const useToken = () => {
  const endSession = useEndSession();
  const [ready, setReady] = useState(() => !!sessionStorage.getItem("accessToken"));
  const [refresh] = useLazyQuery(REFRESH_TOKEN, {
    fetchPolicy: "network-only",
    onCompleted(data) {
      if (!data?.refreshToken) return endSession();
      sessionStorage.setItem("accessToken", data.refreshToken);
      setReady(true);
    },
    onError() {
      endSession();
    },
  });
  useEffect(() => {
    if (ready || !isLoggedIn()) return;
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return endSession();
    refresh({ variables: { refreshToken } });
  }, [ready, refresh, endSession]);
  return ready;
};

/**
 * Step 2: load the profile into the `userInfo` reactive var. Only runs once `enabled`
 * (i.e. after useToken() reported a token), so the request always carries the Authorization
 * header. If the API answers "unauthenticated" (stale token, deleted account) the session ends.
 */
export const useGetMyInfo = (enabled = true) => {
  const endSession = useEndSession();
  const { loading } = useQuery(GET_MY_INFO, {
    skip: !enabled || !isLoggedIn(),
    fetchPolicy: "network-only",
    onCompleted(data) {
      if (data?.getMyInfo) userInfo(data.getMyInfo);
      else endSession();
    },
    onError(error) {
      if (isAuthError(error.graphQLErrors)) endSession();
      else endSession("Could not load your profile. Please log in again.");
    },
  });
  return !enabled || loading;
};

export const useLogAuth = (MUTATION, input, setErrors) => {
  const history = useHistory();
  const [callBack, { loading }] = useMutation(MUTATION, {
    update(_, { data }) {
      if (data?.Register) {
        const { Register } = data;
        sessionStorage.setItem("accessToken", Register.accessToken);
        localStorage.setItem("refreshToken", Register.refreshToken);
      }
      if (data?.Login) {
        const { Login } = data;
        sessionStorage.setItem("accessToken", Login.accessToken);
        localStorage.setItem("refreshToken", Login.refreshToken);
      }
      isLoggedIn(true);
      sessionNotice("");
      history.push("/dashboard/search");
    },
    onError({ graphQLErrors }) {
      setErrors({});
      if (!graphQLErrors) return;
      const exception = graphQLErrors[0]?.extensions;
      exception?.validationErrors?.map((e) => {
        return setErrors((p) => ({ ...p, [e.property]: e.constraints }));
      });
      exception?.exception?.validationErrors?.map((e) => {
        return setErrors((p) => ({ ...p, [e.property]: e.constraints }));
      });
      if (exception?.errors)
        setErrors((p) => ({ ...p, ...exception["errors"] }));
      if (exception?.keyPattern)
        Object.keys(exception.keyPattern).map((el) =>
          setErrors((p) => ({ ...p, [el]: 1 }))
        );
      if (exception?.exception?.keyPattern)
        Object.keys(exception.exception.keyPattern).map((el) =>
          setErrors((p) => ({ ...p, [el]: 1 }))
        );
    },
  });
  const submit = async (e) => {
    e.preventDefault();
    await callBack({ variables: { input } });
  };
  return { submit, loading };
};

export const useTabValue = (array, mainPath = "/") => {
  const history = useHistory();
  const { pathname } = useLocation();
  const [value, setValue] = useState(0);
  const pathArray = pathname.split("/");

  function handleChange(_, nextEvent) {
    setValue(nextEvent);
    history.push(`${mainPath}/${array[nextEvent]}`);
  }

  const findDefaultValue = useCallback(() => {
    return array.forEach((el) => {
      if (pathArray.indexOf(el) > 0) {
        setValue(array.indexOf(el));
        return;
      }
    });
  }, [pathArray, array]);

  useEffect(() => {
    findDefaultValue();
  }, [findDefaultValue]);
  return {
    handleChange,
    value,
  };
};

export const useLogout = () => {
  const client = useApolloClient();
  const { push } = useHistory();
  function logout() {
    clearSession();
    client.cache.evict({ fieldName: "getMyInfo" });
    client.cache.gc();
    push("/");
  }
  return logout;
};
