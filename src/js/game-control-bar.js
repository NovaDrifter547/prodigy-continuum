"use strict";

(function () {
    const settingsKey = "prodigyNova.settings";
    const defaults = { controlBarEnabled: true, controlShortcutEnabled: true };

    function readSettings() {
        try {
            const saved = JSON.parse(localStorage.getItem(settingsKey) || "{}");
            return {
                controlBarEnabled: saved && typeof saved.controlBarEnabled === "boolean" ? saved.controlBarEnabled : defaults.controlBarEnabled,
                controlShortcutEnabled: saved && typeof saved.controlShortcutEnabled === "boolean" ? saved.controlShortcutEnabled : defaults.controlShortcutEnabled
            };
        } catch {
            return { ...defaults };
        }
    }

    let bar = null;
    let launcher = null;

    function setOpen(open) {
        if (!bar || !launcher) return;
        bar.classList.toggle("is-open", Boolean(open));
        launcher.setAttribute("aria-expanded", String(Boolean(open)));
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            const request = document.documentElement.requestFullscreen;
            if (request) request.call(document.documentElement).catch(error => console.warn("Fullscreen is unavailable:", error));
        } else if (document.exitFullscreen) {
            document.exitFullscreen().catch(error => console.warn("Could not exit fullscreen:", error));
        }
    }

    function createBar() {
        if (!bar) {
            bar = document.createElement("div");
            bar.id = "continuum-game-control-bar";
            bar.setAttribute("role", "toolbar");
            bar.setAttribute("aria-label", "Project Continuum game controls");
            bar.innerHTML = `
                <span class="continuum-game-label">CONTINUUM</span>
                <button type="button" data-go="/index.html">Home</button>
                <button type="button" data-go="/library.html">Library</button>
                <button type="button" data-go="/settings.html">Settings</button>
                <button type="button" data-action="reload">Reload</button>
                <button type="button" data-action="fullscreen">Fullscreen</button>
                <button type="button" data-action="hide">Hide</button>
            `;
            document.body.appendChild(bar);

            bar.addEventListener("click", event => {
                const button = event.target.closest("button");
                if (!button) return;
                if (button.dataset.go) {
                    window.location.href = button.dataset.go;
                } else if (button.dataset.action === "reload") {
                    window.location.reload();
                } else if (button.dataset.action === "fullscreen") {
                    toggleFullscreen();
                } else if (button.dataset.action === "hide") {
                    setOpen(false);
                }
            });
        }

        if (!launcher) {
            launcher = document.createElement("button");
            launcher.id = "continuum-game-control-launcher";
            launcher.type = "button";
            launcher.textContent = "Controls";
            launcher.setAttribute("aria-controls", bar.id);
            launcher.setAttribute("aria-expanded", "false");
            launcher.setAttribute("aria-label", "Open Continuum Control Bar");
            document.body.appendChild(launcher);

            launcher.addEventListener("click", () => {
                const settings = readSettings();
                if (!settings.controlBarEnabled) {
                    window.location.href = "/settings.html";
                    return;
                }
                setOpen(!bar.classList.contains("is-open"));
            });
        }
    }

    function refresh() {
        const settings = readSettings();
        createBar();
        bar.hidden = !settings.controlBarEnabled;
        launcher.textContent = settings.controlBarEnabled ? "Controls" : "Enable Controls";
        launcher.setAttribute("aria-label", settings.controlBarEnabled ? "Open Continuum Control Bar" : "Open Settings to enable the Control Bar");
        if (!settings.controlBarEnabled) setOpen(false);
    }

    document.addEventListener("keydown", event => {
        const settings = readSettings();
        if (!settings.controlBarEnabled || !settings.controlShortcutEnabled || event.repeat) return;
        if (event.code !== "Backquote" && event.key !== "`") return;
        const target = event.target;
        if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
        event.preventDefault();
        if (!bar) refresh();
        if (bar) setOpen(!bar.classList.contains("is-open"));
    });

    window.addEventListener("storage", event => {
        if (event.key === settingsKey) refresh();
    });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", refresh, { once: true });
    } else {
        refresh();
    }
})();