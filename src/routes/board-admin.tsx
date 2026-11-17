import { createFileRoute } from "@tanstack/react-router";
import { BoardAdmin } from "@/components/board-admin";

export const Route = createFileRoute("/board-admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Board times admin (private) — Masjid Al Hilal" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: BoardAdmin,
});
