// Shared helpers for the citizen portal.
const NS = {
  getToken() { try { return localStorage.getItem("ns_token"); } catch { return NS._mem; } },
  setToken(t) { NS._mem = t; try { localStorage.setItem("ns_token", t); } catch {} },
  clearToken() { NS._mem = null; try { localStorage.removeItem("ns_token"); } catch {} },
  async api(path, opts = {}) {
    const headers = opts.headers || {};
    const t = NS.getToken();
    if (t) headers["Authorization"] = "Bearer " + t;
    const res = await fetch(path, { ...opts, headers });
    let data = null;
    try { data = await res.json(); } catch {}
    if (!res.ok) {
      if (res.status === 401) { NS.clearToken(); }
      const msg = (data && (typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail))) || res.statusText;
      throw Object.assign(new Error(msg), { status: res.status });
    }
    return data;
  },
  show(el, msg, kind = "err") { el.className = "alert " + kind; el.textContent = msg; el.classList.remove("hidden"); },
  hide(el) { el.classList.add("hidden"); },
  esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
  // Labels for categories, statuses, departments and routing are in i18n.js (English, Hindi, Telugu).
  async requireLogin() {
    if (!NS.getToken()) { location.href = "/verify"; return null; }
    try { return await NS.api("/api/me"); } catch { location.href = "/verify"; return null; }
  },
  logout() { NS.clearToken(); location.href = "/"; },
};
