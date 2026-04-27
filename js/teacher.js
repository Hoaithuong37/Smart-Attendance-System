const role = localStorage.getItem("role");
const username = localStorage.getItem("username");

if (role !== "teacher") {
    alert("Không có quyền!");
    window.location.href = "login.html";
}

document.getElementById("userEmail").innerText = username;

// ===== LOGOUT =====
function logout() {
    document.getElementById("confirmPopup").style.display = "flex";
}

function closePopup() {
    document.getElementById("confirmPopup").style.display = "none";
}

function confirmLogout() {
    localStorage.clear();
    window.location.href = "login.html";
}

// ===== NAV =====
function goAttendance(mode) {
    localStorage.setItem("mode", mode);
    window.location.href = "teacher_attendance.html";
}

// ===== AVATAR =====
function toggleMenu() {
    const menu = document.getElementById("dropdownMenu");
    menu.style.display = menu.style.display === "block" ? "none" : "block";
}

window.addEventListener("click", function (e) {
    if (!e.target.closest(".avatar-box")) {
        document.getElementById("dropdownMenu").style.display = "none";
    }
});

// ===== FILTER =====
const buttons = document.querySelectorAll(".filter button[data-filter]");
const rows = document.querySelectorAll("tbody tr");
const options = document.querySelectorAll(".dropdown-filter .option");

const fromInput = document.getElementById("fromDate");
const toInput = document.getElementById("toDate");

let currentFilter = "all";
let currentStatus = "all";
let fromDate = "";
let toDate = "";

// ===== HÔM NAY / TẤT CẢ =====
buttons.forEach(btn => {
    btn.addEventListener("click", () => {
        buttons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        currentFilter = btn.getAttribute("data-filter");

        // ✅ FIX: reset date filter
        fromDate = "";
        toDate = "";
        fromInput.value = "";
        toInput.value = "";

        filterBtn.classList.remove("active");

        // 👉 enable lại date input
        fromInput.disabled = false;
        toInput.disabled = false;

        applyFilter();
    });
});

// ===== DROPDOWN =====
function toggleStatusDropdown() {
    const menu = document.getElementById("statusDropdown");
    menu.style.display = menu.style.display === "block" ? "none" : "block";
}

options.forEach(opt => {
    opt.addEventListener("click", () => {
        options.forEach(o => o.classList.remove("active"));
        opt.classList.add("active");

        currentStatus = opt.getAttribute("data-status");

        applyFilter();
    });
});

// ===== DATE FILTER =====
const filterBtn = document.getElementById("filterBtn");
const resetBtn = document.getElementById("resetBtn");

filterBtn.addEventListener("click", () => {
    fromDate = fromInput.value;
    toDate = toInput.value;

    if (!fromDate || !toDate) return;

    // chuyển mode
    currentFilter = "date";

    buttons.forEach(b => b.classList.remove("active"));
    filterBtn.classList.add("active");

    // 👉 disable hôm nay (UX xịn)
    fromInput.disabled = false;
    toInput.disabled = false;

    applyFilter();
});

// ===== CORE FILTER =====
function applyFilter() {
    rows.forEach(row => {
        const status = row.getAttribute("data-status");

        const dateText = row.children[2].innerText.trim();
        const parts = dateText.split("/");
        const rowDate = new Date(parts[2], parts[1] - 1, parts[0]);

        let show = true;

        // 1. HÔM NAY (fake logic)
        if (currentFilter === "today") {
            show = (status === "pending" || status === "inprogress");
        }

        // 2. STATUS
        if (currentStatus !== "all") {
            show = show && (status === currentStatus);
        }

        // 3. DATE RANGE (chỉ khi mode date)
        if (currentFilter === "date" && fromDate && toDate) {
            const from = new Date(fromDate);
            const to = new Date(toDate);

            show = show && (rowDate >= from && rowDate <= to);
        }

        row.style.display = show ? "" : "none";
    });
}

// ===== RESET =====
resetBtn.addEventListener("click", () => {

    fromDate = "";
    toDate = "";

    fromInput.value = "";
    toInput.value = "";

    currentFilter = "all";
    currentStatus = "all";

    rows.forEach(row => row.style.display = "");

    filterBtn.classList.remove("active");

    options.forEach(o => o.classList.remove("active"));
    document.querySelector('[data-status="all"]').classList.add("active");

    buttons.forEach(b => b.classList.remove("active"));
    document.querySelector('[data-filter="all"]').classList.add("active");

    // enable lại input
    fromInput.disabled = false;
    toInput.disabled = false;
});

// click ngoài dropdown
window.addEventListener("click", function (e) {
    if (!e.target.closest(".filter-item")) {
        document.getElementById("statusDropdown").style.display = "none";
    }
});