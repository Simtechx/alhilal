import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { AudioProvider } from "../components/audio-player";
import { PwaInstall } from "../components/PwaInstall";
import { PwaUpdate } from "../components/PwaUpdate";
import { SiteShell } from "../components/site-shell";
import { prefetchRecordings } from "../components/sections";
import { reportLovableError } from "../lib/lovable-error-reporting";

/* 1. Error surfaces */
function NotFoundComponent() {
  return (
    <div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden px-5 py-16">
      {/* Soft homepage atmosphere behind the frost card */}
      <img
        src="/nu/06_nuHilal.webp"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[72%_28%] opacity-[0.18] blur-[1px]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />

      <div className="relative z-[1] w-full max-w-lg rounded-[2rem] border border-white/45 bg-[oklch(0.92_0.008_95)/0.72] px-6 py-12 text-center shadow-[inset_0_1px_0_oklch(1_0_0_/0.55),0_24px_60px_-36px_oklch(0.22_0.045_175_/0.55)] backdrop-blur-xl sm:px-10 sm:py-14">
        <p className="tnum font-serif text-[clamp(4.5rem,16vw,6.5rem)] leading-none tracking-tight text-primary">
          4<span className="accent-italic">0</span>4
        </p>
        <h1 className="mt-5 font-serif text-3xl text-primary sm:text-4xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">
          This link made wudu, then forgot where it was going. It never made it back to the musallah.
        </p>
        <Link
          to="/"
          className="mt-9 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-8 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-accent"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

/* 2. Root route + document head */
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    // Each content route, / included, must still set its own head(). The Hilal icon used in
    // link previews lives in pageSEO. Do not add og:image here, or a route without its own
    // head would inherit this root image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#F7F5F0" },
      { name: "application-name", content: "Al Hilal" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "Al Hilal" },
      { title: "Masjid Al Hilal" },
      { name: "description", content: "Masjid Al Hilal, Overport, Durban" },
      { property: "og:title", content: "Masjid Al Hilal" },
      { property: "og:description", content: "Masjid Al Hilal, Overport, Durban" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png?v=6", type: "image/png", sizes: "48x48" },
      { rel: "icon", href: "/favicon.ico?v=6", sizes: "any" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=6", sizes: "180x180" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

/* 3. HTML shell */
function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/* 4. App providers (watermark + PWA after first paint) */
function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isBoard = pathname === "/board" || pathname === "/boardhub";

  useEffect(() => {
    if (isBoard) return;
    prefetchRecordings();
  }, [isBoard]);

  useEffect(() => {
    const show = () => document.body.classList.add("watermark");
    if (!window.requestIdleCallback) {
      const id = window.setTimeout(show, 400);
      return () => window.clearTimeout(id);
    }
    const id = window.requestIdleCallback(show, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }, []);

  useEffect(() => {
    const stronger = pathname === "/board-admin";
    document.body.classList.toggle("watermark-strong", stronger);
    return () => document.body.classList.remove("watermark-strong");
  }, [pathname]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <AudioProvider>
        {/* Keep shell mounted for normal pages; only the board is fullscreen chrome-free. */}
        {isBoard ? <Outlet /> : <SiteShell><Outlet /></SiteShell>}
        {!isBoard && (
          <>
            <PwaInstall />
            <PwaUpdate />
          </>
        )}
      </AudioProvider>
    </QueryClientProvider>
  );
}
