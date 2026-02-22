function isTeacher() {
  return sessionStorage.getItem("role") === "teacher";
}

function currentSectionId() {
  return sessionStorage.getItem("sectionId");
}

function addSubject() {
  if (!isTeacher()) {
    showToast("Students are view-only.", "info");
    return;
  }

  const input = document.getElementById("subjectName");
  const name = input?.value.trim();
  if (!name) {
    showToast("Please enter a subject name.", "error");
    return;
  }

  const db = loadDB();
  const sectionId = currentSectionId();

  const exists = db.subjects.some(s =>
    s.sectionId === sectionId && s.name.toLowerCase() === name.toLowerCase()
  );

  if (exists) {
    input.value = "";
    showToast("Subject already exists.", "info");
    loadSubjects();
    return;
  }

  db.subjects.push({
    id: uid("sub"),
    sectionId,
    name,
    created: Date.now()
  });

  saveDB(db);
  input.value = "";
  showToast("Subject added!", "success");
  loadSubjects();
}

function confirmDeleteSubject(subjectId) {
  if (!isTeacher()) return;

  openModal(
    "Delete Subject",
    "Are you sure you want to delete this subject?\nThis will also delete activities under it.",
    () => deleteSubject(subjectId),
    "Delete"
  );
}

function deleteSubject(subjectId) {
  const db = loadDB();
  const sectionId = currentSectionId();

  const subject = db.subjects.find(s => s.id === subjectId && s.sectionId === sectionId);
  if (!subject) return;

  db.subjects = db.subjects.filter(s => s.id !== subjectId);
  db.activities = db.activities.filter(a => a.subjectId !== subjectId);

  saveDB(db);
  showToast("Subject deleted.", "success");
  loadSubjects();
}

function loadSubjects() {
  const list = document.getElementById("subjectList");
  const dropdown = document.getElementById("activitySubject");

  if (!list) return;

  const db = loadDB();
  const sectionId = currentSectionId();

  const subjects = db.subjects
    .filter(s => s.sectionId === sectionId)
    .sort((a, b) => a.name.localeCompare(b.name));

  list.innerHTML = "";
  if (dropdown) dropdown.innerHTML = "";

  if (subjects.length === 0) {
    list.innerHTML = `<div class="empty-state">No subjects yet.</div>`;
    return;
  }

  subjects.forEach(sub => {
    if (dropdown) dropdown.innerHTML += `<option value="${sub.id}">${escapeHtml(sub.name)}</option>`;

    const delBtn = isTeacher()
      ? `<button class="btn-danger" onclick="confirmDeleteSubject('${sub.id}')">Remove</button>`
      : "";

    list.innerHTML += `
      <div class="subject-item">
        <div class="subject-header">
          <span>📘 ${escapeHtml(sub.name)}</span>
          <div class="subject-actions">
            <button class="btn-secondary" onclick="openActivitiesModal('${sub.id}')">Activities</button>
            ${delBtn}
          </div>
        </div>
      </div>
    `;
  });
}

document.addEventListener("DOMContentLoaded", loadSubjects);
