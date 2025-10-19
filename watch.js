// watch.js — with Seasons + Episodes + Autoplay
const API_KEY = "f71d3aed8bce76cf6e71f73b03ec8756";
const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w300";

// Params
const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const type = params.get("type") || "movie";

// Elements
const frame = document.getElementById("playerFrame");
const titleEl = document.getElementById("mediaTitle");
const infoEl = document.getElementById("mediaInfo");
const overviewEl = document.getElementById("mediaOverview");
const seasonsSection = document.getElementById("seasonsSection");
const seasonsDropdown = document.getElementById("seasonsDropdown");
const episodesSection = document.getElementById("episodesSection");
const episodesList = document.getElementById("episodesList");
const upNextBox = document.getElementById("upNext");
const upNextTitle = document.getElementById("upNextTitle");
const playNowBtn = document.getElementById("playNowBtn");
const countdownEl = document.getElementById("countdown");

// Embed URLs
const getMovieSrc = (id) => `https://vidsrc.cc/v2/embed/movie/${id}`;
const getSeriesSrc = (id, s, e) => `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`;

// State
let currentSeason = 1;
let currentEpisode = 1;
let episodesCache = [];
let countdownTimer;

// ---------- Init ----------
async function loadPlayer() {
  if (type === "movie") {
    frame.src = getMovieSrc(id);
    loadMovieMeta();
  } else {
    loadSeriesMeta();
  }
}

// ---------- Load Movie ----------
async function loadMovieMeta() {
  const res = await fetch(`${API}/movie/${id}?api_key=${API_KEY}`);
  const data = await res.json();
  titleEl.textContent = data.title;
  infoEl.textContent = `Release: ${data.release_date} | ⭐ ${data.vote_average.toFixed(1)}`;
  overviewEl.textContent = data.overview || "No description available.";
}

// ---------- Load Series ----------
async function loadSeriesMeta() {
  const res = await fetch(`${API}/tv/${id}?api_key=${API_KEY}`);
  const data = await res.json();

  titleEl.textContent = data.name;
  infoEl.textContent = `First Air: ${data.first_air_date} | ⭐ ${data.vote_average.toFixed(1)}`;
  overviewEl.textContent = data.overview || "No description available.";

  // Populate seasons dropdown
  seasonsDropdown.innerHTML = data.seasons.map(
    (s) => `<option value="${s.season_number}">Season ${s.season_number}</option>`
  ).join("");
  seasonsSection.classList.remove("hidden");

  seasonsDropdown.addEventListener("change", (e) => {
    currentSeason = parseInt(e.target.value);
    loadEpisodes(currentSeason, true);
  });

  // Load first season
  loadEpisodes(currentSeason, true);
}

// ---------- Load Episodes ----------
async function loadEpisodes(seasonNum, autoplayFirst = false) {
  const res = await fetch(`${API}/tv/${id}/season/${seasonNum}?api_key=${API_KEY}`);
  const data = await res.json();
  episodesCache = data.episodes || [];
  episodesList.innerHTML = episodesCache.map(
    (ep) => `
      <div class="episode-card" onclick="playEpisode(${seasonNum}, ${ep.episode_number})">
        <img src="${ep.still_path ? IMG + ep.still_path : 'placeholder.png'}" alt="Ep ${ep.episode_number}">
        <div class="ep-info">
          <h3>Ep ${ep.episode_number}: ${ep.name}</h3>
          <p>${ep.overview ? ep.overview.slice(0, 100) + "..." : "No description."}</p>
        </div>
      </div>
    `
  ).join("");
  episodesSection.classList.remove("hidden");

  if (autoplayFirst && episodesCache.length) {
    playEpisode(seasonNum, 1);
  }
}

// ---------- Play Episode ----------
function playEpisode(season, episode) {
  currentSeason = season;
  currentEpisode = episode;
  frame.src = getSeriesSrc(id, season, episode);

  // Reset autoplay
  clearTimeout(countdownTimer);
  upNextBox.classList.add("hidden");

  // Simulate episode end after 5 min (demo) — in real embed, need `onended` event
  setTimeout(() => triggerUpNext(), 5 * 60 * 1000);
}

// ---------- Up Next ----------
function triggerUpNext() {
  const nextEp = episodesCache.find((ep) => ep.episode_number === currentEpisode + 1);
  if (!nextEp) return;

  upNextTitle.textContent = `Ep ${nextEp.episode_number}: ${nextEp.name}`;
  upNextBox.classList.remove("hidden");

  let countdown = 10;
  countdownEl.textContent = `(${countdown})`;
  countdownTimer = setInterval(() => {
    countdown--;
    countdownEl.textContent = `(${countdown})`;
    if (countdown <= 0) {
      clearInterval(countdownTimer);
      playEpisode(currentSeason, nextEp.episode_number);
      upNextBox.classList.add("hidden");
    }
  }, 1000);

  playNowBtn.onclick = () => {
    clearInterval(countdownTimer);
    playEpisode(currentSeason, nextEp.episode_number);
    upNextBox.classList.add("hidden");
  };
}

loadPlayer();