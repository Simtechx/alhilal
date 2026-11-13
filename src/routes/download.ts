import { createFileRoute } from "@tanstack/react-router";
import { lectureFileUrl } from "@/lib/masjid-data";

export const Route = createFileRoute("/download")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ request }) => {
        const file = lectureFileUrl(new URL(request.url).searchParams.get("file") ?? "");
        if (!file) return new Response("Not found", { status: 404 });
        const upstream = await fetch(file, { redirect: "error" });
        if (!upstream.ok || !upstream.body) return new Response("Not found", { status: 404 });
        const name = decodeURIComponent(new URL(file).pathname.split("/").pop() ?? "recording.mp3").replace(/["\\]/g, "");
        const headers = new Headers();
        headers.set("Content-Type", upstream.headers.get("content-type") ?? "audio/mpeg");
        const length = upstream.headers.get("content-length");
        if (length) headers.set("Content-Length", length);
        headers.set("Content-Disposition", `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(name)}`);
        headers.set("Cache-Control", "private, max-age=3600");
        return new Response(upstream.body, { status: 200, headers });
      },
    },
  },
});
