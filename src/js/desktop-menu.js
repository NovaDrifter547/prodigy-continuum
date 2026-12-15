"use strict";

const settingsModal = document.getElementById("settings-modal");
const creditsModal = document.getElementById("credits-modal");

const backgroundButtons = document.querySelectorAll("[data-background]");
const animationsToggle = document.getElementById("animations-toggle");
const settingsStatus = document.getElementById("settings-status");

const settingsStorageKey = "prodigyNova.settings";

const defaultSettings = {
    background: "midnight",
    animations: true
};

let settings = { ...defaultSettings };

function loadSettings() {
    try {
        const saved = JSON.parse(localStorage.getItem(settingsStorageKey) || "{}");

        if (saved && typeof saved === "object") {
            settings = {
                background: ["midnight", "nebula", "ocean", "dusk"].includes(saved.background)
                    ? saved.background
                    : defaultSettings.background,
                animations: typeof saved.animations === "boolean"
                    ? saved.animations
                    : defaultSettings.animations
            };
        }
    } catch {
        settings = { ...defaultSettings };
    }

    applySettings();
}

function saveSettings() {
    try {
        localStorage.setItem(settingsStorageKey, JSON.stringify(settings));
        settingsStatus.textContent = "Preferences saved automatically.";
    } catch {
        settingsStatus.textContent = "Unable to save preferences in this session.";
    }
}

function applySettings() {
    document.body.dataset.background = settings.background;
    document.body.classList.toggle("no-animations", !settings.animations);

    animationsToggle.checked = settings.animations;

    backgroundButtons.forEach(button => {
        const selected = button.dataset.background === settings.background;
        button.classList.toggle("active", selected);
        button.setAttribute("aria-pressed", String(selected));
    });
}

function setBackground(background) {
    if (!["midnight", "nebula", "ocean", "dusk"].includes(background)) return;

    settings.background = background;
    applySettings();
    saveSettings();
}

function openModal(modal) {
    modal.hidden = false;
}

function closeModal(modal) {
    modal.hidden = true;
}

document.getElementById("play-button").addEventListener("click", () => {
    window.location.href = "./library.html";
});

document.getElementById("classic-button").addEventListener("click", () => {
    window.location.href = "/oldprodigy/select/";
});

document.getElementById("settings-button").addEventListener("click", () => {
    openModal(settingsModal);
});

document.getElementById("appearance-button").addEventListener("click", () => {
    openModal(settingsModal);
});

document.getElementById("close-settings").addEventListener("click", () => {
    closeModal(settingsModal);
});

document.getElementById("credits-button").addEventListener("click", () => {
    openModal(creditsModal);
});

document.getElementById("close-credits").addEventListener("click", () => {
    closeModal(creditsModal);
});

settingsModal.addEventListener("click", event => {
    if (event.target === settingsModal) closeModal(settingsModal);
});

creditsModal.addEventListener("click", event => {
    if (event.target === creditsModal) closeModal(creditsModal);
});

backgroundButtons.forEach(button => {
    button.addEventListener("click", () => {
        setBackground(button.dataset.background);
    });
});

animationsToggle.addEventListener("change", () => {
    settings.animations = animationsToggle.checked;
    applySettings();
    saveSettings();
});

document.getElementById("reset-settings").addEventListener("click", () => {
    settings = { ...defaultSettings };
    applySettings();
    saveSettings();
    settingsStatus.textContent = "Default preferences restored.";
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeModal(settingsModal);
        closeModal(creditsModal);
    }
});

loadSettings();