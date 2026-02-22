function loadDB() {
  return {
    sections: JSON.parse(localStorage.getItem("sections") || "[]"),
    teachers: JSON.parse(localStorage.getItem("teachers") || "[]"),
    subjects: JSON.parse(localStorage.getItem("subjects") || "[]"),
    activities: JSON.parse(localStorage.getItem("activities") || "[]")
  };
}

function saveDB(db) {
  localStorage.setItem("sections", JSON.stringify(db.sections));
  localStorage.setItem("teachers", JSON.stringify(db.teachers));
  localStorage.setItem("subjects", JSON.stringify(db.subjects));
  localStorage.setItem("activities", JSON.stringify(db.activities));
}

function uid(prefix = "id") {
  return (crypto.randomUUID?.() || (Date.now() + "-" + Math.random()))
    .toString()
    .replace(/\./g, "");
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function isRole(role) {
  return sessionStorage.getItem("role") === role;
}

function requireRole(role) {
  if (!isRole(role)) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}
