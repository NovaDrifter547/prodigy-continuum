"use strict";

const modDefinitions = {
    WalkSpeed: {
        name: "Walk Speed",
        description: "Enables the original Walk Speed modification.",
        versions: ["1-10-0", "1-30-0", "1-50-0", "1-70-0", "2-45-0"]
    },
    FastGameSpeed: {
        name: "Fast Game Speed",
        description: "Enables the original Fast Game Speed modification.",
        versions: ["1-10-0", "1-30-0", "1-50-0", "1-70-0", "2-45-0"]
    },
    ClassicFaces: {
        name: "Classic Faces",
        description: "Restores the classic face appearance modification.",
        versions: ["1-10-0", "1-30-0", "1-50-0"]
    },
    RebalancedBattles: {
        name: "Rebalanced Battles",
        description: "Enables the original Rebalanced Battles modification.",
        versions: ["1-50-0", "1-70-0"]
    },
    ImitationTitan: {
        name: "Imitation Titan",
        description: "Enables the original Imitation Titan modification.",
        versions: ["1-70-0", "2-45-0"]
    }
};

const storageKey = "prodigyNova.mods.preferences";

const versionSelect = document.getElementById("version-select");
const modsList = document.getElementById("mods-list");
const modCount = document.getElementById("mod-count");
const launchPreview = document.getElementById("launch-preview");
const launchDescription = document.getElementById("launch-description");

let preferences = {};

function loadPreferences() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");

        if (saved && typeof saved === "object" && !Array.isArray(saved)) {
            preferences = saved;
        }
    } catch {
        preferences = {};
    }
}

function savePreferences() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch {
        launchDescription.textContent =
            "Your selections are active, but could not be saved in this session.";
    }
}

function getVersion() {
    return versionSelect.value;
}

function getAvailableMods(version) {
    return Object.entries(modDefinitions).filter(([, mod]) =>
        mod.versions.includes(version)
    );
}

function getSelectedMods(version) {
    const selected = preferences[version];

    if (!Array.isArray(selected)) return [];

    return selected.filter(id =>
        modDefinitions[id] &&
        modDefinitions[id].versions.includes(version)
    );
}

function renderMods() {
    const version = getVersion();
    const available = getAvailableMods(version);
    const selected = getSelectedMods(version);

    modsList.innerHTML = available.map(([id, mod]) => {
        const enabled = selected.includes(id);

        return `
            <article class="mod-item ${enabled ? "enabled" : ""}">
                <div class="mod-info">
                    <h3>${mod.name}</h3>
                    <p>${mod.description}</p>
                    <span class="mod-status">${enabled ? "ENABLED" : "AVAILABLE"}</span>
                </div>

                <label class="mod-toggle" aria-label="Enable ${mod.name}">
                    <input
                        type="checkbox"
                        data-mod="${id}"
                        ${enabled ? "checked" : ""}
                        aria-label="Enable ${mod.name}"
                    >
                    <span class="toggle-track"></span>
                </label>
            </article>
        `;
    }).join("");

    modCount.textContent = `${available.length} AVAILABLE`;
    updateLaunchPreview();
}

function updateLaunchPreview() {
    const version = getVersion();
    const selected = getSelectedMods(version);

    const basePath = `/oldprodigy/${version}/`;
    const launchPath = selected.length
        ? `${basePath}?${selected.join("&")}`
        : basePath;

    launchPreview.textContent = launchPath;

    launchDescription.textContent = selected.length
        ? `${selected.length} modification${selected.length === 1 ? "" : "s"} selected for version ${version.replaceAll("-", ".")}.`
        : `No modifications selected for version ${version.replaceAll("-", ".")}.`;
}

function toggleMod(id, enabled) {
    const version = getVersion();

    if (!modDefinitions[id] || !modDefinitions[id].versions.includes(version)) {
        return;
    }

    const selected = getSelectedMods(version);

    preferences[version] = enabled
        ? [...new Set([...selected, id])]
        : selected.filter(item => item !== id);

    savePreferences();
    renderMods();
}

versionSelect.addEventListener("change", renderMods);

modsList.addEventListener("change", event => {
    const input = event.target.closest("[data-mod]");
    if (!input) return;

    toggleMod(input.dataset.mod, input.checked);
});

document.getElementById("reset-version").addEventListener("click", () => {
    preferences[getVersion()] = [];
    savePreferences();
    renderMods();
});

document.getElementById("play-button").addEventListener("click", () => {
    const version = getVersion();
    const selected = getSelectedMods(version);

    const basePath = `/oldprodigy/${version}/`;
    const launchPath = selected.length
        ? `${basePath}?${selected.join("&")}`
        : basePath;

    window.location.href = launchPath;
});

loadPreferences();
renderMods();