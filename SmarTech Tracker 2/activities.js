function isTeacher() {
  return sessionStorage.getItem("role") === "teacher";
}

function currentSectionId() {
  return sessionStorage.getItem("sectionId");
}

function daysUntil(dateISO) {
  const [y, m, d] = String(dateISO).split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

function getBadge(act) {
  const remaining = daysUntil(act.deadline);

  if (remaining < 0) return { text: "OVERDUE", cls: "badge overdue activity-status-inline" };
  if (remaining === 0) return { text: "DUE TODAY", cls: "badge due activity-status-inline" };
  if (remaining >= 2 && remaining <= 3) return { text: "ALMOST DUE", cls: "badge almost activity-status-inline" };

  const isNew = Date.now() - (act.created || 0) <= 86400000;
  if (isNew) return { text: "NEW", cls: "badge new activity-status-inline" };

  return null;
}

function addActivity() {
  if (!isTeacher()) {
    showToast("Students are view-only.", "info");
    return;
  }

  const subjectId = document.getElementById("activitySubject")?.value;
  const name = document.getElementById("activityName")?.value.trim();
  const description = document.getElementById("activityDescription")?.value.trim() || "";

  // ✅ NEW: start date
  const startDate = document.getElementById("activityStartDate")?.value;

  // existing deadline
  const deadline = document.getElementById("activityDeadline")?.value;

  const totalScore = document.getElementById("totalScore")?.value;

  if (!subjectId || !name || !startDate || !deadline || !totalScore) {
    showToast("Fill out all required fields.", "error");
    return;
  }

  // ✅ validation: start must not be after deadline
  if (startDate > deadline) {
    showToast("Start date must be earlier than the deadline.", "error");
    return;
  }

  const db = loadDB();
  const sectionId = currentSectionId();

  db.activities.push({
    id: uid("act"),
    sectionId,
    subjectId,
    name,
    description,
    startDate,       // ✅ stored
    deadline,
    totalScore: Number(totalScore),
    created: Date.now()
  });

  saveDB(db);

  document.getElementById("activityName").value = "";
  document.getElementById("activityDescription").value = "";
  document.getElementById("activityStartDate").value = "";
  document.getElementById("activityDeadline").value = "";
  document.getElementById("totalScore").value = "";

  showToast("Activity added!", "success");
}

function openActivitiesModal(subjectId) {
  const db = loadDB();
  const sectionId = currentSectionId();
  const subject = db.subjects.find(s => s.id === subjectId);

  const list = db.activities
    .filter(a => a.sectionId === sectionId && a.subjectId === subjectId)
    .sort((a, b) => (a.deadline || "").localeCompare(b.deadline || ""));

  let html = `
    <div class="modal-pill-header inline">
      <span class="pill pill-subject">Subject: ${escapeHtml(subject ? subject.name : "")}</span>
      <span class="pill pill-title">Activities</span>
      <span class="pill pill-count">${list.length} item(s)</span>
    </div>
  `;

  if (!list.length) {
    html += `<div class="empty-state">No activities yet.</div>`;
  } else {
    html += `<div class="modal-activity-grid">`;

    list.forEach(act => {
      const badge = getBadge(act);

      const remaining = daysUntil(act.deadline);
      const countdown =
        remaining === 0 ? "Due today"
        : remaining > 0 ? `${remaining} day(s) left`
        : `${Math.abs(remaining)} day(s) overdue`;

      const delBtn = isTeacher()
        ? `<button class="btn-danger" onclick="confirmDeleteActivity('${act.id}', '${subjectId}')">Delete</button>`
        : "";

      html += `
        <div class="activity-card">
          <div class="activity-card-top">
            <div class="activity-title-row">
              <span class="activity-title-pill">${escapeHtml(act.name)}</span>
              ${badge ? `<span class="${badge.cls}">${badge.text}</span>` : ""}
            </div>
            ${delBtn}
          </div>

          <div class="activity-info-row">
            <div class="info-pill">🟢 Start: ${escapeHtml(act.startDate || "-")}</div>
            <div class="info-pill">📅 Deadline: ${escapeHtml(act.deadline)}</div>
            <div class="info-pill">⭐ Score: ${escapeHtml(String(act.totalScore))}</div>
            <div class="info-pill">⏳ ${escapeHtml(countdown)}</div>
          </div>

          <div class="activity-desc ${act.description ? "" : "muted"}">
            ${act.description ? escapeHtml(act.description) : "No description"}
          </div>
        </div>
      `;
    });

    html += `</div>`;
  }

  openViewModal("", html);
}

function confirmDeleteActivity(activityId, subjectId) {
  if (!isTeacher()) return;

  openModal(
    "Delete Activity",
    "Are you sure you want to delete this activity?",
    () => deleteActivity(activityId, subjectId),
    "Delete"
  );
}

function deleteActivity(activityId, subjectId) {
  const db = loadDB();
  db.activities = db.activities.filter(a => a.id !== activityId);
  saveDB(db);
  showToast("Activity deleted.", "success");
  openActivitiesModal(subjectId);
}
