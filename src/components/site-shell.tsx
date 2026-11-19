import { Link, useRouterState } from "@tanstack/react-router";
import { Clock, Headphones, Home, Menu, Radio, X, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { contact, links } from "@/lib/masjid-data";

/** Emblem for chrome; full lockup is /hLogo.png (offline / splash). */
const LOGO_SRC = "/hbelm-176.png";

/* 1. Nav */
const pages: { to: "/" | "/salaah" | "/audio" | "/live" | "/community" | "/about" | "/board" | "/contact"; label: string; short?: string; icon?: LucideIcon }[] = [
  { to: "/", label: "Home", icon: Home },
  { to: "/salaah", label: "Salaah Times", short: "Salaah", icon: Clock },
  { to: "/audio", label: "Audio Library", short: "Audio", icon: Headphones },
  { to: "/live", label: "Live", icon: Radio },
  { to: "/community", label: "Community" },
  { to: "/about", label: "About" },
  { to: "/board", label: "Notice Board" },
  { to: "/contact", label: "Contact" },
];

const headerNav = pages.filter((page) => page.to !== "/board" && page.to !== "/contact");
const barNav = pages.filter((page) => page.icon);

/* 2. Brand */
export function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-3">
      <img
        src={LOGO_SRC}
        alt="Musjid Al Hilal"
        width={44}
        height={44}
        decoding="async"
        className="h-10 w-10 shrink-0 rounded-[0.85rem] object-cover shadow-[0_1px_2px_rgb(0_0_0/0.08)] sm:h-11 sm:w-11 sm:rounded-[1rem]"
      />
      <span className="leading-none">
        <span className="block font-serif text-xl text-primary">Al Hilal</span>
        <span className="eyebrow !text-[0.6rem] !tracking-[0.3em]">Masjid · Overport</span>
      </span>
    </Link>
  );
}

/* 3. Chrome (header / footer / mobile bar) */
export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen pb-[max(5rem,calc(4.5rem+env(safe-area-inset-bottom)))] md:pb-0">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/95 supports-[backdrop-filter]:bg-background/90 supports-[backdrop-filter]:backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex min-h-16 items-center justify-between gap-3 py-3">
            <Wordmark />
            <nav className="hidden items-center gap-5 xl:gap-7 lg:flex">
              {headerNav.map((page) => (
                <Link key={page.to} to={page.to} activeOptions={{ exact: page.to === "/" }}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary data-[status=active]:font-semibold">
                  {page.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              {/* Reserve space so the install portal cannot shift the header. */}
              <div id="pwa-install-anchor" className="grid h-10 w-10 shrink-0 place-items-center lg:hidden" />
              <Link to="/live" className="hidden items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-accent sm:inline-flex">
                <Radio size={15} /> Listen Live
              </Link>
              <button onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded-full border border-border md:hidden" aria-label="Menu" aria-expanded={open}>
                {open ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
          <nav className="hidden flex-wrap gap-x-5 gap-y-2 pb-4 md:flex lg:hidden">
            {pages.map((page) => (
              <Link key={page.to} to={page.to} activeOptions={{ exact: page.to === "/" }}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:font-semibold data-[status=active]:text-primary">
                {page.label}
              </Link>
            ))}
          </nav>
        </div>
        {open && (
          <nav className="border-t border-border bg-background px-5 py-4 md:hidden">
            {pages.map((page) => (
              <Link key={page.to} to={page.to} onClick={() => setOpen(false)} className="block py-3 font-serif text-2xl text-foreground data-[status=active]:text-primary">{page.label}</Link>
            ))}
          </nav>
        )}
      </header>

      {/* Keep <main> mounted across routes — remounting via key caused page bumps. */}
      <main>{children}</main>

      <footer className="mt-24 border-t border-border bg-secondary">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div className="sm:col-span-2">
            <Wordmark />
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">A place of worship and a centre of guidance in Overport, Durban — serving the community since 2004.</p>
            <p className="mt-4 text-sm text-muted-foreground">{contact.address}</p>
            <a href={contact.phoneHref} className="mt-1 block text-sm hover:text-primary">{contact.phoneDisplay}</a>
            <a href={`mailto:${contact.email}`} className="block text-sm hover:text-primary">{contact.email}</a>
          </div>
          <div className="space-y-2 text-sm">
            <p className="eyebrow mb-3">Visit</p>
            <Link to="/salaah" className="block hover:text-primary">Salaah Times</Link>
            <Link to="/board" className="block hover:text-primary">Notice Board</Link>
            <Link to="/community" className="block hover:text-primary">Community</Link>
            <Link to="/contact" className="block hover:text-primary">Contact & Directions</Link>
          </div>
          <div className="space-y-2 text-sm">
            <p className="eyebrow mb-3">Listen</p>
            <Link to="/live" className="block hover:text-primary">Live Audio</Link>
            <Link to="/audio" className="block hover:text-primary">Audio Library</Link>
            <a href={links.archive} target="_blank" rel="noreferrer" className="block hover:text-primary">Recording archive ↗</a>
            <a href={contact.youtube} target="_blank" rel="noreferrer" className="block hover:text-primary">YouTube ↗</a>
            <a href={contact.whatsapp} target="_blank" rel="noreferrer" className="block hover:text-primary">WhatsApp ↗</a>
          </div>
        </div>
        <p className="border-t border-border py-5 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Al-Hilal Trust · Masjid Al Hilal</p>
      </footer>

      <nav className="glass-nav fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 grid grid-cols-4 rounded-full px-1 py-2.5 md:hidden">
        {barNav.map(({ to, label, short, icon: Icon }) => (
          <Link key={to} to={to} activeOptions={{ exact: to === "/" }}
            className="flex flex-col items-center gap-1 text-[0.68rem] font-medium text-primary-foreground/70 data-[status=active]:text-champagne">
            {Icon && <Icon size={19} strokeWidth={1.75} />} {short ?? label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/* 4. Inner page title */
export function PageHeader({ eyebrow, title, accent, children }: { eyebrow: string; title: string; accent?: string; children?: ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-16 pb-10 md:px-8 md:pt-24">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-4 max-w-3xl text-4xl leading-[1.05] sm:text-5xl lg:text-7xl">
        {title} {accent && <span className="accent-italic">{accent}</span>}
      </h1>
      {children && <div className="mt-6 max-w-xl text-lg text-muted-foreground">{children}</div>}
    </section>
  );
}
