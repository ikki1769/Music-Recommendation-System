import { apiFetch, getUser, getToken } from "./api.js";

const who = document.getElementById("who");
const adminMsg = document.getElementById("adminMsg");
const u = getUser();

function ok(text) {
  adminMsg.textContent = "✅ " + text;
}
function bad(text) {
  adminMsg.textContent = "❌ " + text;
}

if (!u || !getToken()) {
  who.textContent = "Not logged in. Go to /login";
} else {
  who.textContent = `Logged in: ${u.username} (role: ${u.role})`;
}

async function loadAll() {
  const artists = await apiFetch("/api/artists");
  document.getElementById("artists").innerHTML = artists.slice(0, 10).map(a =>
    `<div class="card"><b>${a.name}</b> <span class="badge">artistId:${a.artistId}</span> ${a.country || ""}</div>`
  ).join("");

  const albums = await apiFetch("/api/albums");
  document.getElementById("albums").innerHTML = albums.slice(0, 10).map(a =>
    `<div class="card"><b>${a.title}</b> <span class="badge">albumId:${a.albumId}</span> artistId:${a.artistId}</div>`
  ).join("");

  const tracks = await apiFetch("/api/tracks");
  document.getElementById("tracks").innerHTML = tracks.slice(0, 10).map(t =>
    `<div class="card"><b>${t.title}</b> <span class="badge">trackId:${t.trackId}</span> albumId:${t.albumId ?? "null"}</div>`
  ).join("");
}

document.getElementById("btnArtist").onclick = async () => {
  try {
    const r = await apiFetch("/api/artists", {
      method: "POST",
      auth: true,
      body: {
        name: document.getElementById("artistName").value.trim(),
        country: document.getElementById("artistCountry").value.trim()
      }
    });
    ok(r.message || `Artist created (artistId=${r.artistId})`);
    await loadAll();
  } catch (e) {
    bad(e.message);
  }
};

document.getElementById("btnAlbum").onclick = async () => {
  try {
    const r = await apiFetch("/api/albums", {
      method: "POST",
      auth: true,
      body: {
        title: document.getElementById("albumTitle").value.trim(),
        releaseYear: document.getElementById("albumYear").value.trim(),
        artistId: document.getElementById("albumArtistId").value.trim()
      }
    });
    ok(r.message || `Album created (albumId=${r.albumId})`);
    await loadAll();
  } catch (e) {
    bad(e.message);
  }
};

document.getElementById("btnTrack").onclick = async () => {
  try {
    const r = await apiFetch("/api/tracks", {
      method: "POST",
      auth: true,
      body: {
        title: document.getElementById("trackTitle").value.trim(),
        duration: document.getElementById("trackDuration").value.trim(),
        genres: document.getElementById("trackGenres").value.trim(),
        albumId: document.getElementById("trackAlbumId").value.trim()
      }
    });
    ok(r.message || `Track created (trackId=${r.trackId})`);
    await loadAll();
  } catch (e) {
    bad(e.message);
  }
};

loadAll().catch(e => bad(e.message));
