const profileMenu = document.getElementById("profileMenu");
const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

if (profileMenu) {
  if (loggedInUser) {
    profileMenu.innerHTML = `
      <div class="profile-dropdown">
        <button class="profile-btn">${loggedInUser.username} ⌄</button>
        <div class="dropdown-content">
          <a href="#">Profile</a>
          <a href="#" id="logoutBtn">Logout</a>
        </div>
      </div>
    `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
      localStorage.removeItem("loggedInUser");
      window.location.href = "auth.html";
    });
  } else {
    profileMenu.innerHTML = `<a href="auth.html" class="login-btn">Login</a>`;
  }
}