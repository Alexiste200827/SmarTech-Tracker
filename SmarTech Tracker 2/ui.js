function showToast(message, type = "info", ms = 2600) {
  let wrap = document.getElementById("toastWrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.id = "toastWrap";
    document.body.appendChild(wrap);
  }

  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerHTML = `<div class="toast-dot"></div><div class="toast-msg">${message}</div>`;
  wrap.appendChild(t);

  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 250);
  }, ms);
}

function openModal(title, message, onConfirm, confirmText = "Confirm") {
  let modal = document.getElementById("appModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "appModal";
    modal.className = "modal";
    modal.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-title"></div>
        <div class="modal-body"></div>
        <div class="modal-actions">
          <button class="btn-secondary modal-cancel">Cancel</button>
          <button class="btn-primary modal-ok">OK</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  modal.querySelector(".modal-title").textContent = title;
  modal.querySelector(".modal-body").textContent = message;

  const okBtn = modal.querySelector(".modal-ok");
  const cancelBtn = modal.querySelector(".modal-cancel");
  okBtn.textContent = confirmText;

  const close = () => {
    modal.classList.remove("show");
    setTimeout(() => (modal.style.display = "none"), 200);
    okBtn.onclick = null;
    cancelBtn.onclick = null;
  };

  okBtn.onclick = () => {
    close();
    if (typeof onConfirm === "function") onConfirm();
  };

  cancelBtn.onclick = close;
  modal.querySelector(".modal-backdrop").onclick = close;

  modal.style.display = "flex";
  requestAnimationFrame(() => modal.classList.add("show"));
}

function openViewModal(title, htmlContent) {
  let modal = document.getElementById("viewModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "viewModal";
    modal.className = "modal";
    modal.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="modal-card modal-large" role="dialog" aria-modal="true">
        <div class="modal-title"></div>
        <div class="modal-body modal-body-scroll"></div>
        <div class="modal-actions">
          <button class="btn-primary modal-close">Close</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  modal.querySelector(".modal-title").textContent = title;
  modal.querySelector(".modal-body").innerHTML = htmlContent;

  const closeBtn = modal.querySelector(".modal-close");

  const close = () => {
    modal.classList.remove("show");
    setTimeout(() => (modal.style.display = "none"), 200);
    closeBtn.onclick = null;
  };

  closeBtn.onclick = close;
  modal.querySelector(".modal-backdrop").onclick = close;

  modal.style.display = "flex";
  requestAnimationFrame(() => modal.classList.add("show"));
}

function setPageWelcome(roleLabel) {
  const flag = sessionStorage.getItem("welcome_once");
  if (!flag) {
    sessionStorage.setItem("welcome_once", "1");
    showToast(`Welcome, ${roleLabel}!`, "success", 2400);
  }
}

function enableEnterToLogin() {
  const pass = document.getElementById("password");
  if (!pass) return;
  pass.addEventListener("keydown", (e) => {
    if (e.key === "Enter") login();
  });
}

document.addEventListener("DOMContentLoaded", enableEnterToLogin);
