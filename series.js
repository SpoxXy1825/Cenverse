const API_KEY = "f71d3aed8bce76cf6e71f73b03ec8756";
const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";

// Fetch and render rail
async function fetchSeries(endpoint, containerId) {
  const res = await fetch(`${API}${endpoint}?api_key=${API_KEY}&language=en-US&page=1`);
  const data = await res.json();
  document.getElementById(containerId).innerHTML = data.results.map(tv => `
    <div class="movie-card" onclick="location.href='details.html?id=${tv.id}&type=tv'">
      <img src="${IMG}${tv.poster_path}" alt="${tv.name}">
      <div class="rating-badge">⭐ ${tv.vote_average.toFixed(1)}</div>
      <div class="movie-info">${tv.name}</div>
    </div>
  `).join("");
}

// Hero Banner
async function loadHero() {
  const res = await fetch(`${API}/tv/popular?api_key=${API_KEY}&language=en-US&page=1`);
  const data = await res.json();
  const show = data.results[Math.floor(Math.random() * data.results.length)];
  const hero = document.getElementById("hero");
  hero.style.backgroundImage = `url(${IMG}${show.backdrop_path})`;
  document.getElementById("hero-title").textContent = show.name;
  document.getElementById("hero-desc").textContent = show.overview.slice(0, 180) + "...";
  document.getElementById("hero-watch").onclick = () => location.href=`details.html?id=${show.id}&type=tv`;
}

// Genres
async function fetchGenreSeries(genreId, containerId) {
  const res = await fetch(`${API}/discover/tv?api_key=${API_KEY}&with_genres=${genreId}&language=en-US&page=1`);
  const data = await res.json();
  document.getElementById(containerId).innerHTML = data.results.slice(0, 10).map(tv => `
    <div class="movie-card" onclick="location.href='details.html?id=${tv.id}&type=tv'">
      <img src="${IMG}${tv.poster_path}" alt="${tv.name}">
      <div class="rating-badge">⭐ ${tv.vote_average.toFixed(1)}</div>
      <div class="movie-info">${tv.name}</div>
    </div>
  `).join("");
}

// Search
const searchInput = document.getElementById("searchInput");
const suggestions = document.getElementById("suggestions");
const clearBtn = document.getElementById("clearBtn");

searchInput.addEventListener("input", async () => {
  const query = searchInput.value.trim();
  if (!query) { suggestions.style.display = "none"; return; }
  const res = await fetch(`${API}/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
  const data = await res.json();
  suggestions.innerHTML = data.results.slice(0, 5).map(s => `<li onclick="location.href='details.html?id=${s.id}&type=tv'">${s.name}</li>`).join("");
  suggestions.style.display = "block";
});

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  suggestions.style.display = "none";
});

// Load content
loadHero();
fetchSeries("/tv/popular", "rail-popular-series");
fetchSeries("/tv/top_rated", "rail-top-series");
fetchSeries("/tv/airing_today", "rail-airing-today");
fetchSeries("/tv/on_the_air", "rail-on-the-air");

// Genres (Action & Adventure=10759, Comedy=35, Drama=18, Sci-Fi & Fantasy=10765)
fetchGenreSeries(10759, "rail-action");
fetchGenreSeries(35, "rail-comedy");
fetchGenreSeries(18, "rail-drama");
fetchGenreSeries(10765, "rail-scifi");
