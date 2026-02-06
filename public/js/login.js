import { apiFetch, setToken, clearToken, setUser, getUser, getToken } from "./api.js";

const $ = (id) => document.getElementById(id);

function renderSession() {
  const u = getUser();
  const t = getToken();
  $("sessionInfo").textContent = u && t ? `Logged in: ${u.username} (role: ${u.role}, userId: ${u.userId})` : "Not logged in";
}
renderSession();

$("btnRegister").onclick = async () => {
  try {
    const r = await apiFetch("/api/auth/register", {
      method: "POST",
      body: { username: $("r_username").value, email: $("r_email").value, password: $("r_pass").value }
    });
    $("regMsg").textContent = `Registered. role=${r.role}. Now login.`;
  } catch (e) {
    $("regMsg").textContent = e.message;
  }
};

$("btnLogin").onclick = async () => {
  try {
    const r = await apiFetch("/api/auth/login", {
      method: "POST",
      body: { email: $("l_email").value, password: $("l_pass").value }
    });
    setToken(r.token);
    setUser(r.user);
    $("logMsg").textContent = `Logged in as ${r.user.username} (${r.user.role})`;
    renderSession();
  } catch (e) {
    $("logMsg").textContent = e.message;
  }
};

$("btnLogout").onclick = () => {
  clearToken();
  localStorage.removeItem("user");
  renderSession();
};
