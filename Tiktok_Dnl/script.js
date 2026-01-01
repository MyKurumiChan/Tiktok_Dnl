// TikTok Downloader
const API_URL = 'https://autistic-dl.cglib.workers.dev/api/tiktok';

// DOM
const urlInput = document.getElementById("urlInput");
const fetchBtn = document.getElementById("fetchBtn");
const loading = document.getElementById("loading");
const errorBox = document.getElementById("error");
const errorMsg = document.getElementById("errorMsg");

const videoBox = document.getElementById("videoBox");
const thumbnail = document.getElementById("thumbnail");
const videoTitle = document.getElementById("videoTitle");
const author = document.getElementById("author");
const videoId = document.getElementById("videoId");

const downloadBox = document.getElementById("downloadBox");
const downloadOptions = document.getElementById("downloadOptions");
const toast = document.getElementById("toast");

// State (GLOBAL – important)
let currentVideo = null;
let videoLinks = [];

// Init safely
document.addEventListener("DOMContentLoaded", () => {
    resetUI();
});

// Events
fetchBtn.addEventListener("click", fetchVideo);

urlInput.addEventListener("keypress", e => {
    if (e.key === "Enter") fetchVideo();
});

urlInput.addEventListener("paste", () => {
    setTimeout(() => {
        if (urlInput.value.includes("tiktok.com")) {
            fetchVideo();
        }
    }, 100);
});

// Fetch video
async function fetchVideo() {
    const url = urlInput.value.trim();

    if (!isValidUrl(url)) {
        showError("Please enter a valid TikTok URL");
        return;
    }

    resetUI();
    show(loading);

    try {
        const res = await fetch(`${API_URL}?url=${encodeURIComponent(url)}`);
        const data = await res.json();

        if (!data.success) {
            throw new Error(data.error || "Failed to fetch video");
        }

        currentVideo = data;
        videoLinks = data.links || [];

        showVideoInfo(data);
        showToast("Video loaded", "success");

    } catch (err) {
        showError(err.message);
        showToast("Fetch failed", "error");
    } finally {
        hide(loading);
    }
}

// Show video info
function showVideoInfo(data) {
    thumbnail.src = data.info?.thumbnail || "";
    thumbnail.onerror = () => {
        thumbnail.src =
            'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23ff2d55"/><text x="50" y="60" font-size="40" fill="white" text-anchor="middle">🎬</text></svg>';
    };

    videoTitle.textContent = data.info?.title || "TikTok Video";
    author.textContent = `@${data.info?.author || "unknown"}`;
    videoId.textContent = data.videoId ? `#${data.videoId.slice(-6)}` : "";

    showDownloadOptions();
    show(videoBox);
    show(downloadBox);
}

// Download options
function showDownloadOptions() {
    downloadOptions.innerHTML = "";

    const videos = videoLinks.filter(v => v.type === "video");
    if (!videos.length) {
        downloadOptions.innerHTML = "<p>No video links found</p>";
        return;
    }

    const labels = [
        { t: "Quality 1", d: "HD Quality", c: "" },
        { t: "Quality 2", d: "HD+ Quality", c: "best" },
        { t: "Quality 3", d: "Low Quality", c: "low" }
    ];

    videos.slice(0, 3).forEach((link, i) => {
        const btn = document.createElement("button");
        btn.className = `dl-btn ${labels[i].c}`;
        btn.innerHTML = `
            ${labels[i].t}
            <div class="dl-meta">${labels[i].d}</div>
        `;
        btn.onclick = () => downloadVideo(link, i + 1);
        downloadOptions.appendChild(btn);
    });
}

// Download
function downloadVideo(link, q) {
    if (!currentVideo) return;

    const name = `tiktok_${currentVideo.videoId}_${q}.mp4`;
    const a = document.createElement("a");
    a.href = link.url;
    a.download = name;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    showToast("Download started", "success");
}

// Utils
function resetUI() {
    hide(loading);
    hide(errorBox);
    hide(videoBox);
    hide(downloadBox);
}

function show(el) { el.classList.remove("hidden"); }
function hide(el) { el.classList.add("hidden"); }

function showError(msg) {
    errorMsg.textContent = msg;
    show(errorBox);
}

function showToast(message, type = "info") {
    if (!toast) return; // 🔥 prevents error
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => toast.classList.remove("show"), 3000);
}


function isValidUrl(url) {
    return url.includes("tiktok.com");
}
