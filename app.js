const sourceSections = (window.FUNKIN_RESOURCES || []).filter((section) => section.name !== "Contents");

const categoryIcons = {
  Animation: "AN",
  Composing: "CO",
  Programming: "PR",
  Art: "AR",
  Charting: "CH",
  Modding: "MO",
};

const categories = sourceSections.map((section) => section.name);
const resources = sourceSections.flatMap((section) =>
  [
    ...section.items.map((item) => ({ ...item, category: section.name, subgroup: "General" })),
    ...Object.entries(section.subgroups).flatMap(([subgroup, items]) =>
      items.map((item) => ({ ...item, category: section.name, subgroup }))
    ),
  ]
);

const nav = document.querySelector("#nav");
const cards = document.querySelector("#cards");
const sectionTitle = document.querySelector("#sectionTitle");
const resultCount = document.querySelector("#resultCount");
const searchInput = document.querySelector("#searchInput");
const activeFilters = document.querySelector("#activeFilters");
const randomButton = document.querySelector("#randomButton");
const sidebar = document.querySelector(".sidebar");
const menuButton = document.querySelector("#menuButton");

let activeCategory = "All";

function renderNav() {
  nav.innerHTML = [
    ["All", "All resources"],
    ...categories.map((category) => [category, category]),
  ].map(([name, label]) => `
    <button class="nav-button ${name === activeCategory ? "active" : ""}" type="button" data-category="${name}">
      <span class="nav-dot"></span>
      <span>${label}</span>
    </button>
  `).join("");
}

function getFilteredResources() {
  const query = searchInput.value.trim().toLowerCase();
  return resources.filter((resource) => {
    const categoryMatch = activeCategory === "All" || resource.category === activeCategory;
    const haystack = `${resource.title} ${resource.description} ${resource.subgroup} ${resource.category}`.toLowerCase();
    return categoryMatch && (!query || haystack.includes(query));
  });
}

function renderCards() {
  const filtered = getFilteredResources();
  sectionTitle.textContent = activeCategory === "All" ? "All resources" : activeCategory;
  resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "resource" : "resources"}`;

  activeFilters.innerHTML = [
    ["All", "All"],
    ...categories.map((category) => [category, category]),
  ].map(([name, label]) => `
    <button class="filter-chip ${name === activeCategory ? "active" : ""}" type="button" data-category="${name}">
      ${label}
    </button>
  `).join("");

  if (!filtered.length) {
    cards.innerHTML = `<div class="empty-state"><div><strong>No resources found.</strong><br/>Try another search or category.</div></div>`;
    return;
  }

  cards.innerHTML = filtered.map((resource, index) => `
    <article class="card" data-index="${index}" data-category="${resource.category}" tabindex="0" role="button" aria-label="Open ${resource.title}">
      <div class="card-top">
        <span class="card-category">${categoryIcons[resource.category] || "FN"} / ${resource.category}</span>
        <span class="card-arrow">↗</span>
      </div>
      <h3>${escapeHtml(resource.title)}</h3>
      <p>${escapeHtml(resource.description || "Community-curated Friday Night Funkin' resource.")}</p>
      <div class="card-subgroup">${escapeHtml(resource.subgroup)}</div>
    </article>
  `).join("");
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function setCategory(category) {
  activeCategory = category;
  renderNav();
  renderCards();
  sidebar.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  document.querySelector(".library").scrollIntoView({ behavior: "smooth", block: "start" });
}

function openResource(resource) {
  const dialog = document.querySelector("#resourceDialog");
  document.querySelector("#dialogCategory").textContent = `${resource.category} / ${resource.subgroup}`;
  document.querySelector("#dialogTitle").textContent = resource.title;
  document.querySelector("#dialogDescription").textContent =
    resource.description || "Community-curated Friday Night Funkin' resource.";
  document.querySelector("#dialogLink").href = resource.url;
  dialog.showModal();
}

nav.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (button) setCategory(button.dataset.category);
});

activeFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (button) setCategory(button.dataset.category);
});

cards.addEventListener("click", (event) => {
  const card = event.target.closest(".card");
  if (!card) return;
  const filtered = getFilteredResources();
  openResource(filtered[Number(card.dataset.index)]);
});

cards.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const card = event.target.closest(".card");
  if (!card) return;
  event.preventDefault();
  const filtered = getFilteredResources();
  openResource(filtered[Number(card.dataset.index)]);
});

searchInput.addEventListener("input", renderCards);

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== searchInput) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && document.activeElement === searchInput) {
    searchInput.value = "";
    renderCards();
  }
});

randomButton.addEventListener("click", () => {
  const pool = getFilteredResources();
  if (!pool.length) return;
  openResource(pool[Math.floor(Math.random() * pool.length)]);
});

menuButton.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.querySelector("#dialogClose").addEventListener("click", () => {
  document.querySelector("#resourceDialog").close();
});

document.querySelector("#resourceDialog").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

renderNav();
renderCards();
