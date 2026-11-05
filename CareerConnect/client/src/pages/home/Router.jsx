import { Switch, Route } from "react-router-dom";
import HomeHeader from "../../components/HomeHeader";
import Intrpduction from "./Intrpduction";

function Router() {
  return (
    <div className="min-h-screen w-full bg-background">
      <HomeHeader />
      <Switch>
        <Route path="/" exact>
          <Intrpduction />
        </Route>
      </Switch>
    </div>
  );
}

export default Router;
