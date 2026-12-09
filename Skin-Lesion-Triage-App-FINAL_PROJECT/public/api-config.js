const isLocalFrontend = ["localhost", "127.0.0.1"].includes(window.location.hostname);

window.SKINTRIAGE_API_URL = isLocalFrontend
    ? "http://127.0.0.1:8000"
    : "https://skin-lesion-triage-api.onrender.com";
