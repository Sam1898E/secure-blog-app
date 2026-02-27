
document.querySelectorAll('input[name="mode"]').forEach((radio) => {
  radio.addEventListener("change", (e) => {
    const membershipContainer = document.getElementById("membership-container");
    membershipContainer.style.display = e.target.value === "register" ? "block" : "none";
  });
});

// Handle form submission
document.getElementById("auth-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const mode = document.querySelector('input[name="mode"]:checked').value;
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const membership_level = document.getElementById("membership")?.value;

  const endpoint =
    mode === "login"
      ? "http://localhost:5342/auth/login"
      : "http://localhost:5342/auth/register";

const usernameValid = /^[a-zA-Z0-9_]{3,30}$/.test(username);
if (!usernameValid) {
  alert("Username must be 3–30 characters and contain only letters, numbers, or underscores.");
  return;
}


  //Password strength
const passwordStrengthValid = password.length >= 8 &&
                              /[A-Z]/.test(password) &&
                              /[a-z]/.test(password) &&
                              /[0-9]/.test(password) &&
                              /[\W_]/.test(password); 

if (!passwordStrengthValid) {
  alert("Password must be at least 8 characters long and include:\n- an uppercase letter\n- a lowercase letter\n- a number\n- a special character");
  return;
}


  const body =
    mode === "login"
      ? { username, password }
      : { username, password, membership_level };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (data.requires2FASetup || data.requires2FA) {
    sessionStorage.setItem("tempToken", data.tempToken);
    window.location.href = "2fa.html";
  } else if (data.token) {
    sessionStorage.setItem("token", data.token);
    window.location.href = "dashboard.html";
  } else {
    alert(data.message || "Something went wrong");
  }
});

  //2FA code submission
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
  
  //Load QR code for TOTP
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
  
  //Load user profile on dashboard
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
  
  //Logout
  document.getElementById("logout-btn")?.addEventListener("click", () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("tempToken");
    window.location.href = "index.html";
  });
  
  document.getElementById("create-post-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const token = sessionStorage.getItem("token");
  
    const title = document.getElementById("title").value;
    const content = document.getElementById("content").value;
    const fileInput = document.getElementById("image-file");
    const file = fileInput?.files?.[0];
  
    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    if (file) formData.append("image", file);
  
    const res = await fetch("http://localhost:5342/api/posts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });
  
    const data = await res.json();
  
    if (res.ok) {
      alert("Post created!");
      document.getElementById("create-post-form").reset();
      loadUserPosts();
    } else {
      alert(data.message || "Failed to create post");
    }
  });
  
    

  
// Load posts for the logged in user
async function loadUserPosts() {
  const token = sessionStorage.getItem("token");
  if (!token || !window.location.href.includes("posts.html")) return;

  const res = await fetch("http://localhost:5342/api/posts/me", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await res.json();
  const container = document.getElementById("user-posts");
  container.innerHTML = "";

  data.forEach(post => {
    const imagePath = post.image_url?.startsWith("/uploads/")
      ? post.image_url
      : `/uploads/${post.image_url}`;

    const div = document.createElement("div");
    div.innerHTML = `
      <h3>${post.title}</h3>
      <p>${post.content || ""}</p>
      ${post.image_url ? `<img crossorigin="anonymous" src="http://localhost:5342${imagePath}" width="200" alt="Post image" onerror="console.error('Image failed:', this.src)" />` : ""}
      <button class="delete-btn">Delete</button>
      <button class="edit-btn">Edit</button>
      <hr />
    `;

    const deleteBtn = div.querySelector(".delete-btn");
    const editBtn = div.querySelector(".edit-btn");

    //Delete handler
    deleteBtn.addEventListener("click", async () => {
      if (!confirm("Are you sure you want to delete this post?")) return;

      const res = await fetch(`http://localhost:5342/api/posts/${post.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const result = await res.json();

      if (res.ok) {
        alert("Post deleted!");
        loadUserPosts();
      } else {
        alert(result.message || "Failed to delete post");
      }
    });

    //Edit
    editBtn.addEventListener("click", async () => {
      const newTitle = prompt("Edit title:", post.title);
      const newContent = prompt("Edit content:", post.content || "");

      if (!newTitle || newTitle.trim() === "") {
        alert("Title is required.");
        return;
      }

      const res = await fetch(`http://localhost:5342/api/posts/${post.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newTitle,
          content: newContent
        })
      });

      const result = await res.json();

      if (res.ok) {
        alert("Post updated!");
        loadUserPosts();
      } else {
        alert(result.message || "Failed to update post.");
      }
    });

    container.appendChild(div);
  });
}

