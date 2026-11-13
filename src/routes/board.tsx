import { pageSEO } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { MasjidBoard } from "@/components/masjid-board";

export const Route = createFileRoute("/board")({
  staticData: { sitemap: true },
  head: () => pageSEO("/board", "Salaah Times & Notice Board \u2014 Masjid Al Hilal", "View the Masjid Al Hilal notice board with Salaah and Jamaat times, Jumuah details and community notices in Overport, Durban."),
  component: MasjidBoard,
});
