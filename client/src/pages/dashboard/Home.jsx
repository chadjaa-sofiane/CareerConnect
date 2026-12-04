import { useHistory } from "react-router";
import Grid from "@material-ui/core/Grid";
import Paper from "@material-ui/core/Paper";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemText from "@material-ui/core/ListItemText";
import Button from "@material-ui/core/Button";
import Typography from "@material-ui/core/Typography";
import { makeStyles } from "@material-ui/core/styles";
import { userInfo } from "../../cache";

const useStyles = makeStyles((theme) => ({
  panel: {
    padding: "1.25rem 1.5rem",
    border: `1px solid ${theme.palette.divider}`,
  },
  panelTitle: {
    fontWeight: 600,
    marginBottom: ".5rem",
  },
  createPanel: {
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "1rem",
    border: `1px solid ${theme.palette.divider}`,
  },
}));

function Home() {
  const classes = useStyles();
  const history = useHistory();
  const userType = userInfo().userType;
  return (
    <>
      <Grid item xs={12} sm={4}>
        <Paper elevation={0} className={classes.panel}>
          <Typography color="primary" className={classes.panelTitle}>
            Browse
          </Typography>
          <List disablePadding>
            <ListItem button onClick={() => history.push("/dashboard/search/Posts")}>
              <ListItemText primary="Posts" />
            </ListItem>
            <ListItem button onClick={() => history.push("/dashboard/search/Employers")}>
              <ListItemText primary="Employers" />
            </ListItem>
          </List>
        </Paper>
      </Grid>
      {userType && (
        <Grid item xs={12} sm>
          <Paper elevation={0} className={classes.createPanel}>
            <div>
              <Typography color="primary" className={classes.panelTitle}>
                Share something
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Post a job opening or publish a blog for your network.
              </Typography>
            </div>
            <div style={{ display: "flex", gap: ".75rem", flexWrap: "wrap" }}>
              <Button
                onClick={() => history.push("/dashboard/post/createPost")}
                variant="contained"
                color="primary"
              >
                Create new post
              </Button>
              <Button
                onClick={() => history.push("/dashboard/CreateBlog")}
                variant="outlined"
                color="primary"
              >
                Write a blog
              </Button>
            </div>
          </Paper>
        </Grid>
      )}
    </>
  );
}

export default Home;
