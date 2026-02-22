function toggleCreatePanel() {
  const panel = document.getElementById("createPanel");
  if (!panel) return;
  panel.style.display = panel.style.display === "none" ? "block" : "none";
}

function createSectionAndTeacher() {
  const sectionName = document.getElementById("sectionName")?.value.trim();
  const sectionPass = document.getElementById("sectionPass")?.value;

  const teacherName = document.getElementById("teacherName")?.value.trim();
  const teacherUser = document.getElementById("teacherUser")?.value.trim();
  const teacherPass = document.getElementById("teacherPass")?.value;

  if (!sectionName || !sectionPass || !teacherName || !teacherUser || !teacherPass) {
    showToast("Please fill out all fields.", "error");
    return;
  }

  const db = loadDB();

  // unique teacher username
  const existsUser = db.teachers.some(t => t.username.toLowerCase() === teacherUser.toLowerCase());
  if (existsUser) {
    showToast("Teacher username already exists.", "error");
    return;
  }

  // unique section name
  const existsSection = db.sections.some(s => s.name.toLowerCase() === sectionName.toLowerCase());
  if (existsSection) {
    showToast("Section name already exists.", "error");
    return;
  }

  const teacherId = uid("t");
  const sectionId = uid("s");

  db.teachers.push({
    id: teacherId,
    name: teacherName,
    username: teacherUser,
    password: teacherPass,
    created: Date.now()
  });

  db.sections.push({
    id: sectionId,
    name: sectionName,
    password: sectionPass,
    teacherId,
    created: Date.now()
  });

  saveDB(db);

  // clear inputs
  document.getElementById("sectionName").value = "";
  document.getElementById("sectionPass").value = "";
  document.getElementById("teacherName").value = "";
  document.getElementById("teacherUser").value = "";
  document.getElementById("teacherPass").value = "";

  showToast("Section and teacher created!", "success");
  renderSections();
}

function confirmDeleteSection(sectionId) {
  openModal(
    "Delete Section",
    "Are you sure you want to delete this section?\nThis will also remove subjects and activities under this section.",
    () => deleteSection(sectionId),
    "Delete"
  );
}

function deleteSection(sectionId) {
  const db = loadDB();
  const section = db.sections.find(s => s.id === sectionId);
  if (!section) return;

  // remove teacher assigned (optional: you can keep teacher record; but teacher becomes unusable)
  const teacherId = section.teacherId;

  db.sections = db.sections.filter(s => s.id !== sectionId);
  db.subjects = db.subjects.filter(sub => sub.sectionId !== sectionId);
  db.activities = db.activities.filter(a => a.sectionId !== sectionId);

  // remove teacher record too (simple system)
  db.teachers = db.teachers.filter(t => t.id !== teacherId);

  saveDB(db);
  showToast("Section deleted.", "success");
  renderSections();
}

function renderSections() {
  const box = document.getElementById("sectionsList");
  if (!box) return;

  const db = loadDB();
  if (db.sections.length === 0) {
    box.innerHTML = `<div class="empty-state">No sections yet. Click Create to add one.</div>`;
    return;
  }

  box.innerHTML = "";

  db.sections.forEach(s => {
    const t = db.teachers.find(x => x.id === s.teacherId);

    box.innerHTML += `
      <div class="subject-item">
        <div class="subject-header">
          <span>🏫 ${escapeHtml(s.name)}</span>
          <div class="subject-actions">
            <button class="btn-danger" onclick="confirmDeleteSection('${s.id}')">Remove</button>
          </div>
        </div>

        <div class="mini-grid">
          <div class="info-pill">🔐 Section Password: <strong>${escapeHtml(s.password)}</strong></div>
          <div class="info-pill">👩‍🏫 Teacher: <strong>${escapeHtml(t ? t.name : "Not set")}</strong></div>
          <div class="info-pill">🧑‍💻 Teacher Username: <strong>${escapeHtml(t ? t.username : "-")}</strong></div>
          <div class="info-pill">🔑 Teacher Password: <strong>${escapeHtml(t ? t.password : "-")}</strong></div>
        </div>
      </div>
    `;
  });
}
