const API_URL = window.SKINTRIAGE_API_URL || "http://127.0.0.1:8000";

// ================================
// CHECK LOGIN TOKEN
// ================================

const token = localStorage.getItem("token");
let currentUserId = null;
let currentProfile = {
    name: "User",
    email: ""
};
let selectedProfilePhoto = "";

function getHistoryKey() {
    return currentUserId
        ? `skintriage_history_${currentUserId}`
        : "skintriage_history";
}

function getProfileKey() {
    return currentUserId
        ? `skintriage_profile_${currentUserId}`
        : "skintriage_profile";
}

function getSavedProfile() {
    try {
        return JSON.parse(localStorage.getItem(getProfileKey()) || "{}");
    } catch {
        return {};
    }
}

function applyProfileToDashboard() {
    const profileCircle = document.querySelector(".profile-circle");
    if (!profileCircle) return;

    if (selectedProfilePhoto) {
        profileCircle.innerHTML = `<img src="${selectedProfilePhoto}" alt="Profile picture">`;
    } else {
        const initial = (currentProfile.name || "User").charAt(0).toUpperCase();
        profileCircle.textContent = initial;
    }

    document.getElementById("welcomeUser").textContent =
        `Hello, ${currentProfile.name || "User"}!`;
    document.getElementById("userName").textContent =
        currentProfile.name || "User";
}

