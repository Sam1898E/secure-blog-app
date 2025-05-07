// Handle login and registration
document.getElementById("auth-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
  
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const membership_level = document.getElementById("membership").value;
  
    const res = await fetch("http://localhost:5342/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, membership_level })
    });
  
    const data = await res.json();
  
    if (data.requires2FASetup || data.requires2FA) {
      sessionStorage.setItem("tempToken", data.tempToken); // temporary token for 2FA setup/verify
      window.location.href = "2fa.html";
    } else if (data.token) {
      sessionStorage.setItem("token", data.token);
      window.location.href = "dashboard.html";
    } else {
      alert(data.message || "Something went wrong");
    }
  });
  
  // Handle 2FA code submission
  document.getElementById("totp-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = document.getElementById("code").value;
    const token = sessionStorage.getItem("tempToken");
  
    if (!token) return alert("No session found. Please log in again.");
  
    const res = await fetch("http://localhost:5342/api/verify-2fa", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ code })
    });
  
    const data = await res.json();
  
    if (data.token) {
      sessionStorage.setItem("token", data.token);
      sessionStorage.removeItem("tempToken");
      window.location.href = "dashboard.html";
    } else {
      alert(data.message || "Invalid or expired code");
    }
  });
  
  // Load QR code for TOTP
  async function loadQRCode() {
    const token = sessionStorage.getItem("tempToken");
    if (!token) return;
  
    const res = await fetch("http://localhost:5342/api/setup-2fa", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  
    const data = await res.json();
  
    if (data.qrCode) {
      document.getElementById("qr-container").innerHTML = `
        <p>Scan this QR code in your authenticator app:</p>
        <img src="${data.qrCode}" alt="QR Code" />
      `;
    } else {
      document.getElementById("qr-container").innerText = data.message || "Failed to load QR";
      console.log("otpauth URL:", secret.otpauth_url);

    }
  }
  loadQRCode();
  
  // Load user profile on dashboard
  async function loadProfile() {
    if (!window.location.href.includes("dashboard")) return;
  
    const token = sessionStorage.getItem("token");
    if (!token) return alert("Not logged in");
  
    const res = await fetch("http://localhost:5342/api/me", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  
    const data = await res.json();
    const div = document.getElementById("profile");
  
    if (data.username) {
      div.innerHTML = `
        <p><strong>User:</strong> ${data.username}</p>
        <p><strong>Membership:</strong> ${data.membership_level}</p>
        <p><strong>Role:</strong> ${data.role}</p>
      `;
    } else {
      div.innerHTML = "<p>Failed to load profile</p>";
    }
  }
  loadProfile();
  
  // Logout
  document.getElementById("logout-btn")?.addEventListener("click", () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("tempToken");
    window.location.href = "index.html";
  });
  