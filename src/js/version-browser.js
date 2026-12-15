"use strict";

const versions = [
    "1-10-0", "1-11-0", "1-16-5", "1-17-0", "1-18-2",
    "1-22-1", "1-24-0", "1-30-0", "1-35-2", "1-37-0",
    "1-39-0", "1-46-2", "1-50-0", "1-51-0", "1-60-0",
    "1-70-0", "1-80-0", "1-90-0",
    "2-6-0", "2-20-0", "2-30-0", "2-45-0",
    "3-15-3"
];

const featured = [
    {
        version: "3-15-3",
        label: "BETA",
        kind: "beta",
        description: "The newest 3.x version in this collection."
    },
    {
        version: "2-45-0",
        label: "LATEST V2",
        kind: "latest",
        description: "The latest available version from the v2 collection."
    },
    {
        version: "1-90-0",
        label: "LATEST V1",
        kind: "",
        description: "The latest available version from the v1 collection."
    }
];

const pinStorageKey = "oldProdigyDesktop.pinnedVersions";
let pinned = [];

try {
    const saved = JSON.parse(localStorage.getItem(pinStorageKey) || "[]");

    if (Array.isArray(saved)) {
        pinned = saved.filter(version => versions.includes(version));
    }
} catch {
    pinned = [];
}

const featuredGrid = document.getElementById("featured-grid");
const versionGrid = document.getElementById("version-grid");
const searchInput = document.getElementById("search-input");
const emptyState = document.getElementById("empty-state");
const versionCount = document.getElementById("version-count");
const filters = document.getElementById("filters");

let activeFilter = "all";

function displayVersion(version) {
    return version.replaceAll("-", ".");
}

function pinButton(version) {
    const isPinned = pinned.includes(version);

    return `
        <button class="pin-button ${isPinned ? "pinned" : ""}"
            data-pin="${version}"
            aria-label="${isPinned ? "Unpin" : "Pin"} version ${displayVersion(version)}"
            aria-pressed="${isPinned}"
            title="${isPinned ? "Unpin version" : "Pin version"}">
            ${isPinned ? "★" : "☆"}
        </button>
    `;
}

function launchButton(version) {
    return `<button class="launch-button" data-launch="${version}">Play version</button>`;
}

function renderFeatured() {
    featuredGrid.innerHTML = featured.map(item => `
        <article class="featured-row ${item.kind}">
            <div class="featured-version">${displayVersion(item.version)}</div>
            <div class="featured-info">
                <span class="tag ${item.kind}">${item.label}</span>
                <p class="featured-description">${item.description}</p>
            </div>
            <div class="row-actions">
                ${launchButton(item.version)}
                ${pinButton(item.version)}
            </div>
        </article>
    `).join("");
}

function renderVersions() {
    const query = searchInput.value.trim().toLowerCase();

    const filtered = versions.filter(version => {
        const generation = version.split("-")[0];
        const matchesSearch = displayVersion(version).includes(query);

        const matchesFilter =
            activeFilter === "all" ||
            (activeFilter === "pinned" && pinned.includes(version)) ||
            generation === activeFilter;

        return matchesSearch && matchesFilter;
    });

    versionGrid.innerHTML = filtered.map(version => {
        const generation = version.split("-")[0];

        return `
            <article class="version-row">
                <div class="version-number">${displayVersion(version)}</div>
                <div class="version-generation">Generation ${generation}</div>
                <div class="row-actions">
                    ${launchButton(version)}
                    ${pinButton(version)}
                </div>
            </article>
        `;
    }).join("");

    versionCount.textContent = `${filtered.length} / ${versions.length} VERSIONS`;
    emptyState.hidden = filtered.length !== 0;
}

function savePins() {
    try {
        localStorage.setItem(pinStorageKey, JSON.stringify(pinned));
    } catch (error) {
        console.error("Unable to save pinned versions:", error);
    }
}

function togglePin(version) {
    if (!versions.includes(version)) return;

    if (pinned.includes(version)) {
        pinned = pinned.filter(item => item !== version);
    } else {
        pinned.push(version);
    }

    savePins();
    renderFeatured();
    renderVersions();
}

function launchVersion(version) {
    if (!versions.includes(version)) return;

    window.location.href = `/oldprodigy/${version}/`;
}

document.addEventListener("click", event => {
    const launch = event.target.closest("[data-launch]");
    const pin = event.target.closest("[data-pin]");

    if (launch) {
        launchVersion(launch.dataset.launch);
        return;
    }

    if (pin) {
        togglePin(pin.dataset.pin);
    }
});

filters.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;

    activeFilter = button.dataset.filter;

    filters.querySelectorAll(".filter").forEach(filter => {
        const selected = filter === button;
        filter.classList.toggle("active", selected);
        filter.setAttribute("aria-pressed", String(selected));
    });

    renderVersions();
});

searchInput.addEventListener("input", renderVersions);

renderFeatured();
renderVersions();