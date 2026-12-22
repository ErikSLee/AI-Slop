const FAVORITES_KEY = "ai-slop:favorites";
const THEME_KEY = "ai-slop:theme";

let allApps = [];
let activeTag = "all";
let searchQuery = "";

const gridEl = document.getElementById("app-grid");
const tagBarEl = document.getElementById("tag-bar");
const searchEl = document.getElementById("search-input");
const emptyEl = document.getElementById("empty-state");
const resetBtn = document.getElementById("reset-filters");
const themeBtn = document.getElementById("theme-toggle");

function getFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function saveFavorites(set) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...set]));
}

function applyTheme(theme) {
  if (theme === "light" || theme === "dark") {
    document.documentElement.setAttribute("data-theme", theme);
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) applyTheme(saved);

  themeBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = current
      ? current === "dark" ? "light" : "dark"
      : prefersDark ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });
}

function renderTags() {
  const tags = new Set();
  allApps.forEach((app) => (app.tags || []).forEach((t) => tags.add(t)));
  const items = ["all", "favorites", ...[...tags].sort()];

  tagBarEl.innerHTML = "";
  items.forEach((tag) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tag-pill" + (activeTag === tag ? " active" : "");
    btn.textContent = tag === "all" ? "All" : tag === "favorites" ? "★ Favorites" : tag;
    btn.addEventListener("click", () => {
      activeTag = tag;
      renderTags();
      renderApps();
    });
    tagBarEl.appendChild(btn);
  });
}

function renderApps() {
  const favs = getFavorites();
  const q = searchQuery.trim().toLowerCase();

  const filtered = allApps
    .filter((app) => {
      if (activeTag === "favorites" && !favs.has(app.id)) return false;
      if (activeTag !== "all" && activeTag !== "favorites") {
        if (!(app.tags || []).includes(activeTag)) return false;
      }
      if (!q) return true;
      const haystack = [app.name, app.description, ...(app.tags || [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    })
    .sort((a, b) => Number(favs.has(b.id)) - Number(favs.has(a.id)));

  gridEl.innerHTML = "";
  emptyEl.hidden = filtered.length > 0;

  filtered.forEach((app) => {
    const card = document.createElement("a");
    card.className = "app-card";
    card.href = app.path;

    const top = document.createElement("div");
    top.className = "card-top";

    const icon = document.createElement("div");
    icon.className = "card-icon";
    icon.textContent = app.icon || "✨";

    const favBtn = document.createElement("button");
    favBtn.type = "button";
    favBtn.className = "fav-btn";
    const isFav = favs.has(app.id);
    favBtn.setAttribute("aria-pressed", String(isFav));
    favBtn.setAttribute("aria-label", isFav ? "Remove from favorites" : "Add to favorites");
    favBtn.textContent = isFav ? "★" : "☆";
    favBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const updated = getFavorites();
      if (updated.has(app.id)) updated.delete(app.id);
      else updated.add(app.id);
      saveFavorites(updated);
      renderApps();
    });

    top.append(icon, favBtn);

    const title = document.createElement("h2");
    title.className = "card-title";
    title.textContent = app.name;

    const desc = document.createElement("p");
    desc.className = "card-desc";
    desc.textContent = app.description;

    const tagsWrap = document.createElement("div");
    tagsWrap.className = "card-tags";
    (app.tags || []).forEach((t) => {
      const span = document.createElement("span");
      span.className = "card-tag";
      span.textContent = t;
      tagsWrap.appendChild(span);
    });

    card.append(top, title, desc, tagsWrap);
    gridEl.appendChild(card);
  });
}

async function init() {
  initTheme();

  searchEl.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderApps();
  });

  resetBtn.addEventListener("click", () => {
    activeTag = "all";
    searchQuery = "";
    searchEl.value = "";
    renderTags();
    renderApps();
  });

  try {
    const res = await fetch("./apps.json", { cache: "no-store" });
    allApps = await res.json();
  } catch (err) {
    console.error("Failed to load apps.json", err);
    allApps = [];
  }

  renderTags();
  renderApps();
}

init();
