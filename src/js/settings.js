"use strict";

(function () {
    const storageKey = "prodigyNova.settings";
    const defaults = {
        background: "midnight",
        animations: true,
        controlBarEnabled: true,
        controlShortcutEnabled: true
    };
    const allowed = ["midnight", "nebula", "ocean", "dusk"];

    const status = document.getElementById("settings-status");
    const animationToggle = document.getElementById("animations-toggle");
    const backgroundButtons = document.querySelectorAll("[data-background]");
    const controlEnabledToggle = document.getElementById("control-bar-enabled");
    const controlShortcutToggle = document.getElementById("control-shortcut-enabled");
    const controlOpenButton = document.getElementById("control-bar-open");
    const controlStatus = document.getElementById("control-bar-status");

    let settings = { ...defaults };

    function load() {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
            settings = {
                background: saved && allowed.includes(saved.background) ? saved.background : defaults.background,
                animations: saved && typeof saved.animations === "boolean" ? saved.animations : defaults.animations,
                controlBarEnabled: saved && typeof saved.controlBarEnabled === "boolean" ? saved.controlBarEnabled : defaults.controlBarEnabled,
                controlShortcutEnabled: saved && typeof saved.controlShortcutEnabled === "boolean" ? saved.controlShortcutEnabled : defaults.controlShortcutEnabled
            };
        } catch {
            settings = { ...defaults };
        }
        apply();
    }

    function save(message) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(settings));
            if (status) status.textContent = message || "Preferences saved automatically.";
            if (controlStatus) controlStatus.textContent = "Control Bar settings saved.";
        } catch {
            if (status) status.textContent = "Unable to save preferences in this session.";
            if (controlStatus) controlStatus.textContent = "Unable to save Control Bar settings.";
        }
        if (window.ContinuumControlBar) window.ContinuumControlBar.refresh();
    }

    function apply() {
        document.body.dataset.background = settings.background;
        document.body.classList.toggle("no-animations", !settings.animations);
        if (animationToggle) animationToggle.checked = settings.animations;
        if (controlEnabledToggle) controlEnabledToggle.checked = settings.controlBarEnabled;
        if (controlShortcutToggle) controlShortcutToggle.checked = settings.controlShortcutEnabled;

        backgroundButtons.forEach(button => {
            const selected = button.dataset.background === settings.background;
            button.classList.toggle("active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });

        if (controlOpenButton) controlOpenButton.disabled = !settings.controlBarEnabled;
        if (controlStatus) {
            controlStatus.textContent = settings.controlBarEnabled
                ? (settings.controlShortcutEnabled ? "Enabled. Use the Controls button or ` key." : "Enabled. Use the Controls button to open it.")
                : "Disabled. Turn it back on here to use the toolbar.";
        }
    }

    backgroundButtons.forEach(button => {
        button.addEventListener("click", () => {
            if (!allowed.includes(button.dataset.background)) return;
            settings.background = button.dataset.background;
            apply();
            save();
        });
    });

    if (animationToggle) {
        animationToggle.addEventListener("change", () => {
            settings.animations = animationToggle.checked;
            apply();
            save();
        });
    }

    if (controlEnabledToggle) {
        controlEnabledToggle.addEventListener("change", () => {
            settings.controlBarEnabled = controlEnabledToggle.checked;
            apply();
            save();
        });
    }

    if (controlShortcutToggle) {
        controlShortcutToggle.addEventListener("change", () => {
            settings.controlShortcutEnabled = controlShortcutToggle.checked;
            apply();
            save();
        });
    }

    if (controlOpenButton) {
        controlOpenButton.addEventListener("click", () => {
            if (!settings.controlBarEnabled) return;
            if (window.ContinuumControlBar) {
                window.ContinuumControlBar.open();
                if (controlStatus) controlStatus.textContent = "Control Bar opened.";
            }
        });
    }

    const resetButton = document.getElementById("reset-settings");
    if (resetButton) {
        resetButton.addEventListener("click", () => {
            settings = { ...defaults };
            apply();
            save("Default preferences restored.");
        });
    }

    load();
})();