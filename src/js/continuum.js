"use strict";

(function () {
    const settingsKey = "prodigyNova.settings";
    const defaults = {
        background: "midnight",
        animations: true,
        controlBarEnabled: true,
        controlShortcutEnabled: true
    };
    const allowedBackgrounds = ["midnight", "nebula", "ocean", "dusk"];

    function readSettings() {
        try {
            const saved = JSON.parse(localStorage.getItem(settingsKey) || "{}");
            return {
                background: saved && allowedBackgrounds.includes(saved.background) ? saved.background : defaults.background,
                animations: saved && typeof saved.animations === "boolean" ? saved.animations : defaults.animations,
                controlBarEnabled: saved && typeof saved.controlBarEnabled === "boolean" ? saved.controlBarEnabled : defaults.controlBarEnabled,
                controlShortcutEnabled: saved && typeof saved.controlShortcutEnabled === "boolean" ? saved.controlShortcutEnabled : defaults.controlShortcutEnabled
            };
        } catch {
            return { ...defaults };
        }
    }

    function applySharedSettings() {
        const settings = readSettings();
        document.body.dataset.background = settings.background;
        document.body.classList.toggle("no-animations", !settings.animations);
    }

    let bar = null;
    let launcher = null;

    function setOpen(open) {
        if (!bar) return;
        bar.classList.toggle("open", Boolean(open));
        if (launcher) launcher.setAttribute("aria-expanded", String(Boolean(open)));
    }

    function createControlBar() {
        if (!bar) {
            bar = document.createElement("div");
            bar.className = "control-bar";
            bar.id = "continuum-control-bar";
            bar.setAttribute("role", "toolbar");
            bar.setAttribute("aria-label", "Control Bar");
            bar.innerHTML = `
                <span class="control-bar-label">CONTROL BAR</span>
                <button type="button" data-control-go="/index.html">Home</button>
                <button type="button" data-control-go="/library.html">Library</button>
                <button type="button" data-control-go="/settings.html">Settings</button>
                <button type="button" id="continuum-reload">Reload</button>
                <button type="button" id="continuum-fullscreen">Fullscreen</button>
                <button type="button" id="continuum-close">Hide</button>
            `;
            document.body.appendChild(bar);

            bar.querySelectorAll("[data-control-go]").forEach(button => {
                button.addEventListener("click", () => {
                    window.location.href = button.dataset.controlGo;
                });
            });

            bar.querySelector("#continuum-close").addEventListener("click", () => setOpen(false));
            bar.querySelector("#continuum-reload").addEventListener("click", () => window.location.reload());
            bar.querySelector("#continuum-fullscreen").addEventListener("click", toggleFullscreen);
        }

        if (!launcher) {
            launcher = document.createElement("button");
            launcher.type = "button";
            launcher.id = "continuum-control-launcher";
            launcher.className = "control-bar-launcher";
            launcher.textContent = "Controls";
            launcher.setAttribute("aria-controls", bar.id);
            launcher.setAttribute("aria-expanded", "false");
            launcher.setAttribute("aria-label", "Open Control Bar");
            document.body.appendChild(launcher);

            launcher.addEventListener("click", () => {
                const settings = readSettings();
                if (!settings.controlBarEnabled) {
                    window.location.href = "/settings.html";
                    return;
                }
                setOpen(!bar.classList.contains("open"));
            });
        }
    }

    async function toggleFullscreen() {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.warn("Fullscreen is not available in this window:", error);
        }
    }

    function refreshControlBar() {
        const settings = readSettings();
        createControlBar();
        bar.hidden = !settings.controlBarEnabled;
        launcher.textContent = settings.controlBarEnabled ? "Controls" : "Enable Controls";
        launcher.setAttribute("aria-label", settings.controlBarEnabled ? "Open Control Bar" : "Open Settings to enable the Control Bar");
        if (!settings.controlBarEnabled) setOpen(false);
    }

    document.addEventListener("DOMContentLoaded", () => {
        applySharedSettings();

        const currentPage = document.body.dataset.page || "";
        document.querySelectorAll("[data-page-link]").forEach(link => {
            const isCurrent = link.dataset.pageLink === currentPage;
            link.classList.toggle("active", isCurrent);
            if (isCurrent) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });

        refreshControlBar();
    });

    document.addEventListener("keydown", event => {
        const settings = readSettings();
        if (!settings.controlBarEnabled || !settings.controlShortcutEnabled || event.repeat) return;
        if (event.code !== "Backquote" && event.key !== "`") return;

        const target = event.target;
        if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
        event.preventDefault();
        if (!bar) refreshControlBar();
        if (bar) setOpen(!bar.classList.contains("open"));
    });

    window.ContinuumControlBar = {
        open: () => { refreshControlBar(); setOpen(true); },
        close: () => setOpen(false),
        toggle: () => { refreshControlBar(); if (bar) setOpen(!bar.classList.contains("open")); },
        refresh: refreshControlBar
    };
})();