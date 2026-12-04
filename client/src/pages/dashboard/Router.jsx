import { Switch, Route } from "react-router-dom";
import Search from "./Search";
import Profile from "./Profile";
import Home from "./Home";
import UserSetting from "./userSetting";
import DashBoardHeader from "../../components/headers/dashBoard";
import PostDetails from "../../components/postComponent/postDetails";
import CreatePost from "./CreatePost";
import Grid from "@material-ui/core/Grid";
import { useToken, useGetMyInfo } from "../../lib/hooks";
import { useReactiveVar } from "@apollo/client";
import { userInfo } from "../../cache";
import { makeStyles } from "@material-ui/core/styles";
import CreateBlog from "./CreateBlog";
import CircularProgress from "@material-ui/core/CircularProgress";

const useStyle = makeStyles({
  root: {
    paddingTop: "1rem",
  },
});

function RouterApp() {
  const classes = useStyle();
  const tokenReady = useToken(); // 1. access token available
  const infoLoading = useGetMyInfo(tokenReady); // 2. then load the profile
  const me = useReactiveVar(userInfo);
  if (!tokenReady || infoLoading || !me)
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
        }}
      >
        <CircularProgress color="primary" />
      </div>
    );
  return (
    <>
      <DashBoardHeader />
      <Grid container spacing={1} className={classes.root}>
        <Switch>
          <Route path="/dashboard/home">
            <Home />
          </Route>
          <Route path="/dashboard/search">
            <Search />
          </Route>
          <Route path="/dashboard/profile/setting">
            <UserSetting />
          </Route>
          <Route path="/dashboard/profile/:userName">
            <Profile />
          </Route>
          <Route path="/dashboard/createPost">
            <CreatePost />
          </Route>
          <Route path="/dashboard/CreateBlog">
            <CreateBlog />
          </Route>
          <Route path="/dashboard/post/:id">
            <PostDetails />
          </Route>
        </Switch>
      </Grid>
    </>
  );
}

export default RouterApp;
