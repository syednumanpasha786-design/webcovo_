console.log("🔥 main.js LOADED - VERSION 2");

/*
==================================================
 Global Backend Configuration
 NOTE:
 - This currently points to LOCALHOST
 - It will NOT work on GitHub Pages
 - We will change this in Phase-2
==================================================
*/
const BACKEND_BASE_URL = "http://127.0.0.1:5000";

// ==========================
// Get Elements
// ==========================
const convertBtn = document.getElementById("convert-btn");
const statusBox = document.getElementById("statusBox");

// Extra safety check
if (!convertBtn || !statusBox) {
  console.error("❌ Required DOM elements not found");
}

// ==========================
// Convert Button Click
// ==========================
convertBtn.addEventListener("click", async (event) => {
  event.preventDefault(); // 🛑 stop form reload

  console.log("🖱 Convert button clicked");

  // ==========================
  // Get input values
  // ==========================
  const websiteUrl = document.getElementById("website-url").value.trim();
  const appName = document.getElementById("app-name").value.trim();
  const themeColor = document.getElementById("theme-color").value;
  const orientation = document.getElementById("orientation").value;
  const logoFile = document.getElementById("logo-upload").files[0];
  const splashFile = document.getElementById("splash-upload").files[0];

  console.log("📥 Input Values:", {
    websiteUrl,
    appName,
    themeColor,
    orientation,
    logoFile,
    splashFile
  });

  // ==========================
  // Validations
  // ==========================
  if (!websiteUrl || !appName) {
    alert("Please fill all required fields");
    return;
  }

  try {
    const url = new URL(websiteUrl);
    if (url.protocol !== "https:") {
      alert("Only HTTPS websites are supported");
      return;
    }
  } catch {
    alert("Please enter a valid website URL");
    return;
  }

  if (!logoFile || !splashFile) {
    alert("Please upload logo and splash images");
    return;
  }

  // ==========================
  // Create FormData
  // ==========================
  const formData = new FormData();
  formData.append("websiteUrl", websiteUrl);
  formData.append("appName", appName);
  formData.append("themeColor", themeColor);
  formData.append("orientation", orientation);
  formData.append("logo", logoFile);
  formData.append("splash", splashFile);

  console.log("📤 Sending FormData to backend...");

  convertBtn.disabled = true;
  convertBtn.innerText = "Converting...";

  // ==========================
  // Send Request
  // ==========================
  try {
    const response = await fetch(`${BACKEND_BASE_URL}/convert`, {
      method: "POST",
      body: formData,
      mode: "cors"
    });

    console.log("🔍 HTTP Status:", response.status);

    const rawText = await response.text();
    console.log("🔍 Raw response:", rawText);

    let data;
    try {
      data = JSON.parse(rawText);
    } catch {
      alert("❌ Backend returned non-JSON response");
      return;
    }

    console.log("✅ Parsed JSON:", data);

    if (data.success) {
      statusBox.innerHTML = `
        <p>✅ Conversion Started</p>
        <p><b>Job ID:</b> ${data.jobId}</p>
        <p>Status: <b>${data.status}</b></p>
      `;

      pollJobStatus(data.jobId);
    } else {
      alert("❌ Conversion failed");
    }

  } catch (error) {
    console.error("❌ Fetch failed:", error);
    alert("❌ Backend request failed (network / CORS)");
  } finally {
    convertBtn.disabled = false;
    convertBtn.innerText = "Convert to App";
  }
});

// ==========================
// Job Status Polling
// ==========================
function pollJobStatus(jobId) {
  console.log("📡 Started polling job:", jobId);

  const interval = setInterval(async () => {
    try {
      const res = await fetch(`${BACKEND_BASE_URL}/job/${jobId}`);
      const data = await res.json();

      if (!data.success) return;

      console.log("📡 Polling job:", jobId, "Status:", data.status);

      statusBox.innerHTML = `
        <p><b>Job ID:</b> ${jobId}</p>
        <p>Status: <b>${data.status}</b></p>
      `;

      if (data.status === "completed") {
        clearInterval(interval);

        statusBox.innerHTML = `
          <p><b>Job ID:</b> ${jobId}</p>
          <p>Status: <b>completed</b></p>
          <p>🎉 App build completed!</p>

          <a 
            href="${BACKEND_BASE_URL}/download/${jobId}" 
            target="_blank"
            style="
              display:inline-block;
              margin-top:10px;
              padding:10px 16px;
              background:#4f46e5;
              color:white;
              text-decoration:none;
              border-radius:6px;
            "
          >
            ⬇️ Download APK
          </a>

          <div style="margin-top:15px;">
            📱 QR Code will appear here
          </div>
        `;
      }

    } catch (err) {
      console.error("❌ Polling error:", err);
    }
  }, 2000);
}