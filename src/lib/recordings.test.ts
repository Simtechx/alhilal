import { describe, expect, it } from "vitest";
import { categoryPages, playlistUrls, recordingFromTrack, tracksFromPlaylist, yearPages } from "./recordings";

const index = `<a href="about-us.html">About</a><a href="2024.html"></a><a href="2026.html"></a><a href="2025.html"></a>`;
const year = `
<a href="2025jumuah.html" class="doctor-two__btn2">
  <span class="doctor-two__btn-title">Jumuah </span>
</a>
<a href="2024.html">older</a>
`;
const category = `<iframe src="https://soundupload.co.za/alhilal/jumuah-2025/" width="100%"></iframe>`;
const playlist = `<script type="application/json" class="wp-playlist-script">{"tracks":[{"src":"https://soundupload.co.za/alhilal/a.mp3","title":"26 December 2025 - Jummuah - Mufti Yusuf Desai","meta":{"artist":"Musjid Al Hilal","length_formatted":"37:04"}}]}</script>`;

describe("recording catalogue", () => {
  it("reads year pages newest first", () => expect(yearPages(index)).toEqual(["2026.html", "2025.html", "2024.html"]));
  it("reads category buttons for that year", () => expect(categoryPages(year, "2025")).toEqual([{ href: "2025jumuah.html", title: "Jumuah" }]));
  it("reads the soundupload playlist frame", () => expect(playlistUrls(category)).toEqual(["https://soundupload.co.za/alhilal/jumuah-2025/"]));
  it("normalizes playlist urls without a trailing slash", () => {
    expect(playlistUrls(`<iframe src="https://soundupload.co.za/alhilal/ramadaan-2026"></iframe>`)).toEqual([
      "https://soundupload.co.za/alhilal/ramadaan-2026/",
    ]);
  });
  it("turns a playlist track into a playable recording", () => {
    const track = tracksFromPlaylist(playlist)[0];
    expect(track).toBeDefined();
    expect(recordingFromTrack(track!, "2025", "Jumuah")).toMatchObject({
      title: "26 December 2025 - Jummuah - Mufti Yusuf Desai",
      speaker: "Mufti Yusuf Desai",
      date: "26 December 2025",
      duration: "37:04",
      url: "https://soundupload.co.za/alhilal/a.mp3",
      category: "Jumuah",
      year: "2025",
    });
  });
});
