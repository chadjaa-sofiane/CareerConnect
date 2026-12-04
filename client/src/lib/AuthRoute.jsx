import { Route, Redirect } from "react-router-dom";
import { useReactiveVar } from "@apollo/client";
import { isLoggedIn } from "../cache";

function AuthRoute({ children, ...rest }) {
  const loggedIn = useReactiveVar(isLoggedIn);
  return (
    <Route
      {...rest}
      render={({ location }) =>
        !loggedIn ? (
          <Redirect to={{ pathname: "/login", state: { from: location } }} />
        ) : (
          children
        )
      }
    />
  );
}

export default AuthRoute;
