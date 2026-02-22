/* =========================
   LOGIN UI (dynamic fields)
========================= */
function renderLoginFields() {
  const roleEl = document.getElementById("role");
  const box = document.getElementById("loginFields");
  if (!roleEl || !box) return;

  const role = roleEl.value;
  const db = loadDB();

  const passwordField = (placeholder) => `
  <div class="password-wrap">
    <input type="password" id="password" placeholder="${placeholder}">
    <button type="button" class="toggle-pass" onclick="togglePassword('password', this)" aria-label="Show/Hide password">
      ${eyeOpenIcon()}
    </button>
  </div>
`;

  if (role === "admin") {
    box.innerHTML = passwordField("Admin password");
    return;
  }

  if (role === "teacher") {
    box.innerHTML = `
      <input type="text" id="teacherUser" placeholder="Teacher username">
      ${passwordField("Teacher password")}
    `;
    return;
  }

  const options = db.sections
    .map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`)
    .join("");

  box.innerHTML = `
    <select id="sectionId">
      ${options || `<option value="">No sections yet (ask Admin)</option>`}
    </select>
    ${passwordField("Section password")}
  `;
}
/* =========================
   PASSWORD TOGGLE (SVG version)
========================= */

function togglePassword(id, btn) {
  const input = document.getElementById(id);
  if (!input) return;

  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";

  btn.innerHTML = isHidden ? eyeClosedIcon() : eyeOpenIcon();
}

/* SVG Icons */
function eyeOpenIcon() {
  return `
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>`;
}

function eyeClosedIcon() {
  return `
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M17.94 17.94A10.94 10.94 0 0112 20C5 20 1 12 1 12a21.77 21.77 0 015.06-6.94"/>
    <path d="M1 1l22 22"/>
  </svg>`;
}

/* =========================
   LOGIN LOGIC
========================= */
function login() {
  const role = document.getElementById("role")?.value;
  const pass = document.getElementById("password")?.value || "";
  const errorBox = document.getElementById("loginError");
  if (errorBox) errorBox.textContent = "";

  const db = loadDB();
  sessionStorage.clear();

  if (role === "admin") {
    if (pass !== "Admin") {
      if (errorBox) errorBox.textContent = "Wrong admin password.";
      if (typeof showToast === "function") showToast("Wrong admin password.", "error");
      return;
    }
    sessionStorage.setItem("role", "admin");
    sessionStorage.removeItem("welcome_once");
    window.location.replace("admin-sections.html");
    return;
  }

  if (role === "teacher") {
    const user = document.getElementById("teacherUser")?.value.trim();
    if (!user || !pass) {
      if (errorBox) errorBox.textContent = "Enter teacher username and password.";
      return;
    }

    const teacher = db.teachers.find(t => t.username.toLowerCase() === user.toLowerCase());
    if (!teacher || teacher.password !== pass) {
      if (errorBox) errorBox.textContent = "Wrong teacher credentials.";
      if (typeof showToast === "function") showToast("Wrong teacher credentials.", "error");
      return;
    }

    const section = db.sections.find(s => s.teacherId === teacher.id);
    if (!section) {
      if (errorBox) errorBox.textContent = "Teacher is not assigned to a section yet.";
      return;
    }

    sessionStorage.setItem("role", "teacher");
    sessionStorage.setItem("teacherId", teacher.id);
    sessionStorage.setItem("sectionId", section.id);
    sessionStorage.setItem("sectionName", section.name);
    sessionStorage.removeItem("welcome_once");

    window.location.replace("teacher-dashboard.html");
    return;
  }

  const sectionId = document.getElementById("sectionId")?.value;
  if (!sectionId || !pass) {
    if (errorBox) errorBox.textContent = "Select section and enter section password.";
    return;
  }

  const section = db.sections.find(s => s.id === sectionId);
  if (!section || section.password !== pass) {
    if (errorBox) errorBox.textContent = "Wrong section password.";
    if (typeof showToast === "function") showToast("Wrong section password.", "error");
    return;
  }

  sessionStorage.setItem("role", "student");
  sessionStorage.setItem("sectionId", section.id);
  sessionStorage.setItem("sectionName", section.name);
  sessionStorage.removeItem("welcome_once");

  window.location.replace("student-dashboard.html");
}

/* =========================
   LOGOUT
========================= */
function logout() {
  sessionStorage.clear();
  window.location.replace("login.html");
}

/* =========================
   HARD GUARD FOR BACK/FORWARD
   - Back/Forward => logout => go to index.html
   - Not logged in => go to index.html
========================= */

function isBackForwardNavigation(evt) {
  // BFCache restore (very common on back/forward)
  if (evt && evt.persisted) return true;

  // Modern browsers
  const nav = performance.getEntriesByType?.("navigation")?.[0];
  if (nav && nav.type === "back_forward") return true;

  // Older fallback
  if (performance.navigation && performance.navigation.type === 2) return true;

  return false;
}

function guardRoute(evt) {
  const path = location.pathname.toLowerCase();

  const onHome =
    path.endsWith("/") ||
    path.includes("index.html") ||
    path.endsWith("/index");

  const onLogin = path.includes("login");

  // ✅ If user used Back/Forward => force logout and go HOME
  if (isBackForwardNavigation(evt)) {
    sessionStorage.clear();
    if (!onHome) window.location.replace("index.html");
    return;
  }

  // Allow Home and Login without session
  if (onHome || onLogin) return;

  const role = sessionStorage.getItem("role");

  // If not logged in, go HOME (frontpage)
  if (!role) {
    window.location.replace("index.html");
    return;
  }

  // Allowed pages per role
  const rolePage = {
    admin: "admin-sections.html",
    teacher: "teacher-dashboard.html",
    student: "student-dashboard.html"
  };

  const allowed = rolePage[role];

  // Unknown role => reset and go HOME
  if (!allowed) {
    sessionStorage.clear();
    window.location.replace("index.html");
    return;
  }

  // Trying to access another role page => reset and go HOME
  if (!path.includes(allowed)) {
    sessionStorage.clear();
    window.location.replace("index.html");
    return;
  }
}

// Run guard on normal load + BFCache restore
window.addEventListener("DOMContentLoaded", (e) => guardRoute(e));
window.addEventListener("pageshow", (e) => guardRoute(e));

/* =========================
   ENTER KEY TO LOGIN
========================= */
document.addEventListener("keydown", (e) => {
  const onLogin = location.pathname.toLowerCase().includes("login");
  if (!onLogin) return;
  if (e.key === "Enter") login();
});