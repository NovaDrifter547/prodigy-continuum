"use strict";

(function () {
    const REPLAY_DELAY_MS = 220;

    function getVersion(button) {
        if (button.id === "play-button") {
            const selector = document.getElementById("version-select");
            return selector ? selector.value : "";
        }
        return button.getAttribute("data-launch") || "";
    }

    function buildOverlay() {
        let overlay = document.getElementById("continuum-launch-feedback");
        if (overlay) return overlay;

        const style = document.createElement("style");
        style.id = "continuum-launch-feedback-style";
        style.textContent = `
            #continuum-launch-feedback {
                position: fixed; inset: 0; z-index: 99999;
                display: grid; place-items: center; padding: 24px;
                background: rgba(4, 9, 17, .78);
                -webkit-backdrop-filter: blur(12px);
                backdrop-filter: blur(12px);
                opacity: 0; visibility: hidden;
                transition: opacity .18s ease, visibility .18s ease;
            }
            #continuum-launch-feedback.is-visible { opacity: 1; visibility: visible; }
            #continuum-launch-feedback .launch-dialog {
                width: min(390px, 100%); padding: 28px 26px 25px;
                border: 1px solid rgba(116, 175, 246, .25); border-radius: 18px;
                background: linear-gradient(145deg, #14243a, #0b1422);
                box-shadow: 0 24px 90px rgba(0, 0, 0, .55);
                text-align: center; color: #edf4ff;
            }
            #continuum-launch-feedback .launch-spinner {
                width: 38px; height: 38px; margin: 0 auto 19px;
                border: 3px solid rgba(99, 169, 255, .18);
                border-top-color: #63a9ff; border-right-color: #63a9ff;
                border-radius: 50%; animation: continuumLaunchSpin .8s linear infinite;
            }
            #continuum-launch-feedback .launch-eyebrow {
                margin-bottom: 9px; color: #63a9ff;
                font: 800 9px/1.4 "Segoe UI", Arial, sans-serif;
                letter-spacing: .2em; text-transform: uppercase;
            }
            #continuum-launch-feedback .launch-title {
                margin: 0; font: 750 19px/1.35 "Segoe UI", Arial, sans-serif;
                letter-spacing: -.025em;
            }
            #continuum-launch-feedback .launch-message {
                margin: 9px 0 0; color: #9aacc5;
                font: 12px/1.6 "Segoe UI", Arial, sans-serif;
            }
            @keyframes continuumLaunchSpin { to { transform: rotate(360deg); } }
            @media (prefers-reduced-motion: reduce) {
                #continuum-launch-feedback, #continuum-launch-feedback .launch-spinner {
                    transition: none; animation: none;
                }
            }
        `;
        document.head.appendChild(style);

        overlay = document.createElement("div");
        overlay.id = "continuum-launch-feedback";
        overlay.setAttribute("role", "status");
        overlay.setAttribute("aria-live", "polite");
        overlay.innerHTML = `
            <div class="launch-dialog">
                <div class="launch-spinner" aria-hidden="true"></div>
                <div class="launch-eyebrow">PROJECT: PRODIGY CONTINUUM</div>
                <h2 class="launch-title">Launching your game</h2>
                <p class="launch-message">Preparing your adventure...</p>
            </div>
        `;
        document.body.appendChild(overlay);
        return overlay;
    }

    function showLoading(button) {
        const overlay = buildOverlay();
        const version = getVersion(button).replace(/-/g, ".");
        overlay.querySelector(".launch-title").textContent =
            version ? "Launching Prodigy " + version : "Launching Prodigy";
        overlay.querySelector(".launch-message").textContent =
            button.id === "play-button"
                ? "Preparing your selected modifications..."
                : "Preparing your adventure...";
        overlay.classList.add("is-visible");
    }

    // Capture the launch click, show the overlay, then replay the click so the
    // existing Library/Mods launch logic runs unchanged.
    document.addEventListener("click", function (event) {
        const target = event.target;
        if (!(target instanceof Element)) return;

        const button = target.closest("[data-launch], #play-button");
        if (!button || button.disabled) return;

        if (button.dataset.continuumLaunchReady === "true") {
            delete button.dataset.continuumLaunchReady;
            return;
        }

        event.preventDefault();
        event.stopImmediatePropagation();
        showLoading(button);
        button.dataset.continuumLaunchReady = "true";

        window.setTimeout(function () {
            if (button.isConnected) button.click();
        }, REPLAY_DELAY_MS);
    }, true);
})();