function openProfileModal() {
    const modal = document.getElementById("profileModal");
    const preview = document.getElementById("profilePhotoPreview");
    if (!modal || !preview) return;

    document.getElementById("profileName").value = currentProfile.name || "";
    document.getElementById("profileEmail").value = currentProfile.email || "";

    if (selectedProfilePhoto) {
        preview.innerHTML = `<img src="${selectedProfilePhoto}" alt="Profile picture preview">`;
    } else {
        preview.textContent = (currentProfile.name || "U").charAt(0).toUpperCase();
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
}

function closeProfileModal() {
    const modal = document.getElementById("profileModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
}

function getRecentAnalyses() {
    try {
        return JSON.parse(localStorage.getItem(getHistoryKey()) || "[]");
    } catch {
        return [];
    }
}

function saveRecentAnalysis(result) {
    const history = getRecentAnalyses();
    history.unshift({
        filename: result.filename,
        prediction: result.prediction,
        confidence: result.confidence,
        riskLevel: result.risk_level,
        title: result.result_title,
        createdAt: new Date().toLocaleString()
    });
    localStorage.setItem(getHistoryKey(), JSON.stringify(history.slice(0, 10)));
    renderRecentAnalyses();
}

function renderRecentAnalyses() {
    const recentCard = document.querySelector(".recent-card");
    if (!recentCard) return;

    const history = getRecentAnalyses();

    if (history.length === 0) {
        recentCard.innerHTML = `
            <h2>◷ Recent Analyses</h2>
            <div class="empty-state">
                <div class="empty-icon">📄</div>
                <h3>No analyses yet</h3>
                <p>Start by uploading an image to see your results here.</p>
            </div>
        `;
        return;
    }

    recentCard.innerHTML = `
        <h2>◷ Recent Analyses</h2>
        <div class="history-list">
            ${history.map((item) => {
                const riskClass = String(item.riskLevel).toLowerCase();
                const safeFilename = escapeHtml(item.filename || "Skin image");
                const safePrediction = escapeHtml(item.prediction || "Unknown");
                const safeRisk = escapeHtml(item.riskLevel || "Unknown");
                const safeTitle = escapeHtml(item.title || "Analysis complete");
                return `
                    <div class="history-item ${riskClass}-history">
                        <div>
                            <h3>${safeFilename}</h3>
                            <p>${safePrediction} - ${safeTitle}</p>
                            <small>${escapeHtml(item.createdAt)}</small>
                        </div>
                        <div class="history-result">
                            <strong>${escapeHtml(String(item.confidence))}%</strong>
                            <span class="${riskClass}-risk-label">${safeRisk} RISK</span>
                        </div>
                    </div>
                `;
            }).join("")}
        </div>
    `;

    const analyzedCard = document.querySelectorAll(".stat-card")[0];
    if (analyzedCard) {
        analyzedCard.querySelector("h2").textContent = String(history.length);
    }
    const reportsCard = document.querySelectorAll(".stat-card")[1];
    if (reportsCard) {
        reportsCard.querySelector("h2").textContent = String(history.length);
    }
}

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = String(value);
    return element.innerHTML;
}

if (!token) {

    alert("Please login first!");

    window.location.href = "../Authentication/auth.html";

}


// ================================
// GET CURRENT USER
// ================================

async function getCurrentUser() {

    try {

        const response = await fetch(`${API_URL}/auth/me`, {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        const data = await response.json();


        if (!response.ok) {

            localStorage.removeItem("token");

            alert("Session expired. Please login again!");

            window.location.href = "../Authentication/auth.html";

            return;

        }


        // SHOW USER NAME

        currentUserId = data.user_id;

        const savedProfile = getSavedProfile();
        currentProfile = {
            name: savedProfile.name || data.username,
            email: savedProfile.email || data.email || ""
        };
        selectedProfilePhoto = savedProfile.photo || "";
        applyProfileToDashboard();

        document.getElementById("welcomeUser").textContent =
            `Hello, ${currentProfile.name}!`;

        document.getElementById("userName").textContent =
            currentProfile.name;

        renderRecentAnalyses();


    } catch (error) {

        console.error(error);

        alert("Cannot connect to server!");

    }

}


// ================================
// LOGOUT
// ================================

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", function () {

    localStorage.removeItem("token");

    alert("Logged out successfully!");

    window.location.href = "../Authentication/auth.html";

});


// ================================
// IMAGE UPLOAD & PREDICTION
// ================================

const uploadBtn = document.getElementById("uploadBtn");
const imageInput = document.getElementById("imageInput");
const resultContainer = document.getElementById("resultContainer");


uploadBtn.addEventListener("click", function () {

    imageInput.click();

});


imageInput.addEventListener("change", async function () {

    const file = imageInput.files[0];

    if (!file) return;


    // CHECK FILE TYPE

    if (!file.type.startsWith("image/")) {

        alert("Please select a valid image!");

        return;

    }


    // CHECK FILE SIZE

    if (file.size > 5 * 1024 * 1024) {

        alert("Image size must be less than 5MB!");

        return;

    }


    // CREATE FORM DATA

    const formData = new FormData();

    formData.append("file", file);


    // BUTTON LOADING

    uploadBtn.textContent = "Analyzing...";

    uploadBtn.disabled = true;


    // HIDE OLD RESULT

    resultContainer.style.display = "none";


    try {

        const response = await fetch(

            `${API_URL}/prediction/predict`,

            {
                method: "POST",
                body: formData
            }

        );


        const data = await response.json();


        // =====================================
        // SUCCESSFUL RESPONSE
        // =====================================

        if (response.ok) {


            // INVALID / UNCERTAIN IMAGE

            if (data.valid_image === false) {

                resultContainer.innerHTML = `
                    <div class="result-card invalid-result">

                        <h2>⚠️ Unable to Analyze Image</h2>

                        <p>${data.message}</p>

                        <p class="confidence">
                            Confidence: ${(data.skin_lesion_confidence ?? data.confidence ?? "Unavailable")}%
                        </p>

                        <p>
                            Please upload a clear close-up image of a skin lesion.
                        </p>

                    </div>
                `;

                resultContainer.style.display = "block";

                return;

            }


            // =====================================
            // RISK COLOR
            // =====================================

            let riskClass = "";

            if (data.risk_level === "LOW") {

                riskClass = "low-risk";

            } else if (data.risk_level === "MEDIUM") {

                riskClass = "medium-risk";

            } else if (data.risk_level === "HIGH") {

                riskClass = "high-risk";

            }


            // =====================================
            // SHOW RESULT
            // =====================================

            resultContainer.innerHTML = `

                <div class="result-card ${riskClass}">

                    <h2>🔍 Skin Analysis Result</h2>

                    <div class="result-row">

                        <span>Prediction:</span>

                        <strong>${data.prediction}</strong>

                    </div>


                    <div class="result-row">

                        <span>Risk Level:</span>

                        <strong>${data.risk_level}</strong>

                    </div>


                    <div class="result-row">

                        <span>Confidence:</span>

                        <strong>${data.confidence}%</strong>

                    </div>


                    <hr>


                    <h3>${data.result_title}</h3>


                    <p class="recommendation">

                        ${data.recommendation}

                    </p>


                </div>

            `;


            resultContainer.style.display = "block";
            saveRecentAnalysis(data);


            // RESULT TAKES USER TO CARD

            resultContainer.scrollIntoView({

                behavior: "smooth"

            });


        } else {

            alert(data.detail || "Prediction failed!");

        }


    } catch (error) {

        console.error(error);

        alert("Cannot connect to prediction server!");

    } finally {


        // RESET BUTTON

        uploadBtn.textContent = "⇧ Upload Image";

        uploadBtn.disabled = false;

        imageInput.value = "";

    }

});


// ================================
// CALL FUNCTION
// ================================

getCurrentUser();
renderRecentAnalyses();


// ================================
// QUICK ACTIONS
// ================================

document.querySelectorAll(".quick-item").forEach((item) => {
    item.style.cursor = "pointer";
    item.addEventListener("click", () => {
        const title = item.querySelector("h3")?.textContent || "";

        if (title.includes("New Analysis")) {
            imageInput.click();
        } else if (title.includes("View History")) {
            document.querySelector(".recent-card")?.scrollIntoView({ behavior: "smooth" });
        } else if (title.includes("Edit Profile")) {
            openProfileModal();
        }
    });
});


// ================================
// PROFILE EDITOR
// ================================

document.querySelectorAll("[data-close-profile]").forEach((element) => {
    element.addEventListener("click", closeProfileModal);
});

const profilePhotoInput = document.getElementById("profilePhotoInput");
profilePhotoInput.addEventListener("change", function () {
    const file = profilePhotoInput.files[0];
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
        alert("Please select a JPG or PNG image.");
        profilePhotoInput.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Profile picture must be smaller than 2 MB.");
        profilePhotoInput.value = "";
        return;
    }

    const reader = new FileReader();
    reader.onload = function () {
        selectedProfilePhoto = reader.result;
        document.getElementById("profilePhotoPreview").innerHTML =
            `<img src="${selectedProfilePhoto}" alt="Profile picture preview">`;
    };
    reader.readAsDataURL(file);
});

document.getElementById("profileForm").addEventListener("submit", function (event) {
    event.preventDefault();

    currentProfile = {
        name: document.getElementById("profileName").value.trim(),
        email: document.getElementById("profileEmail").value.trim(),
        photo: selectedProfilePhoto
    };

    localStorage.setItem(getProfileKey(), JSON.stringify(currentProfile));
    applyProfileToDashboard();
    closeProfileModal();
    alert("Profile updated successfully!");
});

document.querySelectorAll(".nav-item").forEach((item) => {
    if (item.textContent.includes("Profile")) {
        item.addEventListener("click", function (event) {
            event.preventDefault();
            openProfileModal();
        });
    }
});