loadUserPosts();


async function loadPublicPosts() {
  try {
    const res = await fetch("http://localhost:5342/api/posts");
    const posts = await res.json();
    const container = document.getElementById("postContainer");

    posts.forEach(post => {
      const imagePath = post.image_url?.startsWith("/uploads/")
        ? post.image_url
        : `/uploads/${post.image_url}`;

      const card = document.createElement("div");
      card.classList.add("animal-card");

      card.innerHTML = `
        <button class="close-button">✖</button>
        ${post.image_url ? `<img crossorigin="anonymous" src="http://localhost:5342${imagePath}" alt="${post.title}" />` : ""}
        <h3>${post.title}</h3>
        <p>${post.content || ""}</p>
        <div class="like-button">
          <span class="tick">👍</span>
          <span class="like-count">0</span>
        </div>
      `;

      container.appendChild(card);
    });
  } catch (err) {
    console.error("Failed to load posts:", err);
  }
}

//Protect dashboard page from unauthenticated access
document.addEventListener("DOMContentLoaded", () => {
  const protectedPages = ["dashboard.html", "posts.html", "myAccount.html", "admin.html"];
  const currentPage = window.location.pathname.split("/").pop();
  const appContainer = document.getElementById("app");

  if (protectedPages.includes(currentPage)) {
    const token = sessionStorage.getItem("token");

    if (!token) {
      alert("You must be logged in to access this page.");
      return window.location.href = "index.html";
    }
  }

  //Only show content after token is verified
  if (appContainer) {
    appContainer.style.display = "block";
  }
});

window.addEventListener("DOMContentLoaded", loadPublicPosts);

document.getElementById("search")?.addEventListener("keypress", async (e) => {
  if (e.key !== "Enter") return;

  const query = e.target.value.trim();
  const safeQuery = query.replace(/[^\w\s-]/gi, "");

  try {
    const res = await fetch(`http://localhost:5342/api/posts/search?query=${encodeURIComponent(safeQuery)}`);
    const posts = await res.json();

    const container = document.getElementById("postContainer");
    container.innerHTML = ""; 

    if (posts.length === 0) {
      container.innerHTML = `<p style="padding: 1rem;">No posts found matching "${query}".</p>`;
      return;
    }

    posts.forEach(post => {
      const imagePath = post.image_url?.startsWith("/uploads/")
        ? post.image_url
        : `/uploads/${post.image_url}`;

      const card = document.createElement("div");
      card.classList.add("animal-card");

      card.innerHTML = `
        <button class="close-button">✖</button>
        ${post.image_url ? `<img crossorigin="anonymous" src="http://localhost:5342${imagePath}" alt="${post.title}" />` : ""}
        <h3>${post.title}</h3>
        <p>${post.content || ""}</p>
        <div class="like-button">
          <span class="tick">👍</span>
          <span class="like-count">0</span>
        </div>
      `;

      card.querySelector(".close-button").addEventListener("click", () => card.remove());
      card.querySelector(".like-button").addEventListener("click", () => {
        const countElem = card.querySelector(".like-count");
        countElem.textContent = parseInt(countElem.textContent, 10) + 1;
      });

      container.appendChild(card);
    });
  } catch (err) {
    console.error("Search error:", err);
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  const token = sessionStorage.getItem("token");
  if (!token) return alert("Not logged in");

  const res = await fetch("http://localhost:5342/api/me", {
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();

  //Show user name
  document.querySelector("h1#NAME").textContent = data.username || "User";

  //Show membership
  const level = data.membership_level;
  document.getElementById("goldMembership").style.display = level === "gold" ? "block" : "none";
  document.getElementById("silverMembership").style.display = level === "silver" ? "block" : "none";
  document.getElementById("bronzeMembership").style.display = level === "bronze" ? "block" : "none";

  //upgrade buttons
  const section = document.getElementById("myAccount");

  if (level === "bronze" || level === "silver") {
    const upgradeTo = level === "bronze" ? "silver" : "gold";
    const upgradeBtn = document.createElement("button");
    upgradeBtn.textContent = `Upgrade to ${upgradeTo.charAt(0).toUpperCase() + upgradeTo.slice(1)}`;
    upgradeBtn.onclick = async () => {
  const card_number = prompt("Enter your 16-digit card number:");
  const expiry = prompt("Enter card expiry date (MM/YY):");
  const cvv = prompt("Enter your CVV (3 or 4 digits):");

  if (!/^\d{16}$/.test(card_number)) {
    return alert("Card number must be exactly 16 digits.");
  }
  if (!/^\d{2}\/\d{2}$/.test(expiry)) {
    return alert("Invalid expiry date format. Use MM/YY.");
  }
  if (!/^\d{3,4}$/.test(cvv)) {
    return alert("CVV must be 3 or 4 digits.");
  }

  const res = await fetch("http://localhost:5342/api/membership", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ level: upgradeTo, card_number, expiry, cvv })
  });

  const result = await res.json();

  if (res.ok) {
    alert("Membership upgraded!");
    location.reload();
  } else {
    alert(result.message || "Upgrade failed.");
  }
};

    section.appendChild(upgradeBtn);
  }
});


