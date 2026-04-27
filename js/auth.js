const username = document.getElementById("username");
const password = document.getElementById("password");
const errorMsg = document.getElementById("errorMsg");

// DATA GIẢ
const accounts = [
  {
    email: "anhphamngoc@imap.edu.vn",
    password: "123456",
    role: "teacher"
  },
  {
    email: "thuynhungcskh@imap.edu.vn",
    password: "123456",
    role: "cskh"
  }
];

function login() {
  const user = username.value.trim();
  const pass = password.value.trim();

  // reset lỗi
  errorMsg.style.display = "none";
  username.classList.remove("error");
  password.classList.remove("error");

  const foundUser = accounts.find(
    acc => acc.email === user && acc.password === pass
  );

  // ❌ sai
  if (!foundUser) {
    errorMsg.style.display = "block";
    username.classList.add("error");
    password.classList.add("error");
    return;
  }

  // ✅ đúng
  localStorage.setItem("role", foundUser.role);
  localStorage.setItem("username", foundUser.email);

  if (foundUser.role === "teacher") {
    window.location.href = "teacher.html";
  } else {
    window.location.href = "cskh.html";
  }
}

// xoá lỗi khi nhập lại
username.addEventListener("input", clearError);
password.addEventListener("input", clearError);

function clearError() {
  errorMsg.style.display = "none";
  username.classList.remove("error");
  password.classList.remove("error");
}