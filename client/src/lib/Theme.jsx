import { createTheme, ThemeProvider } from "@material-ui/core/styles";

/**
 * Material UI theme mirroring the design tokens in src/index.css, so the MUI v4
 * screens and the shadcn/Tailwind screens share one visual language.
 */
const tokens = {
  primary: "#3730a3",
  primaryDark: "#312e81",
  primaryLight: "#4f46e5",
  accent: "#ea580c",
  accentDark: "#c2410c",
  background: "#f4f6fb",
  card: "#ffffff",
  border: "#e2e8f0",
  text: "#1e293b",
  textMuted: "#64748b",
  ring: "#6366f1",
};

const fontFamily = [
  "Inter",
  "-apple-system",
  "BlinkMacSystemFont",
  '"Segoe UI"',
  "Roboto",
  '"Helvetica Neue"',
  "Arial",
  "sans-serif",
  '"Apple Color Emoji"',
  '"Segoe UI Emoji"',
  '"Segoe UI Symbol"',
].join(",");

const softShadow = "0 1px 2px rgba(15, 23, 42, 0.05), 0 4px 12px rgba(15, 23, 42, 0.06)";
const hoverShadow = "0 2px 4px rgba(15, 23, 42, 0.06), 0 10px 24px rgba(15, 23, 42, 0.1)";

const theme = createTheme({
  palette: {
    primary: {
      main: tokens.primary,
      dark: tokens.primaryDark,
      light: tokens.primaryLight,
      contrastText: "#ffffff",
    },
    secondary: {
      main: tokens.accent,
      dark: tokens.accentDark,
      light: "#fb923c",
      contrastText: "#ffffff",
    },
    error: { main: "#dc2626" },
    background: {
      default: tokens.background,
      paper: tokens.card,
    },
    text: {
      primary: tokens.text,
      secondary: tokens.textMuted,
    },
    divider: tokens.border,
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily,
    h3: { fontWeight: 700, letterSpacing: "-0.02em" },
    h4: { fontWeight: 700, letterSpacing: "-0.02em" },
    h5: { fontWeight: 600, letterSpacing: "-0.01em" },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  props: {
    MuiButtonBase: { disableRipple: false },
    MuiButton: { disableElevation: true },
    MuiCard: { elevation: 0 },
  },
  overrides: {
    MuiPaper: {
      rounded: { borderRadius: 14 },
      elevation1: { boxShadow: softShadow },
      outlined: { border: `1px solid ${tokens.border}` },
    },
    MuiCard: {
      root: {
        border: `1px solid ${tokens.border}`,
        boxShadow: softShadow,
        borderRadius: 14,
        transition: "box-shadow .2s ease",
        "&:hover": { boxShadow: hoverShadow },
      },
    },
    MuiCardHeader: {
      root: { padding: "20px 20px 8px" },
    },
    MuiCardContent: {
      root: { padding: "12px 20px", "&:last-child": { paddingBottom: 20 } },
    },
    MuiCardActions: {
      root: { padding: "8px 20px 16px" },
    },
    MuiButton: {
      root: { borderRadius: 10, padding: "8px 18px" },
      outlined: { padding: "7px 18px", borderColor: tokens.border },
      outlinedPrimary: {
        borderColor: "rgba(55, 48, 163, 0.35)",
        "&:hover": { borderColor: tokens.primary, backgroundColor: "rgba(55, 48, 163, 0.05)" },
      },
      outlinedSecondary: {
        borderColor: "rgba(234, 88, 12, 0.4)",
        "&:hover": { borderColor: tokens.accent, backgroundColor: "rgba(234, 88, 12, 0.05)" },
      },
      containedPrimary: {
        "&:hover": { backgroundColor: tokens.primaryDark },
      },
    },
    MuiTab: {
      root: {
        textTransform: "none",
        fontWeight: 600,
        fontSize: "0.95rem",
        minWidth: 0,
        "@media (min-width: 600px)": { minWidth: 0 },
      },
    },
    MuiTabs: {
      indicator: { height: 3, borderRadius: 3 },
    },
    MuiMenu: {
      paper: {
        border: `1px solid ${tokens.border}`,
        boxShadow: hoverShadow,
        borderRadius: 12,
      },
    },
    MuiMenuItem: {
      root: { fontFamily, fontSize: "0.925rem", paddingTop: 10, paddingBottom: 10 },
    },
    MuiAvatar: {
      colorDefault: { backgroundColor: "#e0e7ff", color: tokens.primary },
    },
    MuiInputBase: {
      root: { fontFamily },
    },
    MuiOutlinedInput: {
      root: {
        borderRadius: 10,
        "& $notchedOutline": { borderColor: tokens.border },
        "&:hover $notchedOutline": { borderColor: tokens.ring },
      },
    },
    MuiDivider: {
      root: { backgroundColor: tokens.border },
    },
    MuiListItem: {
      root: { borderRadius: 10 },
    },
    MuiDrawer: {
      paper: { borderRadius: 0 },
    },
    MuiTypography: {
      colorPrimary: { color: tokens.primary },
    },
  },
});

const Theme = ({ children }) => {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
};

export default Theme;
