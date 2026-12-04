import { useState } from "react";
import { Link, useHistory } from "react-router-dom";
import { isLoggedIn } from "../cache";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Home", to: "/", active: true },
  { label: "Jobs", soon: true },
  { label: "Blogs", soon: true },
  { label: "About", soon: true },
];

const Brand = () => (
  <Link to="/" className="flex items-center gap-2.5">
    <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground shadow-sm">
      C
    </span>
    <span className="text-lg font-bold tracking-tight text-foreground">
      Career<span className="text-primary">Connect</span>
    </span>
  </Link>
);

const AuthButtons = ({ className = "" }) => {
  const history = useHistory();
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {isLoggedIn() ? (
        <Button onClick={() => history.push("/dashboard/search")}>
          Go to dashboard
        </Button>
      ) : (
        <>
          <Button variant="ghost" onClick={() => history.push("/login")}>
            Log in
          </Button>
          <Button onClick={() => history.push("/regester")}>
            Create account
          </Button>
        </>
      )}
    </div>
  );
};

function HomeHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Brand />

        {/* desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ label, to, soon, active }) => (
            <Link
              key={label}
              to={to || "/"}
              aria-disabled={soon}
              className={
                active
                  ? "rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground"
                  : "pointer-events-none rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground/60"
              }
            >
              {label}
              {soon && <span className="ml-1.5 align-middle text-[10px] font-semibold uppercase tracking-wide text-muted-foreground/50">soon</span>}
            </Link>
          ))}
        </nav>

        <AuthButtons className="hidden md:flex" />

        {/* mobile burger */}
        <button
          aria-label="open menu"
          onClick={() => setOpen(!open)}
          className="flex size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent md:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? (
              <>
                <path d="M6 6l12 12" />
                <path d="M18 6L6 18" />
              </>
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* mobile menu */}
      {open && (
        <div className="border-t border-border/70 bg-card px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map(({ label, to, soon, active }) => (
              <Link
                key={label}
                to={to || "/"}
                onClick={() => setOpen(false)}
                className={
                  active
                    ? "rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground"
                    : "pointer-events-none rounded-lg px-4 py-2.5 text-sm font-medium text-muted-foreground/60"
                }
              >
                {label}
                {soon && <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground/50">soon</span>}
              </Link>
            ))}
          </nav>
          <div className="mt-4 border-t border-border/70 pt-4">
            <AuthButtons className="[&>button]:flex-1 w-full" />
          </div>
        </div>
      )}
    </header>
  );
}

export default HomeHeader;
