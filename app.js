const API_BASE = "https://api.tvmaze.com/search/shows";

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const statusContainer = document.getElementById("status-container");
const resultsContainer = document.getElementById("results");

let lastQuery = "";

function stripHtml(html) {
  if (!html) return "No summary available.";
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.body.textContent || "No summary available.";
}

function setLoading(isLoading) {
  searchBtn.disabled = isLoading;
  searchBtn.textContent = isLoading ? "Searching..." : "Search";
  if (isLoading) {
    resultsContainer.innerHTML = "";
    statusContainer.innerHTML = `
      <div class="state-box" role="status">
        <div class="spinner" aria-hidden="true"></div>
        <p class="state-title">Searching TVMaze...</p>
        <p class="state-message">Fetching matching shows for you.</p>
      </div>
    `;
  }
}

function renderEmptyState(query) {
  statusContainer.innerHTML = "";
  const box = document.createElement("div");
  box.className = "state-box";

  const title = document.createElement("p");
  title.className = "state-title";
  title.textContent = "No results found";

  const msg = document.createElement("p");
  msg.className = "state-message";
  msg.textContent = `No shows matched "${query}". Try a different title.`;

  box.appendChild(title);
  box.appendChild(msg);
  statusContainer.appendChild(box);
}

function renderErrorState(message) {
  statusContainer.innerHTML = "";
  const box = document.createElement("div");
  box.className = "state-box state-box--error";
  box.setAttribute("role", "alert");

  const title = document.createElement("p");
  title.className = "state-title";
  title.textContent = "Something went wrong";

  const msg = document.createElement("p");
  msg.className = "state-message";
  msg.textContent = message || "Unable to reach the server. Please check your connection and try again.";

  const retryBtn = document.createElement("button");
  retryBtn.type = "button";
  retryBtn.className = "retry-btn";
  retryBtn.textContent = "Retry";
  retryBtn.addEventListener("click", () => {
    if (lastQuery) {
      performSearch(lastQuery);
    }
  });

  box.appendChild(title);
  box.appendChild(msg);
  box.appendChild(retryBtn);
  statusContainer.appendChild(box);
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
  statusContainer.innerHTML = "";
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

async function performSearch(query) {
  lastQuery = query;
  setLoading(true);
  try {
    const items = await fetchShows(query);
    if (!Array.isArray(items) || items.length === 0) {
      renderEmptyState(query);
      return;
    }
    renderResults(items);
  } catch (error) {
    renderErrorState(error.message);
  } finally {
    setLoading(false);
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;
  performSearch(query);
});
