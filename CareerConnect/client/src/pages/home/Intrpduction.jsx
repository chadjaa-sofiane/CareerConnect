import { useHistory } from "react-router";
import { isLoggedIn } from "../../cache";
import { Button } from "@/components/ui/button";

const features = [
  {
    title: "For job seekers",
    description:
      "Build your profile, browse openings by field, schedule and salary, and apply in one click.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
      </svg>
    ),
  },
  {
    title: "For employers",
    description:
      "Post positions with the details that matter - hours, time range, salary - and review applicants easily.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <path d="M3 12h18" />
      </svg>
    ),
  },
  {
    title: "Blogs & community",
    description:
      "Share experience, publish articles with images and keep in touch with people in your field.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
];

function Intrpduction() {
  const history = useHistory();
  return (
    <main>
      {/* hero */}
      <section className="relative overflow-hidden">
        {/* decorative background */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_70%_-10%,#e0e7ff_0%,transparent_60%),radial-gradient(40rem_24rem_at_10%_10%,#ffedd5_0%,transparent_55%)]"
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 pb-20 pt-20 text-center sm:px-6 sm:pb-28 sm:pt-28">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold text-muted-foreground shadow-sm">
            <span className="size-1.5 rounded-full bg-secondary" />
            Jobs, employers and job seekers in one place
          </span>

          <h1 className="max-w-3xl text-balance text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Find the job that <span className="text-primary">fits your life</span>
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            CareerConnect brings employers and job seekers together. Search openings
            by field, working hours and salary, present yourself with a profile and
            blog, and connect directly - no middlemen.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {isLoggedIn() ? (
              <Button size="lg" className="h-12 min-w-48 text-base" onClick={() => history.push("/dashboard/search")}>
                Go to dashboard
              </Button>
            ) : (
              <>
                <Button size="lg" className="h-12 min-w-44 text-base" onClick={() => history.push("/regester")}>
                  Get started - it's free
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 min-w-36 bg-card text-base"
                  onClick={() => history.push("/login")}
                >
                  Log in
                </Button>
              </>
            )}
          </div>

          <dl className="mt-16 grid w-full max-w-2xl grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card/70 py-5 shadow-sm backdrop-blur">
            {[
              ["58", "states covered"],
              ["20+", "job fields"],
              ["1 click", "to apply"],
            ].map(([value, label]) => (
              <div key={label} className="px-2 text-center">
                <dt className="order-last mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {label}
                </dt>
                <dd className="text-xl font-bold text-primary sm:text-2xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-3">
          {features.map(({ title, description, icon }) => (
            <article
              key={title}
              className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="mb-4 inline-flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                {icon}
              </span>
              <h2 className="text-base font-semibold text-foreground">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <span className="font-semibold text-foreground">
            Career<span className="text-primary">Connect</span>
          </span>
          <span>Built for people looking for their next opportunity.</span>
        </div>
      </footer>
    </main>
  );
}

export default Intrpduction;
