// details.js — Movie/Series details
const API_KEY = "f71d3aed8bce76cf6e71f73b03ec8756";
const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";

// Parse URL params
const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const type = params.get("type") || "movie";

// Elements
const poster = document.getElementById("poster");
const titleEl = document.getElementById("title");
const releaseEl = document.getElementById("release");
const ratingEl = document.getElementById("rating");
const overviewEl = document.getElementById("overview");
const watchBtn = document.getElementById("watchBtn");
const trailerFrame = document.getElementById("trailerFrame");
const similarList = document.getElementById("similarList");

// ---------- Load Details ----------
async function loadDetails() {
  try {
    const res = await fetch(`${API}/${type}/${id}?api_key=${API_KEY}`);
    const data = await res.json();

    poster.src = data.poster_path ? IMG + data.poster_path : "placeholder.png";
    titleEl.textContent = data.title || data.name;
    releaseEl.textContent = `Release: ${data.release_date || data.first_air_date || "N/A"}`;
    ratingEl.textContent = `Rating: ⭐ ${data.vote_average.toFixed(1)}/10`;
    overviewEl.textContent = data.overview || "No description available.";

    // Watch button → go to watch page
    watchBtn.onclick = () => {
      window.location.href = `watch.html?id=${id}&type=${type}`;
    };

    loadTrailer();
    loadSimilar();
  } catch (err) {
    console.error("Error loading details:", err);
  }
}

// ---------- Load Trailer ----------
async function loadTrailer() {
  const res = await fetch(`${API}/${type}/${id}/videos?api_key=${API_KEY}`);
  const data = await res.json();
  const trailers = (data.results || []).filter(v => v.type === "Trailer" && v.site === "YouTube");

  if (trailers.length) {
    const key = trailers[0].key;
    trailerFrame.src = `https://www.youtube.com/embed/${key}?autoplay=0&mute=0`;
  } else {
    trailerFrame.outerHTML = "<p>No trailer available.</p>";
  }
}

// ---------- Load Similar ----------
async function loadSimilar() {
  const res = await fetch(`${API}/${type}/${id}/similar?api_key=${API_KEY}`);
  const data = await res.json();
  const items = data.results || [];

  similarList.innerHTML = items.map(item => `
    <div class="card" onclick="location.href='details.html?id=${item.id}&type=${type}'">
      <img src="${item.poster_path ? IMG + item.poster_path : "placeholder.png"}" alt="${item.title || item.name}" />
      <h3>${item.title || item.name}</h3>
    </div>
  `).join("");
}

// Init
window.addEventListener("DOMContentLoaded", loadDetails);
