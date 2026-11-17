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
    <div className="flex min-h-[70vh] items-center justify-center px-5 py-16">
      <div className="glass w-full max-w-xl rounded-[2rem] px-6 py-10 text-center shadow-soft sm:px-10">
        <p className="eyebrow">GPS has left the chat</p>
        <p className="tnum mt-5 font-serif text-[clamp(4.5rem,18vw,7.5rem)] leading-none tracking-tight text-primary">
          4<span className="accent-italic">0</span>4
        </p>
        <h1 className="mt-5 font-serif text-3xl text-primary sm:text-4xl">
          This page took a wrong turn at Crescent Street.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
          We asked the notice board, peeked at the parking, and even checked if it was
          waiting for Jumuah. No luck — the link packed up and moved out.
        </p>
        <p className="mt-3 text-sm text-muted-foreground/80">
          Your destination is unavailable. Recalculating…
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-accent"
          >
            Back to the courtyard
          </Link>
          <Link
            to="/salaah"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-primary/25 px-6 py-2.5 text-sm font-semibold text-primary transition hover:bg-secondary"
          >
            Check salaah times
          </Link>
        </div>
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
      { rel: "preload", as: "style", href: "https://fonts.googleapis.com/css2?family=Fraunces:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap" },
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

/* 4. App providers (fonts, watermark, PWA after first paint) */
const fontStylesheet = "https://fonts.googleapis.com/css2?family=Fraunces:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap";

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isBoard = pathname === "/board" || pathname === "/boardhub";

  useEffect(() => {
    if (isBoard) return;
    prefetchRecordings();
  }, [isBoard]);

  useEffect(() => {
    if (document.getElementById("site-fonts")) return;
    const link = document.createElement("link");
    link.id = "site-fonts";
    link.rel = "stylesheet";
    link.href = fontStylesheet;
    link.media = "print";
    link.onload = () => { link.media = "all"; };
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const show = () => document.body.classList.add("watermark");
    if (!window.requestIdleCallback) {
      const id = window.setTimeout(show, 300);
      return () => window.clearTimeout(id);
    }
    const id = window.requestIdleCallback(show, { timeout: 1200 });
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
