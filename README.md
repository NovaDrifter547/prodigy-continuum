# Project: Prodigy Continuum

An independent Windows desktop companion for exploring older Prodigy game versions.

> **Status:** Pre-release / actively developed. Continuum does not currently have an official public installer.

Project: Prodigy Continuum brings a version library, mod configuration, and a familiar classic selector together in one desktop interface. It is a community project and is not affiliated with, endorsed by, or sponsored by Prodigy Education.

## Current features

- **Version Library** — browse the available version collection, search, filter by generation, and pin favourites.
- **Mods** — configure available modifications for supported game versions.
- **Classic Selector** — open the original version selector.
- **Appearance settings** — choose an interface background and control interface animations.
- **Workspace Control Bar** — quick navigation, reload, fullscreen, and hide controls.
- **Launch feedback** — an animated launching indicator when starting a version from the Library or Mods page.

Feature availability depends on the selected game version. Not every modification works with every version.

## Development

Continuum is built with Tauri 2 and a web frontend using HTML, CSS, and JavaScript.

### Requirements

- Windows
- Node.js and npm
- Rust toolchain
- Microsoft Edge WebView2 Runtime

### Run the development app

From the project directory:

```powershell
node .\node_modules\@tauri-apps\cli\tauri.js dev
```

### Build

To create production build artifacts:

```powershell
node .\node_modules\@tauri-apps\cli\tauri.js build
```

A successful application compile does not necessarily mean every installer format has packaged successfully. Check the build output for the final bundling result.

## Project structure

```text
App/
├── src/             # HTML, CSS, JavaScript, and local game collection
├── src-tauri/       # Tauri application configuration and Rust project
├── backups/         # Local timestamped backups (not intended for source control)
└── package.json
```

## Credits and acknowledgements

- **Daboss7173** — creator and maintainer of the [Old Prodigy Website](https://github.com/Daboss7173/Daboss7173.github.io), which provides the historical game collection and original selector used during development.
- **Craftersshaft** — creator of the earlier Prodigy Reborn project, which Daboss7173 identifies as an inspiration.
- **Prodigy Education** — creator of the original Prodigy game.

Continuum is an independent community desktop project. It does not claim ownership of Prodigy, the original game, or third-party material included in the upstream project.

## Third-party content and licensing

The upstream Old Prodigy repository does not currently show a `LICENSE` file in its root. Its README identifies Prodigy Education as the creator of the original game, but does not provide a licence granting redistribution or relicensing rights for the game content.

For that reason:

- This README does not grant a licence to third-party game files, artwork, audio, trademarks, or other upstream material.
- The presence of upstream material in a local development copy does not mean Continuum has permission to redistribute it.
- Any public release that includes third-party game content must wait until the relevant permissions and licensing are confirmed.
- The licence for original Continuum-authored code is **not yet selected** and will be documented separately once ownership and file boundaries have been reviewed.

Please do not assume that the entire project is available under an open-source licence until a clearly scoped licence file is added.

## Contributions

Ideas, bug reports, and improvements are welcome. Contribution instructions and the licence for original Continuum code will be added before accepting redistributed forks or code contributions.

## Disclaimer

Project: Prodigy Continuum is an independent community project. It is not affiliated with, endorsed by, or sponsored by Prodigy Education or the creators of the original Prodigy game. All third-party names and materials remain the property of their respective owners.
