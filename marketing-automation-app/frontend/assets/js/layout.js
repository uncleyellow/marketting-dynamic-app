// ============================================================
// layout.js - Renders sidebar + topbar shell on every page
// ============================================================
const MENU = [
  { key: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', href: 'dashboard.html', roles: ['Admin', 'Manager', 'Editor'] },
  { key: 'posts', label: 'Đăng tin', icon: 'send', href: 'posts.html', roles: ['Admin', 'Manager', 'Editor'] },
  { key: 'campaigns', label: 'Campaigns', icon: 'megaphone', href: 'campaigns.html', roles: ['Admin', 'Manager', 'Editor'] },
  { key: 'seo', label: 'SEO Manager', icon: 'search', href: 'seo.html', roles: ['Admin', 'Manager', 'Editor'] },
  { key: 'social', label: 'Social Accounts', icon: 'share-2', href: 'social-accounts.html', roles: ['Admin', 'Manager'] },
  { key: 'analytics', label: 'Analytics', icon: 'bar-chart-3', href: 'analytics.html', roles: ['Admin', 'Manager', 'Editor'] },
  { key: 'notifications', label: 'Notifications', icon: 'bell', href: 'notifications.html', roles: ['Admin', 'Manager', 'Editor'] },
  { key: 'configuration', label: 'Configuration', icon: 'settings', href: 'configuration.html', roles: ['Admin'] },
  { key: 'users', label: 'User Management', icon: 'users', href: 'users.html', roles: ['Admin'] },
  { key: 'activity', label: 'Activity Logs', icon: 'history', href: 'activity-logs.html', roles: ['Admin', 'Manager'] },
];

function renderLayout(activeKey) {
  const user = window.getCurrentUser ? window.getCurrentUser() : null;
  const role = user?.role || 'Editor';
  const items = MENU.filter((m) => m.roles.includes(role));

  const navHtml = items.map((m) => `
    <a href="${m.href}" class="nav-item ${m.key === activeKey ? 'active' : ''}">
      <i data-lucide="${m.icon}" class="w-4 h-4"></i>
      <span>${m.label}</span>
    </a>`).join('');

  const shell = document.createElement('div');
  shell.innerHTML = `
    <div class="flex min-h-screen" style="background:var(--bg)">
      <aside id="sidebar" class="sidebar w-64 shrink-0 p-4 flex flex-col gap-1">
        <div class="flex items-center gap-2 px-2 py-3 mb-2">
          <div class="w-9 h-9 rounded-xl flex items-center justify-center" style="background:var(--accent)">
            <i data-lucide="zap" class="w-5 h-5 text-white"></i>
          </div>
          <div>
            <div class="font-display font-bold text-white leading-tight">MarketPilot</div>
            <div class="text-[11px] opacity-60">Marketing Automation</div>
          </div>
        </div>
        <nav class="flex flex-col gap-1 flex-1">${navHtml}</nav>
        <div class="border-t border-white/10 pt-3 mt-2">
          <div class="flex items-center gap-2 px-2 py-2 rounded-xl" style="background:rgba(255,255,255,.04)">
            <img src="${user?.avatarUrl || 'https://api.dicebear.com/7.x/initials/svg?seed=' + (user?.name || 'U')}" class="w-8 h-8 rounded-full" />
            <div class="flex-1 min-w-0">
              <div class="text-sm text-white truncate">${user?.name || 'Người dùng'}</div>
              <div class="text-[11px] opacity-60">${role}</div>
            </div>
            <button onclick="logoutUser()" title="Đăng xuất" class="opacity-70 hover:opacity-100">
              <i data-lucide="log-out" class="w-4 h-4 text-white"></i>
            </button>
          </div>
        </div>
      </aside>

      <div class="flex-1 flex flex-col min-w-0">
        <header class="card !rounded-none border-x-0 border-t-0 flex items-center justify-between px-4 md:px-6 py-3 sticky top-0 z-30">
          <div class="flex items-center gap-3">
            <button id="mobileMenuBtn" class="md:hidden btn-ghost p-2"><i data-lucide="menu" class="w-5 h-5"></i></button>
            <h1 id="pageTitle" class="font-display font-semibold text-lg"></h1>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="toggleTheme(); refreshIcons();" class="btn-ghost p-2">
              <i data-lucide="moon" class="w-4 h-4"></i>
            </button>
            <a href="notifications.html" class="btn-ghost p-2 relative">
              <i data-lucide="bell" class="w-4 h-4"></i>
            </a>
          </div>
        </header>
        <main id="mainContent" class="flex-1 p-4 md:p-6 overflow-x-hidden"></main>
      </div>
    </div>
  `;
  document.body.prepend(shell);

  document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  refreshIcons();
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function setPageTitle(title) {
  const el = document.getElementById('pageTitle');
  if (el) el.textContent = title;
  document.title = `${title} · MarketPilot`;
}

window.renderLayout = renderLayout;
window.setPageTitle = setPageTitle;
window.refreshIcons = refreshIcons;
