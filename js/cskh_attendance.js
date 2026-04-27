const students = [
  { id: 1, name: "Phạm Hoài Thương", status: "on_time" },
  { id: 2, name: "Nguyễn Tấn Tiến", status: "on_time" },
  { id: 3, name: "Cao Mỹ Linh", status: "early_leave" },
  { id: 4, name: "Hoàng Khánh Ly", status: "absent" }
];

const table = document.getElementById("studentTable");

/* ===== RENDER ===== */
function render() {
  table.innerHTML = "";

  students.forEach((s, i) => {
    table.innerHTML += `
      <tr>
        <td>${s.name}</td>
        <td>
          <span class="badge-student ${s.status}">${s.status}</span>
        </td>
        <td>
          <select onchange="changeStatus(${i}, this.value)">
            <option value="on_time" ${s.status === "on_time" ? "selected" : ""}>on_time</option>
            <option value="late">late</option>
            <option value="early_leave">early_leave</option>
            <option value="absent">absent</option>
          </select>
        </td>
        <td>
          <input placeholder="Ghi chú...">
        </td>
        <td>
          <button class="camera-btn" onclick="openSnapshot(${s.id})">👁</button>
        </td>
      </tr>
    `;
  });
}

render();

/* ===== CHANGE ===== */
function changeStatus(index, value) {
  const row = table.rows[index];
  const original = students[index].status;

  if (value !== original) {
    row.classList.add("changed");
  } else {
    row.classList.remove("changed");
  }
}

/* ===== SAVE ===== */
function saveChanges() {
  const rows = table.rows;
  const selects = document.querySelectorAll("select");

  selects.forEach((select, index) => {
    const row = rows[index];

    // CHỈ update dòng bị đổi
    if (row.classList.contains("changed")) {
      const newValue = select.value;

      // cập nhật data
      students[index].status = newValue;

      // cập nhật badge NGAY tại DOM (không cần render lại)
      const badge = row.querySelector(".badge-student");
      badge.innerText = newValue;
      badge.className = "badge-student " + newValue;

      row.classList.remove("changed");
      row.classList.add("saved");
    }
  });

  showNotify("Thay đổi đã được lưu lại");
}

/* ===== EXPORT ===== */
function exportExcel() {
  showNotify("File đã được tải về");
}

/* ===== SEARCH ===== */
document.getElementById("searchStudent").addEventListener("input", function () {
  const keyword = this.value.toLowerCase();

  [...table.rows].forEach(row => {
    const text = row.innerText.toLowerCase();
    row.style.display = text.includes(keyword) ? "" : "none";
  });
});

/* ================= SNAPSHOT ================= */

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

function openSnapshot(id) {
  const student = students.find(s => s.id === id);
  const status = student.status;

  if (status === "absent") {
    showNotify("Không có dữ liệu nhận diện");
    return;
  }

  const groups = snapshotData[id] || [];

  document.getElementById("snapshotPopup").classList.add("active");

  // ===== NAME =====
  document.getElementById("studentName").innerText = student.name;

  // ===== AVATAR (THÊM MỚI) =====
  document.getElementById("snapshotImg").src = "https://via.placeholder.com/120";

  // ===== STATUS (FIX MẤT MÀU) =====
  const statusBadge = document.getElementById("statusText");
  statusBadge.innerText = status;

  // ❗ DÙNG LẠI CLASS CŨ → badge-student
  statusBadge.className = "badge-student " + status;

  // ===== TABLE =====
  const tableContainer = document.getElementById("snapshotTable");
  tableContainer.innerHTML = "";

  groups.forEach(group => {
    const section = document.createElement("div");
    section.className = "snapshot-section";
    section.innerHTML = `<div class="section-title">▶ ${group.group}</div>`;

    const tbl = document.createElement("table");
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

    const maxConf = Math.max(...group.logs.map(l => l.conf));

    group.logs.forEach(log => {
      const isBest = log.conf === maxConf;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${log.time}</td>
        <td>${log.conf}% ${isBest ? '<span class="star">⭐</span>' : ''}</td>
        <td>
          <img src="${log.img || 'https://via.placeholder.com/50'}"
               onclick="zoomImage(this)">
        </td>
      `;
      tbody.appendChild(tr);
    });

    section.appendChild(tbl);
    tableContainer.appendChild(section);
  });
}

function closeSnapshot() {
  document.getElementById("snapshotPopup").classList.remove("active");
}

/* ZOOM */
function zoomImage(img) {
  document.getElementById("zoomOverlay").style.display = "flex";
  document.getElementById("zoomImg").src = img.src;
}

function closeZoom() {
  document.getElementById("zoomOverlay").style.display = "none";
}

/* NOTIFY */
function showNotify(text) {
  const box = document.getElementById("notify");
  box.innerText = text;
  box.style.display = "block";

  setTimeout(() => {
    box.style.display = "none";
  }, 2000);
}

/* NAV */
function goBack() {
  window.location.href = "cskh.html";
}

/* AVATAR DROPDOWN */
function toggleMenu() {
  const menu = document.getElementById("dropdownMenu");
  menu.style.display = (menu.style.display === "block") ? "none" : "block";
}

// Close the dropdown if the user clicks outside of it
window.addEventListener("click", function (e) {
  const avatarBox = document.querySelector(".avatar-box");
  const menu = document.getElementById("dropdownMenu");

  if (!avatarBox.contains(e.target)) {
    menu.style.display = "none";
  }
});
/* ===== USER INFO ===== */
document.addEventListener("DOMContentLoaded", function () {
  const username = localStorage.getItem("username");
  if (username) {
    document.getElementById("userEmail").innerText = username;
  }
});
/* ===== LOGOUT POPUP ===== */
function logout() {
  document.getElementById("logoutPopup").style.display = "flex";
}

function closeLogout() {
  document.getElementById("logoutPopup").style.display = "none";
}

function confirmLogout() {
  localStorage.removeItem("username");
  window.location.href = "login.html";
}