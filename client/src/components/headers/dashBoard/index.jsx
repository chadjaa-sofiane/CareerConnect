import { useState } from "react";
import { useHistory, Link } from "react-router-dom";
import Grid from "@material-ui/core/Grid";
import Input from "@material-ui/core/Input";
import SearchIcon from "@material-ui/icons/Search";
import InputAdornment from "@material-ui/core/InputAdornment";
import IconButton from "@material-ui/core/IconButton";
import { searchText } from "../../../cache";
import UserBar from "./UserBar";
import MenuIcon from "@material-ui/icons/Menu";
import NavigationBar from "./NavigationBar";
import { makeStyles, withStyles } from "@material-ui/core/styles";
import PhoneNav from "./phoneNav";

const useStyles = makeStyles((theme) => ({
  root: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: ".65rem 1.25rem",
    marginTop: ".75rem",
    background: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 14,
    boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
  },
  burgerMenu: {
    [theme.breakpoints.up("lg")]: {
      display: "none",
    },
  },
  userBarContainer: {
    display: "flex",
    justifyContent: "flex-end",
    flexDirection: "row",
    marginLeft: "auto",
  },
  searchIcon: {
    color: theme.palette.text.secondary,
  },
}));

const SearchField = withStyles((theme) => ({
  root: {
    width: "100%",
    background: "#f1f5f9",
    padding: ".35rem .5rem .35rem 1rem",
    borderRadius: 999,
    border: "1px solid transparent",
    fontSize: ".95rem",
    transition: "border-color .15s ease, background .15s ease",
    "&.Mui-focused": {
      background: theme.palette.background.paper,
      borderColor: theme.palette.primary.light,
    },
  },
}))(Input);

function Header() {
  const classes = useStyles();
  const history = useHistory();
  const [searchTextState, setSearchState] = useState(" ");
  function submit(e) {
    e.preventDefault();
    history.push("/dashboard/search/posts");
    searchText(searchTextState);
  }
  const [open, setOpen] = useState(false);
  return (
    <div className={classes.root}>
      <Link to="/" className="flex shrink-0 items-center gap-2">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground">
          C
        </span>
        <span className="hidden whitespace-nowrap text-base font-bold tracking-tight text-foreground lg:inline">
          Career<span className="text-primary">Connect</span>
        </span>
      </Link>
      <Grid item xs={10} sm={8}>
        <form noValidate autoComplete="off" onSubmit={submit}>
          <SearchField
            disableUnderline
            onChange={(e) => setSearchState(e.target.value)}
            placeholder="Search posts, people, blogs..."
            endAdornment={
              <InputAdornment position="end">
                <IconButton size="small" type="submit" aria-label="search">
                  <SearchIcon className={classes.searchIcon} fontSize="small" />
                </IconButton>
              </InputAdornment>
            }
          />
        </form>
      </Grid>
      <Grid item md={4}>
        <NavigationBar />
      </Grid>
      <Grid item md={4}>
        <UserBar />
      </Grid>
      <PhoneNav open={open} setOpen={setOpen} />
      <IconButton onClick={() => setOpen(true)} className={classes.burgerMenu}>
        <MenuIcon />
      </IconButton>
    </div>
  );
}

export default Header;
