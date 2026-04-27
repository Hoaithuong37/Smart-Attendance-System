const username = localStorage.getItem("username");

let isSubmitted = false;
const mode = localStorage.getItem("mode");

const students = [
  { id: 1, name: "Phạm Hoài Thương", auto: "on_time" },
  { id: 2, name: "Nguyễn Tấn Tiến", auto: "late" },
  { id: 3, name: "Cao Mỹ Linh", auto: "early_leave" },
  { id: 4, name: "Hoàng Khánh Ly", auto: "absent" }
];

const table = document.getElementById("studentTable");
let editedRows = {};
let selectedValues = {};

// ===== BADGE =====
function getBadge(status) {
  return `<span class="badge badge-student ${status}">${status}</span>`;
}

// ===== RENDER =====
function renderStudents(list) {
  table.innerHTML = "";

  if (list.length === 0) {
    document.getElementById("emptyMessage").style.display = "block";
    return;
  }

  document.getElementById("emptyMessage").style.display = "none";

  list.forEach((s) => {
    const selected = selectedValues[s.id] || s.auto;
    let rowClass = "";
    if (isSubmitted && editedRows[s.id]) {
      rowClass = "submitted-row";
    } else if (editedRows[s.id]) {
      rowClass = "editing-row";
    }

    table.innerHTML += `
      <tr class="${rowClass}">
        <td>${s.name}</td>
        <td>${getBadge(s.auto)}</td>

        <td>
          <select class="select-box confirm-select" data-id="${s.id}" ${isSubmitted ? "disabled" : ""}>
            <option value="on_time" ${selected === "on_time" ? "selected" : ""}>on_time</option>
            <option value="late" ${selected === "late" ? "selected" : ""}>late</option>
            <option value="early_leave" ${selected === "early_leave" ? "selected" : ""}>early_leave</option>
            <option value="absent" ${selected === "absent" ? "selected" : ""}>absent</option>
          </select>
        </td>

        <td>
          <input class="note-input" placeholder="Ghi chú..." ${isSubmitted ? "disabled" : ""}>
        </td>

        <td>
          <button class="camera-btn" onclick="openSnapshot(${s.id})">👁</button>
        </td>
      </tr>
    `;
  });

  document.querySelectorAll(".confirm-select").forEach(select => {
    select.addEventListener("change", function () {
      const id = this.dataset.id;
      const newValue = this.value;
      selectedValues[id] = newValue;

      const original = students.find(s => s.id == id).auto;
      if (newValue !== original) {
        editedRows[id] = true;
      } else {
        delete editedRows[id];
      }

      renderStudents(students);
    });
  });
}

renderStudents(students);

if (mode === "view") {
  isSubmitted = true;

  const btn = document.querySelector(".submit-box button");
  btn.innerText = "Đã điểm danh";
  btn.classList.add("submitted-btn");
  btn.disabled = true;

  document.querySelector(".table-box")
    .classList.add("readonly-mode");

  renderStudents(students);
}

// ===== SEARCH =====
document.getElementById("searchInput").addEventListener("input", function () {
  const keyword = this.value.toLowerCase();
  const filtered = students.filter(s => s.name.toLowerCase().includes(keyword));
  renderStudents(filtered);
});

// ===== SUBMIT =====
function submitAttendance() {
  document.getElementById("confirmPopup").style.display = "flex";
}

function closeConfirm() {
  document.getElementById("confirmPopup").style.display = "none";
}

function confirmSubmit() {
    closeConfirm();  // Đóng popup xác nhận điểm danh

    isSubmitted = true;  // Đánh dấu đã điểm danh

    // Đổi màu và vô hiệu hóa nút
    const btn = document.querySelector(".submit-box button");
    btn.innerText = "Đã điểm danh";  // Thay đổi nội dung nút
    btn.classList.add("submitted-btn");  // Thêm class cho màu xám
    btn.disabled = true;  // Vô hiệu hóa nút, không thể click

    // Cập nhật bảng để hiển thị rằng đã điểm danh
    document.querySelector(".table-box").classList.add("readonly-mode");

    // Render lại giao diện học viên (nếu có thay đổi trạng thái)
    renderStudents(students);
}

