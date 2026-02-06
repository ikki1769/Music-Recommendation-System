import { apiFetch } from "./api.js";

const genresDiv = document.getElementById("genres");
const tracksDiv = document.getElementById("topTracks");

document.getElementById("btnGenres").onclick = async () => {
  genresDiv.textContent = "Loading...";
  const data = await apiFetch("/api/stats/top-genres");
  genresDiv.innerHTML = data.map(g =>
    `<div class="card">
      <b>${g._id}</b> — tracks: ${g.tracks}, avgRating: ${(g.avgRating ?? 0).toFixed(2)}
    </div>`
  ).join("");
};

document.getElementById("btnTracks").onclick = async () => {
  tracksDiv.textContent = "Loading...";
  const data = await apiFetch("/api/stats/top-tracks");
  tracksDiv.innerHTML = data.map(t =>
    `<div class="card">
      <b>${t.title}</b> <span class="badge">trackId: ${t.trackId}</span><br/>
      avgRating: ${(t.avgRating ?? 0).toFixed(2)}, reviews: ${t.reviewsCount}
    </div>`
  ).join("");
};
