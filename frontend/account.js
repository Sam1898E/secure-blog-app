document.addEventListener("DOMContentLoaded", async () => {
  const token = sessionStorage.getItem("token");
  if (!token) return alert("Not logged in");

  const res = await fetch("http://localhost:5342/api/me", {
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();

  // Show user name
  document.querySelector("h1#NAME").textContent = data.username || "User";

  // Show membership
  const level = data.membership_level;
  document.getElementById("goldMembership").style.display = level === "gold" ? "block" : "none";
  document.getElementById("silverMembership").style.display = level === "silver" ? "block" : "none";
  document.getElementById("bronzeMembership").style.display = level === "bronze" ? "block" : "none";

  // Inject upgrade buttons
  const section = document.getElementById("myAccount");

  if (level === "bronze" || level === "silver") {
    const upgradeTo = level === "bronze" ? "silver" : "gold";
    const upgradeBtn = document.createElement("button");
    upgradeBtn.textContent = `Upgrade to ${upgradeTo.charAt(0).toUpperCase() + upgradeTo.slice(1)}`;
    upgradeBtn.onclick = async () => {
      const card = prompt("Enter 16-digit card number to upgrade:");
      if (!card || card.length !== 16 || !/^\d+$/.test(card)) {
        return alert("Invalid card number.");
      }

      const res = await fetch("http://localhost:5342/api/membership", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ membership_level: upgradeTo, card })
      });

      const result = await res.json();

      if (res.ok) {
        alert("Upgrade successful!");
        location.reload();
      } else {
        alert(result.message || "Upgrade failed.");
      }
    };

    section.appendChild(upgradeBtn);
  }
});
