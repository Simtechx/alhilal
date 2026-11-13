import { useEffect, useState } from "react";
import { links } from "@/lib/masjid-data";

type StreamSource = { src: string; type: string };

type IceSource = {
  listenurl?: string;
  stream_start?: string | null;
  server_type?: string;
};

const directStreams: StreamSource[] = links.liveMasjidStreams.map((stream) => ({ ...stream }));

/** Same mount matching as the LiveMasjid page: basename, extension stripped. */
function mountName(listenurl: string): string {
  const base = listenurl.split("/").pop() ?? "";
  const dot = base.lastIndexOf(".");
  return (dot === -1 ? base : base.slice(0, dot)).toLowerCase();
}

function relayHost(streamStart: string): string {
  const started = new Date(streamStart.replace(":", " "));
  const seconds = (Date.now() - started.getTime()) / 1000;
  if (!Number.isNaN(seconds) && seconds < 60) return "livemasjid.com";
  return "relay.livemasjid.com";
}

function mediaType(serverType: string): string {
  const type = serverType.toLowerCase();
  if (type.includes("mpeg")) return "audio/mpeg";
  if (type.includes("ogg")) return "audio/ogg";
  return "";
}

function sourcesForMount(data: unknown): StreamSource[] {
  const source = (data as { icestats?: { source?: IceSource | IceSource[] } })?.icestats?.source;
  const list = !source ? [] : Array.isArray(source) ? source : [source];
  const mount = links.liveMasjidMount.toLowerCase();
  const found: StreamSource[] = [];

  for (const entry of list) {
    if (!entry.listenurl || !entry.stream_start || !entry.server_type) continue;
    const name = entry.listenurl.split("/").pop();
    if (!name || mountName(entry.listenurl) !== mount) continue;
    const type = mediaType(entry.server_type);
    if (!type) continue;
    found.push({ src: `https://${relayHost(entry.stream_start)}:8443/${name}`, type });
  }

  return found;
}

export function LiveMasjidPlayer() {
  const [sources, setSources] = useState<StreamSource[]>(directStreams);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const response = await fetch(links.liveMasjidStatus);
        if (!response.ok) return;
        const next = sourcesForMount(await response.json());
        if (cancelled || next.length === 0) return;
        setSources((current) => {
          const same = current.length === next.length && current.every((item, index) => item.src === next[index]?.src && item.type === next[index]?.type);
          return same ? current : next;
        });
      } catch {
        // Keep the direct stream URLs. The Open LiveMasjid link under the player is the fallback.
      }
    }

    void refresh();
    const id = window.setInterval(() => void refresh(), 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return (
    <div className="rounded-2xl bg-white px-3 py-3">
      <audio key={sources.map((source) => source.src).join("|")} controls preload="none" className="block w-full">
        {sources.map((source) => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
      </audio>
    </div>
  );
}
