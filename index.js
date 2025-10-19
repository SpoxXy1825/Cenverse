// index.js — Home page logic: hero, rails, pro search
const API_KEY = "f71d3aed8bce76cf6e71f73b03ec8756";
const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";
const BACKDROP = "https://image.tmdb.org/t/p/original";

// ---------- Utilities ----------
const $ = (q) => document.querySelector(q);
const $$ = (q) => document.querySelectorAll(q);
const fetchJSON = (url) => fetch(url).then((r) => r.json());
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

// ---------- HERO ----------
async function loadHero() {
  try {
    const res = await fetchJSON(`${API}/trending/all/day?api_key=${API_KEY}`);
    const items = (res.results || []).filter((x) => x.backdrop_path);
    if (!items.length) return;

    const pick = items[Math.floor(Math.random() * items.length)];
    const hero = $("#hero");
    hero.style.backgroundImage = `url(${BACKDROP}${pick.backdrop_path})`;
    hero.dataset.title = pick.title || pick.name || "Featured";
  } catch (e) {
    console.error("Hero error:", e);
  }
}

// ---------- RAILS ----------
function cardHTML(item, type) {
  if (!item.poster_path) return "";
  const title = item.title || item.name || "Untitled";
  const year = (item.release_date || item.first_air_date || "").slice(0, 4) || "";
  const rating = item.vote_average ? (Math.round(item.vote_average * 10) / 10).toFixed(1) : "—";
  const id = item.id;
  const mediaType = type || item.media_type || "movie";
  return `
    <article class="card" onclick="location.href='details.html?id=${id}&type=${mediaType}'" title="${title}">
      <img loading="lazy" src="${IMG}${item.poster_path}" alt="${title} poster" />
      <div class="card-overlay">
        <div class="pill type">${mediaType === "tv" ? "Series" : "Movie"}</div>
        <div class="pill rating">⭐ ${rating}</div>
        ${year ? `<div class="pill year">${year}</div>` : ""}
        <div class="hover-cta">
          <span class="play">▶</span>
          <span class="more">More Info</span>
        </div>
      </div>
      <h4 class="card-title">${title}</h4>
    </article>
  `;
}

async function loadRail(endpoint, mountId, explicitType = null, page = 1) {
  try {
    const data = await fetchJSON(`${API}${endpoint}?api_key=${API_KEY}&page=${page}`);
    const track = document.getElementById(mountId);
    const html = (data.results || [])
      .filter((x) => x.poster_path)
      .map((x) => cardHTML(x, explicitType))
      .join("");
    track.innerHTML = html || `<p class="empty">Nothing to show.</p>`;
  } catch (e) {
    console.error("Rail error:", e);
  }
}

function setupRailScrollers() {
  $$(".rail").forEach((rail) => {
    const track = rail.querySelector(".rail-track");
    const prev = rail.querySelector(".rail-btn.prev");
    const next = rail.querySelector(".rail-btn.next");
    const step = () => clamp(track.clientWidth * 0.9, 300, 1000);

    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  });
}

// ---------- PRO SEARCH ----------
let searchFilter = "multi"; // multi | movie | tv
let activeIndex = -1;

function setFilter(type) {
  searchFilter = type;
  $$(".chip").forEach((c) => {
    c.classList.toggle("active", c.dataset.filter === type);
    c.setAttribute("aria-selected", c.dataset.filter === type ? "true" : "false");
  });
  runSearch(false); // refresh suggestions if input has text
}

function clearSearch() {
  $("#searchInput").value = "";
  $("#suggestions").innerHTML = "";
  $("#clearBtn").classList.remove("show");
  activeIndex = -1;
}

function suggestionItemHTML(item) {
  const type = item.media_type || searchFilter || "movie";
  const title = item.title || item.name || "Untitled";
  const poster = item.poster_path ? `${IMG}${item.poster_path}` : "";
  return `
    <li class="suggestion" role="option" data-id="${item.id}" data-type="${type}">
      <img src="${poster}" alt="" />
      <div class="meta">
        <div class="name">${title}</div>
        <div class="sub">${type === "tv" ? "Series" : "Movie"}</div>
      </div>
    </li>
  `;
}

const debounce = (fn, ms = 250) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
};

async function runSearch(scrollIntoView = true) {
  const q = $("#searchInput").value.trim();
  const sug = $("#suggestions");
  const clear = $("#clearBtn");

  if (q.length === 0) {
    sug.innerHTML = "";
    clear.classList.remove("show");
    activeIndex = -1;
    return;
  }

  clear.classList.add("show");

  try {
    const endpoint = searchFilter === "multi" ? "multi" : searchFilter;
    const url = `${API}/search/${endpoint}?api_key=${API_KEY}&query=${encodeURIComponent(q)}&include_adult=false`;
    const data = await fetchJSON(url);
    const items = (data.results || []).filter((x) => x.poster_path).slice(0, 8);

    sug.innerHTML = items.length ? items.map(suggestionItemHTML).join("") : `<li class="no-results">No results</li>`;
    activeIndex = -1;

    // attach click handlers
    sug.querySelectorAll(".suggestion").forEach((li) => {
      li.addEventListener("click", () => {
        const id = li.dataset.id;
        const type = li.dataset.type;
        location.href = `details.html?id=${id}&type=${type}`;
      });
    });

    if (scrollIntoView) sug.scrollTop = 0;
  } catch (e) {
    console.error("Search error:", e);
  }
}

function setupSearch() {
  // filter chips
  $$(".chip").forEach((chip) => chip.addEventListener("click", () => setFilter(chip.dataset.filter)));

  // input
  const debounced = debounce(runSearch, 250);
  $("#searchInput").addEventListener("input", debounced);

  // clear
  $("#clearBtn").addEventListener("click", clearSearch);

  // keyboard nav
  $("#searchInput").addEventListener("keydown", (e) => {
    const list = Array.from($$("#suggestions .suggestion"));
    if (!list.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % list.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + list.length) % list.length;
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0) {
        list[activeIndex].click();
      } else {
        // if no suggestion selected, perform a direct search and go to first result if any
        const first = list[0];
        if (first) first.click();
      }
      return;
    } else {
      return; // other keys ignored here
    }

    list.forEach((li, i) => li.classList.toggle("active", i === activeIndex));
    if (activeIndex >= 0) list[activeIndex].scrollIntoView({ block: "nearest" });
  });

  // click outside to close suggestions
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrapper")) {
      $("#suggestions").innerHTML = "";
      activeIndex = -1;
    }
  });
}

// ---------- Init ----------
window.addEventListener("DOMContentLoaded", () => {
  loadHero();
  setupSearch();
  setupRailScrollers();

  // Load rails
  loadRail(`/trending/all/day`, "rail-trending");
  loadRail(`/movie/popular`, "rail-pop-movies", "movie");
  loadRail(`/tv/popular`, "rail-pop-tv", "tv");
  loadRail(`/movie/top_rated`, "rail-top-movies", "movie");
});
