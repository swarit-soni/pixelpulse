const API_BASE = "https://api.tvmaze.com/search/shows";

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const resultsContainer = document.getElementById("results");

function stripHtml(html) {
  if (!html) return "No summary available.";
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.body.textContent || "No summary available.";
}

function createShowCard(item) {
  const show = item.show;
  const card = document.createElement("article");
  card.className = "card";

  if (show.image && show.image.medium) {
    const img = document.createElement("img");
    img.className = "card-poster";
    img.src = show.image.medium;
    img.alt = `${show.name} poster`;
    img.loading = "lazy";
    card.appendChild(img);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "card-poster card-poster--placeholder";
    placeholder.textContent = "No Image";
    card.appendChild(placeholder);
  }

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h2");
  title.className = "card-title";
  title.textContent = show.name;

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const genres = document.createElement("span");
  genres.textContent = show.genres && show.genres.length > 0 ? show.genres.slice(0, 2).join(", ") : "Uncategorized";

  const rating = document.createElement("span");
  rating.className = "card-rating";
  rating.textContent = show.rating && show.rating.average ? `★ ${show.rating.average}` : "NR";

  meta.appendChild(genres);
  meta.appendChild(rating);

  const summary = document.createElement("p");
  summary.className = "card-summary";
  summary.textContent = stripHtml(show.summary);

  body.appendChild(title);
  body.appendChild(meta);
  body.appendChild(summary);
  card.appendChild(body);

  return card;
}

function renderResults(items) {
  resultsContainer.innerHTML = "";
  const fragment = document.createDocumentFragment();
  items.forEach((item) => {
    fragment.appendChild(createShowCard(item));
  });
  resultsContainer.appendChild(fragment);
}

async function fetchShows(query) {
  const url = `${API_BASE}?q=${encodeURIComponent(query)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;

  const items = await fetchShows(query);
  renderResults(items);
});
