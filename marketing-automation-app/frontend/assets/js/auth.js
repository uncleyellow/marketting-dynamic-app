// ============================================================
// auth.js - Route guard + role helpers
// ============================================================
function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); }
  catch { return null; }
}

function requireAuth() {
  const token = window.authUtils.getAccessToken();
  const user = getCurrentUser();
  if (!token || !user) {
    window.location.href = 'index.html';
    return null;
  }
  return user;
}

function requireRole(...allowed) {
  const user = requireAuth();
  if (!user) return null;
  if (!allowed.includes(user.role)) {
    document.body.innerHTML = `
      <div class="min-h-screen flex items-center justify-center" style="background:var(--bg);color:var(--text)">
        <div class="text-center">
          <h1 class="text-2xl font-display font-bold mb-2">403 - Không có quyền truy cập</h1>
          <p class="text-muted mb-4">Vai trò "${user.role}" không được phép xem trang này.</p>
          <a href="dashboard.html" class="btn-primary px-4 py-2 inline-block">Về Dashboard</a>
        </div>
      </div>`;
    return null;
  }
  return user;
}

async function logoutUser() {
  try { await api.post('/auth/logout'); } catch (e) { /* ignore */ }
  window.authUtils.clearSession();
  window.location.href = 'index.html';
}

window.getCurrentUser = getCurrentUser;
window.requireAuth = requireAuth;
window.requireRole = requireRole;
window.logoutUser = logoutUser;
