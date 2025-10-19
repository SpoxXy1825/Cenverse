const API_KEY = "f71d3aed8bce76cf6e71f73b03ec8756";
const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";

// Fetch and render rail
async function fetchMovies(endpoint, containerId) {
  const res = await fetch(`${API}${endpoint}?api_key=${API_KEY}&language=en-US&page=1`);
  const data = await res.json();
  document.getElementById(containerId).innerHTML = data.results.map(movie => `
    <div class="movie-card" onclick="location.href='details.html?id=${movie.id}&type=movie'">
      <img src="${IMG}${movie.poster_path}" alt="${movie.title}">
      <div class="rating-badge">⭐ ${movie.vote_average.toFixed(1)}</div>
      <div class="movie-info">${movie.title}</div>
    </div>
  `).join("");
}

// Hero Banner
async function loadHero() {
  const res = await fetch(`${API}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`);
  const data = await res.json();
  const movie = data.results[Math.floor(Math.random() * data.results.length)];
  const hero = document.getElementById("hero");
  hero.style.backgroundImage = `url(${IMG}${movie.backdrop_path})`;
  document.getElementById("hero-title").textContent = movie.title;
  document.getElementById("hero-desc").textContent = movie.overview.slice(0, 180) + "...";
  document.getElementById("hero-watch").onclick = () => location.href=`details.html?id=${movie.id}&type=movie`;
}

// Genres
async function fetchGenreMovies(genreId, containerId) {
  const res = await fetch(`${API}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&language=en-US&page=1`);
  const data = await res.json();
  document.getElementById(containerId).innerHTML = data.results.slice(0, 10).map(movie => `
    <div class="movie-card" onclick="location.href='details.html?id=${movie.id}&type=movie'">
      <img src="${IMG}${movie.poster_path}" alt="${movie.title}">
      <div class="rating-badge">⭐ ${movie.vote_average.toFixed(1)}</div>
      <div class="movie-info">${movie.title}</div>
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
  const res = await fetch(`${API}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
  const data = await res.json();
  suggestions.innerHTML = data.results.slice(0, 5).map(m => `<li onclick="location.href='details.html?id=${m.id}&type=movie'">${m.title}</li>`).join("");
  suggestions.style.display = "block";
});

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  suggestions.style.display = "none";
});

// Load content
loadHero();
fetchMovies("/movie/popular", "rail-popular-movies");
fetchMovies("/movie/top_rated", "rail-top-movies");
fetchMovies("/movie/now_playing", "rail-now-movies");
fetchMovies("/movie/upcoming", "rail-upcoming-movies");

// Genres (Action=28, Comedy=35, Horror=27, Sci-Fi=878)
fetchGenreMovies(28, "rail-action");
fetchGenreMovies(35, "rail-comedy");
fetchGenreMovies(27, "rail-horror");
fetchGenreMovies(878, "rail-scifi");