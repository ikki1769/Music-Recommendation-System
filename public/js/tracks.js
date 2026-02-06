import { apiFetch, getToken } from "./api.js";

const list = document.getElementById("list");
const msg = document.getElementById("msg");

document.getElementById("btnLoad").onclick = load;

async function load() {
  list.textContent = "Loading...";
  const q = document.getElementById("q").value.trim();
  const genre = document.getElementById("genre").value.trim();

  const url = `/api/tracks?q=${encodeURIComponent(q)}&genre=${encodeURIComponent(genre)}`;
  const data = await apiFetch(url);

  list.innerHTML = data.map(t => `
    <div class="card">
      <b>${t.title}</b> <span class="badge">trackId: ${t.trackId}</span><br/>
      duration: ${t.duration} <br/>
      genres: ${(t.genres || []).join(", ")}<br/>
      albumId: ${t.albumId ?? "null"}<br/>
      <button data-id="${t.trackId}" class="select">Select</button>
      <button data-id="${t.trackId}" class="showReviews">Show reviews</button>
      <div id="rev_${t.trackId}"></div>
    </div>
  `).join("");

  document.querySelectorAll(".select").forEach(btn => {
    btn.onclick = () => {
      localStorage.setItem("selectedTrackId", btn.dataset.id);
      alert("Selected trackId saved: " + btn.dataset.id);
    };
  });

  document.querySelectorAll(".showReviews").forEach(btn => {
    btn.onclick = async () => {
      const trackId = btn.dataset.id;
      const box = document.getElementById(`rev_${trackId}`);
      box.textContent = "Loading reviews...";
      const reviews = await apiFetch(`/api/reviews/by-track/${trackId}`);
      box.innerHTML = reviews.length
        ? reviews.map(r => `<div class="card"><b>rating:</b> ${r.rating} — ${r.comment || ""}</div>`).join("")
        : `<div class="small">No reviews</div>`;
    };
  });
}

document.getElementById("btnReview").onclick = async () => {
  try {
    if (!getToken()) return (msg.textContent = "Login first to add review.");

    const trackId = document.getElementById("reviewTrackId").value.trim();
    const rating = document.getElementById("rating").value.trim();
    const comment = document.getElementById("comment").value.trim();

    const r = await apiFetch("/api/reviews", {
      method: "POST",
      auth: true,
      body: { trackId, rating, comment }
    });

    msg.textContent = "Review created: reviewId=" + r.reviewId;
  } catch (e) {
    msg.textContent = e.message;
  }
};

load();
