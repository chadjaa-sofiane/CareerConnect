import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import { Switch, Route } from "react-router-dom";
import Login from "./pages/Login";
import Regester from "./pages/Regester";
import Container from "@material-ui/core/Container";
import DashboardRouter from "./pages/dashboard/Router";
import HomeRouter from "./pages/home/Router";
import AuthRoute from "./lib/AuthRoute";
import LogRoute from "./lib/LogRoute";
import Theme from "./lib/Theme";

function App() {
  return (
    <Theme>
      <Switch>
        <LogRoute path="/login">
          <Container maxWidth="xl">
            <Login />
          </Container>
        </LogRoute>
        <LogRoute path="/regester">
          <Container maxWidth="xl">
            <Regester />
          </Container>
        </LogRoute>
        <AuthRoute path="/dashboard">
          <Container maxWidth="xl">
            <DashboardRouter />
          </Container>
        </AuthRoute>
        <Route path="/" exact>
          <HomeRouter />
        </Route>
      </Switch>
    </Theme>
  );
}

export default App;
