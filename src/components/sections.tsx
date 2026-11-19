import { Link } from "@tanstack/react-router";
import { ArrowUpRight, FileText, Headphones, Image, MapPin, Megaphone } from "lucide-react";
import { jumuah, links, nextFriday, notices } from "@/lib/masjid-data";
import { useEffect, useState } from "react";

export { RecordingList } from "./recording-list";

/* 1. Jumuah */
export function JumuahCard() {
  const [date, setDate] = useState<string>("");
  useEffect(() => setDate(nextFriday().toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" })), []);
  const confirmed = jumuah.times.filter((t) => t.time);
  return (
    <div className="relative overflow-hidden rounded-[2rem] border-[0.5mm] border-champagne bg-ink p-8 text-ink-foreground md:p-10">
      <img src="/nu/06_nuHilal.webp" alt="" aria-hidden loading="lazy" decoding="async" className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[72%_28%] opacity-30" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/82 to-ink/55" aria-hidden />
      <div className="relative text-center md:text-left">
        <p className="eyebrow !text-champagne">This Friday</p>
        <h2 className="mt-3 text-5xl sm:text-6xl lg:text-7xl"><span className="italic text-champagne">Jumuah</span></h2>
        <p className="mt-2 min-h-6 text-ink-foreground/70">{date || "\u00a0"}</p>
        <div className="mt-8 border-t border-ink-foreground/15 pt-6">
          <p className="eyebrow !text-champagne">Speaker</p>
          <p className="mt-2 font-serif text-2xl">{jumuah.speaker ?? "Speaker to be confirmed."}</p>
        </div>
        {confirmed.length > 0 ? (
          <dl className="mt-6 grid grid-cols-2 gap-4">
            {confirmed.map((t) => (
              <div key={t.label} className="text-center md:text-left">
                <dt className="eyebrow">{t.label}</dt>
                <dd className="tnum mt-1 font-serif text-2xl">{t.time}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-6 text-sm text-ink-foreground/70">Friday times will be published once confirmed.</p>
        )}
        {jumuah.note && <p className="mt-6 text-sm text-ink-foreground/70">{jumuah.note}</p>}
        <p className="mt-4 text-sm text-ink-foreground/70">
          Friday Esha only: 30 mins after normal Esha time. On the board it shows as <span className="text-champagne">Esha Friday</span>.
        </p>
      </div>
    </div>
  );
}

/* 2. Notices */
export function NoticeList() {
  const today = new Date().toISOString().slice(0, 10);
  const current = notices.filter((n) => !n.expires || n.expires >= today);
  if (current.length === 0) return <p className="rounded-2xl bg-surface-2 px-6 py-5 text-muted-foreground">No current notices or programmes.</p>;
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {current.slice(0, 3).map((n, i) => (
        <article key={n.id} className={`rounded-3xl border-[0.5mm] border-champagne p-7 ${i === 0 ? "bg-primary text-primary-foreground shadow-soft" : i === 1 ? "bg-[oklch(0.945_0.006_100)] shadow-soft" : "bg-surface-3"}`}>
          <p className={`eyebrow ${i === 0 ? "!text-champagne" : ""}`}>{n.type} · {n.published}</p>
          <h3 className="mt-4 text-balance text-xl sm:text-2xl">{n.title}</h3>
          <p className="mt-3 text-sm opacity-80">{n.description}</p>
        </article>
      ))}
    </div>
  );
}

/* 3. Quick access */
export function QuickAccess() {
  const items = [
    { label: "Notice Board", icon: Megaphone, to: "/board" as const },
    { label: "Nikah Application", icon: FileText, href: links.nikahForm },
    { label: "I'tikaaf Application", icon: FileText, href: links.itikaafForm },
    { label: "Gallery", icon: Image, to: "/about" as const, hash: "gallery" },
    { label: "Contact & Directions", icon: MapPin, to: "/contact" as const },
    { label: "Audio Library", icon: Headphones, to: "/audio" as const },
  ];
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-3 xl:grid-cols-6">
      {items.map(({ label, icon: Icon, to, href, hash }, index) => {
        const desktopDark = index % 2 === 0;
        // Phone 2-col: Gallery green, I'tikaaf cream. Wider grids keep the checkerboard.
        const mobileDark = label === "Gallery" ? true : label === "I'tikaaf Application" ? false : desktopDark;
        const tone =
          mobileDark === desktopDark
            ? desktopDark
              ? "bg-primary text-primary-foreground hover:bg-accent"
              : "bg-[oklch(0.915_0.017_85)] text-foreground hover:bg-[oklch(0.90_0.02_85)]"
            : mobileDark
              ? "bg-primary text-primary-foreground hover:bg-accent md:bg-[oklch(0.915_0.017_85)] md:text-foreground md:hover:bg-[oklch(0.90_0.02_85)]"
              : "bg-[oklch(0.915_0.017_85)] text-foreground hover:bg-[oklch(0.90_0.02_85)] md:bg-primary md:text-primary-foreground md:hover:bg-accent";
        const iconTone =
          mobileDark === desktopDark
            ? desktopDark
              ? "text-champagne"
              : "text-teal"
            : mobileDark
              ? "text-champagne md:text-teal"
              : "text-teal md:text-champagne";
        const className = `group flex min-w-0 flex-col justify-between gap-8 p-5 transition sm:p-6 ${tone}`;
        const body = (
          <>
            <Icon size={20} className={iconTone} />
            <p className="flex items-end justify-between gap-2 text-sm font-medium leading-snug sm:text-base">{label} <ArrowUpRight size={15} className="shrink-0 opacity-0 transition group-hover:opacity-100" /></p>
          </>
        );
        if (href) return <a key={label} href={href} target="_blank" rel="noreferrer" className={className}>{body}</a>;
        if (hash && to) return <Link key={label} to={to} hash={hash} className={className}>{body}</Link>;
        return <Link key={label} to={to!} className={className}>{body}</Link>;
      })}
    </div>
  );
}
