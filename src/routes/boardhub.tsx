import { createFileRoute } from "@tanstack/react-router";
import { BoardHubApp } from "@/components/boardhub/BoardHubApp";

export const Route = createFileRoute("/boardhub")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "TV Board Hub (private preview) — Masjid Al Hilal" },
      { name: "description", content: "Private four-layout Jamaat TV board comparison preview for Masjid Al Hilal." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: BoardHubApp,
});