async function loadAdminPanel() {
  const token = sessionStorage.getItem("token");
  if (!token || !window.location.href.includes("admin.html")) return;

  const res = await fetch("http://localhost:5342/api/me", {
    headers: { Authorization: `Bearer ${token}` }
  });
  const user = await res.json();

  if (user.role !== "admin") {
    alert("Access denied.");
    return location.href = "dashboard.html";
  }

  //Load all users
  const usersRes = await fetch("http://localhost:5342/api/admin/users", {
    headers: { Authorization: `Bearer ${token}` }
  });
  const users = await usersRes.json();

  const table = document.getElementById("user-table");
  table.innerHTML = `
    <tr><th>ID</th><th>Username</th><th>Role</th><th>Membership</th><th>Change Role</th></tr>
  `;
  users.forEach(user => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${user.id}</td>
      <td>${user.username}</td>
      <td>${user.role}</td>
      <td>${user.membership_level}</td>
      <td>
        <select data-id="${user.id}">
          <option value="user" ${user.role === "user" ? "selected" : ""}>User</option>
          <option value="admin" ${user.role === "admin" ? "selected" : ""}>Admin</option>
        </select>
        <button class="delete-user" data-id="${user.id}">Delete</button>
      </td>
    `;
    table.appendChild(row);
  });

  document.querySelectorAll(".delete-user").forEach(button => {
  button.addEventListener("click", async () => {
    const id = button.getAttribute("data-id");
    if (!confirm("Are you sure you want to delete this user?")) return;

    const res = await fetch(`http://localhost:5342/api/admin/users/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (res.ok) {
      alert("User deleted.");
      loadAdminPanel(); 
    } else {
      const data = await res.json();
      alert(data.message || "Failed to delete user");
    }
  });
});


  // role change
  document.querySelectorAll("select[data-id]").forEach(select => {
    select.addEventListener("change", async (e) => {
      const id = e.target.getAttribute("data-id");
      const newRole = e.target.value;
      

      const res = await fetch(`http://localhost:5342/api/admin/users/${id}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`   
        },
        body: JSON.stringify({ role: newRole })
      });

      if (res.ok) {
        alert("Role updated!");
      } else {
        const data = await res.json();
        alert(data.message || "Failed to update role");
      }
    });
  });

  //Load all posts
  const postsRes = await fetch("http://localhost:5342/api/admin/posts", {
    headers: { Authorization: `Bearer ${token}` }
  });
  const posts = await postsRes.json();

  const postContainer = document.getElementById("admin-posts-list");
  postContainer.innerHTML = "";

  posts.forEach(post => {
    const div = document.createElement("div");
    div.innerHTML = `
      <h3>${post.title} <small>by ${post.username}</small></h3>
      <p>${post.content || ""}</p>
      ${post.image_url ? `<img src="http://localhost:5342/uploads/${post.image_url}" width="200" />` : ""}
      <button data-post-id="${post.id}" class="delete-post">Delete</button>
      <hr />
    `;
    postContainer.appendChild(div);
  });

  //Delete post handler
  document.querySelectorAll(".delete-post").forEach(button => {
    button.addEventListener("click", async () => {
      const postId = button.getAttribute("data-post-id");
      if (!confirm("Delete this post?")) return;

      

      const res = await fetch(`http://localhost:5342/api/admin/posts/${postId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
          
        }
      });

      if (res.ok) {
        alert("Post deleted.");
        loadAdminPanel(); 
      } else {
        const data = await res.json();
        alert(data.message || "Failed to delete post");
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", loadAdminPanel);

