import { Link } from "@tanstack/react-router";
import { ArrowUpRight, FileText, Image, MapPin, Megaphone } from "lucide-react";
import { Headphones, Pause, Play } from "lucide-react";
import { jumuah, links, nextFriday, notices, recordingLinks, recordings } from "@/lib/masjid-data";
import { useAudio } from "./audio-player";
import { useEffect, useState } from "react";

export function JumuahCard() {
  const [date, setDate] = useState<string>("");
  useEffect(() => setDate(nextFriday().toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" })), []);
  const confirmed = jumuah.times.filter((t) => t.time);
  return (
    <div className="rounded-[2rem] bg-secondary p-8 md:p-10">
      <p className="eyebrow">This Friday</p>
      <h2 className="mt-3 text-5xl sm:text-6xl lg:text-7xl"><span className="accent-italic">Jumuah</span></h2>
      <p className="mt-2 text-muted-foreground">{date}</p>
      <div className="mt-8 border-t border-border pt-6">
        <p className="eyebrow">Speaker</p>
        <p className="mt-2 font-serif text-2xl">{jumuah.speaker ?? "Speaker to be confirmed."}</p>
      </div>
      {confirmed.length > 0 ? (
        <dl className="mt-6 grid grid-cols-2 gap-4">
          {confirmed.map((t) => <div key={t.label}><dt className="eyebrow">{t.label}</dt><dd className="tnum mt-1 font-serif text-2xl">{t.time}</dd></div>)}
        </dl>
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">Friday times will be published once confirmed.</p>
      )}
      {jumuah.note && <p className="mt-6 text-sm text-muted-foreground">{jumuah.note}</p>}
    </div>
  );
}

export function RecordingList({ limit }: { limit?: number }) {
  const { current, playing, play } = useAudio();
  const list = limit ? recordings.slice(0, limit) : recordings;
  if (list.length === 0) {
    return (
      <div className="flex flex-col items-start gap-5 rounded-2xl border border-dashed border-border p-8">
        <Headphones className="text-teal" />
        <p className="text-muted-foreground">Bayaans and programmes are kept in the masjid recording library.</p>
        <div className="flex flex-wrap gap-2">
          {recordingLinks.map((item) => (
            <a key={item.label} href={item.url} target="_blank" rel="noreferrer" className="rounded-full border border-primary/25 px-4 py-2 text-sm font-semibold text-primary hover:bg-secondary">{item.label}</a>
          ))}
        </div>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-border">
      {list.map((r) => {
        const on = current?.id === r.id && playing;
        return (
          <li key={r.id} className="flex items-center gap-4 py-4">
            <button onClick={() => play(r)} aria-label={on ? "Pause" : "Play"} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-primary/25 text-primary hover:bg-primary hover:text-primary-foreground">
              {on ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
            </button>
            <div className="min-w-0 flex-1"><p className="truncate font-medium">{r.title}</p><p className="text-sm text-muted-foreground">{r.speaker} · {r.date}</p></div>
            {r.duration && <span className="tnum text-sm text-muted-foreground">{r.duration}</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function NoticeList() {
  const today = new Date().toISOString().slice(0, 10);
  const current = notices.filter((n) => !n.expires || n.expires >= today);
  if (current.length === 0) return <p className="rounded-2xl border border-border bg-card px-6 py-5 text-muted-foreground">No current notices or programmes.</p>;
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {current.slice(0, 3).map((n, i) => (
        <article key={n.id} className={`rounded-3xl p-7 ${i === 0 ? "bg-primary text-primary-foreground" : "border border-border bg-card"}`}>
          <p className={`eyebrow ${i === 0 ? "!text-champagne" : ""}`}>{n.type} · {n.published}</p>
          <h3 className="mt-4 text-balance text-xl sm:text-2xl">{n.title}</h3>
          <p className="mt-3 text-sm opacity-80">{n.description}</p>
        </article>
      ))}
    </div>
  );
}

export function QuickAccess() {
  const items = [
    { label: "Notice Board", icon: Megaphone, to: "/board" as const },
    { label: "Nikah Application", icon: FileText, href: links.nikahForm },
    { label: "I'tikaaf Application", icon: FileText, href: links.itikaafForm },
    { label: "Gallery", icon: Image, to: "/about" as const, hash: "gallery" },
    { label: "Contact & Directions", icon: MapPin, to: "/contact" as const },
  ];
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-3 xl:grid-cols-6">
      {items.map(({ label, icon: Icon, to, href, hash }) => {
        const className = "group flex min-w-0 flex-col justify-between gap-8 bg-card p-5 transition hover:bg-secondary sm:p-6";
        const body = (
          <>
            <Icon size={20} className="text-teal" />
            <p className="flex items-end justify-between gap-2 text-sm font-medium leading-snug sm:text-base">{label} <ArrowUpRight size={15} className="shrink-0 opacity-0 transition group-hover:opacity-100" /></p>
          </>
        );
        if (href) return <a key={label} href={href} target="_blank" rel="noreferrer" className={className}>{body}</a>;
        if (hash && to) return <Link key={label} to={to} hash={hash} className={className}>{body}</Link>;
        return <Link key={label} to={to!} className={className}>{body}</Link>;
      })}
      <a href={links.archive} target="_blank" rel="noreferrer" className="group flex min-w-0 flex-col justify-between gap-8 bg-card p-5 transition hover:bg-secondary sm:p-6">
        <Headphones size={20} className="text-teal" />
        <p className="flex items-end justify-between gap-2 text-sm font-medium leading-snug sm:text-base">Audio Archive <ArrowUpRight size={15} className="shrink-0" /></p>
      </a>
    </div>
  );
}
