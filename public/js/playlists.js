import { apiFetch, getToken } from "./api.js";

const list = document.getElementById("list");
const msg = document.getElementById("msg");
const selected = document.getElementById("selected");
selected.textContent = localStorage.getItem("selectedTrackId") || "(none)";

function ensureLogin() {
  if (!getToken()) {
    list.innerHTML = `<div class="card"><b>Login first.</b> Go to /login</div>`;
    return false;
  }
  return true;
}

async function load() {
  if (!ensureLogin()) return;
  list.textContent = "Loading...";
  const data = await apiFetch("/api/playlists", { auth: true });

  list.innerHTML = data.map(p => `
    <div class="card">
      <b>${p.name}</b> <span class="badge">playlistId: ${p.playlistId}</span><br/>
      tracks: ${(p.trackIds || []).length}<br/>
      <button class="del" data-id="${p.playlistId}">Delete</button>
      <div class="small">trackIds: ${(p.trackIds || []).join(", ")}</div>
    </div>
  `).join("");

  document.querySelectorAll(".del").forEach(b => {
    b.onclick = async () => {
      await apiFetch(`/api/playlists/${b.dataset.id}`, { method: "DELETE", auth: true });
      load();
    };
  });
}

document.getElementById("btnCreate").onclick = async () => {
  try {
    if (!ensureLogin()) return;
    const name = document.getElementById("name").value.trim();
    const r = await apiFetch("/api/playlists", { method: "POST", auth: true, body: { name } });
    msg.textContent = "Created playlistId=" + r.playlistId;
    load();
  } catch (e) {
    msg.textContent = e.message;
  }
};

document.getElementById("btnAdd").onclick = async () => {
  try {
    if (!ensureLogin()) return;
    const playlistId = document.getElementById("playlistId").value.trim();
    const manual = document.getElementById("trackId").value.trim();
    const trackId = manual || localStorage.getItem("selectedTrackId");
    if (!playlistId || !trackId) return alert("Need playlistId and trackId");

    await apiFetch(`/api/playlists/${playlistId}/add-track`, { method: "PUT", auth: true, body: { trackId } });
    load();
  } catch (e) {
    alert(e.message);
  }
};

document.getElementById("btnRemove").onclick = async () => {
  try {
    if (!ensureLogin()) return;
    const playlistId = document.getElementById("playlistId").value.trim();
    const manual = document.getElementById("trackId").value.trim();
    const trackId = manual || localStorage.getItem("selectedTrackId");
    if (!playlistId || !trackId) return alert("Need playlistId and trackId");

    await apiFetch(`/api/playlists/${playlistId}/remove-track`, { method: "PUT", auth: true, body: { trackId } });
    load();
  } catch (e) {
    alert(e.message);
  }
};

load();
