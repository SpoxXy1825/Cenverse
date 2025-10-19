const API_KEY = "f71d3aed8bce76cf6e71f73b03ec8756";
const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";

// Typing Effect
const typingText = document.getElementById("typingText");
const message = "Your Gateway to Movies & Series";
let i = 0;
function typeWriter() {
  if (i < message.length) {
    typingText.textContent += message.charAt(i);
    i++;
    setTimeout(typeWriter, 100);
  }
}
typeWriter();

// Background Trailer
async function loadTrailer() {
  try {
    const res = await fetch(`${API}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`);
    const data = await res.json();
    const randomMovie = data.results[Math.floor(Math.random() * data.results.length)];

    const res2 = await fetch(`${API}/movie/${randomMovie.id}/videos?api_key=${API_KEY}&language=en-US`);
    const vids = await res2.json();
    const trailer = vids.results.find(v => v.type === "Trailer" && v.site === "YouTube");

    const bgVideo = document.getElementById("bgVideo");
    if (trailer) {
      bgVideo.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=1&loop=1&playlist=${trailer.key}&controls=0&modestbranding=1&showinfo=0`;
    } else {
      bgVideo.remove();
      document.querySelector(".video-bg").style.backgroundImage =
        `url(${IMG}${randomMovie.backdrop_path})`;
    }
  } catch (err) {
    console.error("Error loading trailer:", err);
    document.querySelector(".video-bg").style.background = "#000";
  }
}

// Trending Carousel
async function loadTrending() {
  try {
    const res = await fetch(`${API}/trending/movie/week?api_key=${API_KEY}`);
    const data = await res.json();

    const carousel = document.getElementById("trendingCarousel");

    // Duplicate list for infinite scroll illusion
    const movies = [...data.results.slice(0, 10), ...data.results.slice(0, 10)];

    carousel.innerHTML = movies.map(
      movie => `
        <div class="carousel-card" onclick="window.location.href='details.html?id=${movie.id}&type=movie'">
          <img src="${IMG}${movie.poster_path}" alt="${movie.title}">
          <p>${movie.title}</p>
        </div>
      `
    ).join("");

    startAutoScroll(carousel);
  } catch (err) {
    console.error("Error loading trending:", err);
  }
}

// Autoplay scroll function
function startAutoScroll(carousel) {
  let scrollAmount = 0;
  const speed = 1; // pixels per frame
  const maxScroll = carousel.scrollWidth / 2; // reset at half (since duplicated)

  function scrollStep() {
    if (scrollAmount >= maxScroll) {
      carousel.scrollLeft = 0;
      scrollAmount = 0;
    } else {
      carousel.scrollLeft += speed;
      scrollAmount += speed;
    }
    requestAnimationFrame(scrollStep);
  }

  scrollStep();

  // Pause on hover
  carousel.addEventListener("mouseenter", () => {
    speed = 0;
  });
  carousel.addEventListener("mouseleave", () => {
    speed = 1;
  });
}

loadTrailer();
loadTrending();