// ===== SNAPSHOT DATA =====
const snapshotData = {
  1: [
    { group: "Check-in (19:45 - 19:50)", logs: [
      { time: "19:42", conf: 60 },
      { time: "19:45", conf: 75 },
      { time: "19:48", conf: 85 }
    ]},
    { group: "Mid-session (20:15 - 20:30)", logs: [
      { time: "20:10", conf: 90 }
    ]},
    { group: "Check-out (21:15)", logs: [
      { time: "21:15", conf: 93 }
    ]}
  ]
};

// ===== SNAPSHOT POPUP =====

function openSnapshot(id) {
  const student = students.find(s => s.id === id);
  const status = student.auto;

  if (status === "absent") {
    showToast("Không có dữ liệu nhận diện");
    return;
  }

  // Lấy dữ liệu snapshot
  const groups = snapshotData[id] || [];

  // Giả lập thêm log mới cho test, nhưng gộp vào mốc hiện tại
  if (id === 1) {
    groups.forEach(group => {
      if (group.group.includes("Mid-session")) {
        group.logs.push({ time: "20:17", conf: 95, img: "https://via.placeholder.com/50" });
      }
      if (group.group.includes("Check-out")) {
        group.logs.push({ time: "21:12", conf: 90, img: "https://via.placeholder.com/50" });
      }
    });
  }

  document.getElementById("snapshotPopup").style.display = "flex";
  document.getElementById("studentName").innerText = student.name;
  const statusBadge = document.getElementById("statusText");
  statusBadge.innerText = status;
  statusBadge.className = "badge " + status;

  const tableContainer = document.getElementById("snapshotTable");
  tableContainer.innerHTML = "";

  // Tạo UI cho từng mốc
  groups.forEach(group => {
    const section = document.createElement("div");
    section.className = "snapshot-section";
    section.innerHTML = `<div class="section-title">▶ ${group.group}</div>`;

    const tbl = document.createElement("table");
    tbl.className = "snapshot-section-table";
    tbl.innerHTML = `
      <thead>
        <tr>
          <th>Time</th>
          <th>Confidence (%)</th>
          <th>Snapshot</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = tbl.querySelector("tbody");

    // Tìm max riêng của mốc này
    const maxConf = Math.max(...group.logs.map(l => l.conf));

    group.logs.forEach(log => {
      const isBest = log.conf === maxConf; // highlight max của mốc
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${log.time}</td>
        <td>${log.conf}% ${isBest ? '<span class="star">⭐</span>' : ''}</td>
        <td><img src="${log.img || 'https://via.placeholder.com/50'}" onclick="zoomImage(this)"></td>
      `;
      tbody.appendChild(tr);
    });

    section.appendChild(tbl);
    tableContainer.appendChild(section);
  });
}

function closeSnapshot() { document.getElementById("snapshotPopup").style.display = "none"; }
document.getElementById("snapshotPopup").addEventListener("click", closeSnapshot);

// ===== ZOOM =====
function zoomImage(img) {
  document.getElementById("zoomOverlay").style.display = "flex";
  document.getElementById("zoomImg").src = img.src;
}
function closeZoom() { document.getElementById("zoomOverlay").style.display = "none"; }

// ===== TOAST =====
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.innerText = message;
  toast.style.display = "block";
  setTimeout(() => { toast.style.display = "none"; }, 2500);
}

// ===== HEADER =====
document.getElementById("userEmail").innerText = username;

function logout() { document.getElementById("logoutPopup").style.display = "flex"; }
function closeLogout() { document.getElementById("logoutPopup").style.display = "none"; }
function confirmLogout() { localStorage.clear(); window.location.href = "login.html"; }

function toggleMenu() {
  const menu = document.getElementById("dropdownMenu");
  menu.style.display = menu.style.display === "block" ? "none" : "block";
}

function goBack() { window.location.href = "teacher.html"; }

document.addEventListener("click", function (e) {
  const avatarBox = document.querySelector(".avatar-box");
  const menu = document.getElementById("dropdownMenu");
  if (!avatarBox.contains(e.target)) { menu.style.display = "none"; }
});