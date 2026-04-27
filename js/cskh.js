const TODAY = "28/03/2026";

const rows = document.querySelectorAll("#classTable tr");

let currentFilter = "all";
let fromDate = "";
let toDate = "";
let keyword = "";

/* ===== USER INFO ===== */
document.addEventListener("DOMContentLoaded", function () {
  const username = localStorage.getItem("username");
  if (username) {
    document.getElementById("userEmail").innerText = username;
  }
});

/* ===== FILTER CORE ===== */
function applyFilter() {
    let hasVisible = false;

    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        const dateText = row.getAttribute("data-date");

        const [d, m, y] = dateText.split("/");
        const rowDate = new Date(y, m - 1, d);

        let show = true;

        if (currentFilter === "today") {
            show = (dateText === TODAY);
        }

        if (currentFilter === "date" && fromDate && toDate) {
            const from = new Date(fromDate);
            const to = new Date(toDate);
            show = show && (rowDate >= from && rowDate <= to);
        }

        if (keyword) {
            show = show && text.includes(keyword);
        }

        row.style.display = show ? "" : "none";

        if (show && currentFilter !== "all") {
            row.classList.add("highlight");
        } else {
            row.classList.remove("highlight");
        }

        if (show) hasVisible = true;
    });

    document.getElementById("emptyMessage").style.display =
        hasVisible ? "none" : "block";
}

/* ===== BUTTON FILTER ===== */
document.querySelectorAll("[data-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll("[data-filter]")
            .forEach(b => b.classList.remove("active"));

        btn.classList.add("active");

        currentFilter = btn.getAttribute("data-filter");

        fromDate = "";
        toDate = "";
        document.getElementById("fromDate").value = "";
        document.getElementById("toDate").value = "";

        applyFilter();
    });
});

/* ===== DATE FILTER ===== */
document.getElementById("filterBtn").addEventListener("click", () => {
  fromDate = document.getElementById("fromDate").value;
  toDate = document.getElementById("toDate").value;

  if (!fromDate || !toDate) return;

  currentFilter = "date";

  document.querySelectorAll("[data-filter]")
    .forEach(b => b.classList.remove("active"));

  document.getElementById("filterBtn").classList.add("active");

  applyFilter();
});

/* ===== RESET ===== */
document.getElementById("resetBtn").addEventListener("click", () => {

    currentFilter = "all";
    fromDate = "";
    toDate = "";
    keyword = "";

    document.getElementById("fromDate").value = "";
    document.getElementById("toDate").value = "";
    document.getElementById("searchClass").value = "";

    document.querySelectorAll("[data-filter]")
        .forEach(b => b.classList.remove("active"));

    document.querySelector('[data-filter="all"]').classList.add("active");

    rows.forEach(row => {
        row.style.display = "";
        row.classList.remove("highlight");
    });
});

/* ===== SEARCH ===== */
document.getElementById("searchClass").addEventListener("input", function () {
    keyword = this.value.toLowerCase();
    applyFilter();
});

/* ===== AVATAR DROPDOWN ===== */
function toggleMenu() {
  const menu = document.getElementById("dropdownMenu");
  menu.style.display = menu.style.display === "block" ? "none" : "block";
}

window.addEventListener("click", function (e) {
  if (!e.target.closest(".avatar-box")) {
    const menu = document.getElementById("dropdownMenu");
    if (menu) menu.style.display = "none";
  }
});

/* ===== LOGOUT FIX (THÊM DUY NHẤT PHẦN NÀY) ===== */
function logout(event) {
  event.stopPropagation(); // ❗ tránh bị click ngoài đóng mất
  const popup = document.getElementById("logoutPopup");
  if (popup) popup.style.display = "flex";
}

function closeLogout() {
  const popup = document.getElementById("logoutPopup");
  if (popup) popup.style.display = "none";
}

function confirmLogout() {
  localStorage.clear();
  window.location.href = "login.html";
}
function goDetail() {
  window.location.href = "cskh_attendance.html";
}
