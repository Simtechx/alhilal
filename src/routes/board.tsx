import { createFileRoute } from "@tanstack/react-router";
import { MasjidBoard } from "@/components/masjid-board";

export const Route = createFileRoute("/board")({
  head: () => ({
    meta: [
      { title: "Notice Board — Masjid Al Hilal" },
      { name: "description", content: "Salaah times, Jumuah and notices for Masjid Al Hilal, Overport." },
      { property: "og:title", content: "Notice Board — Masjid Al Hilal" },
      { property: "og:description", content: "Salaah times, Jumuah and notices for Masjid Al Hilal, Overport." },
    ],
  }),
  component: MasjidBoard,
});
