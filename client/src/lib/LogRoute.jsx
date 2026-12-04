import { Route, Redirect } from "react-router-dom";
import { useReactiveVar } from "@apollo/client";
import { isLoggedIn } from "../cache";

const LogRoute = ({ children, ...rest }) => {
  const loggedIn = useReactiveVar(isLoggedIn);
  return (
    <Route
      {...rest}
      render={({ location }) =>
        !loggedIn ? (
          children
        ) : (
          <Redirect to={{ pathname: "/dashboard/search", state: { from: location } }} />
        )
      }
    />
  );
};
export default LogRoute;
