# SaltyGet Web

[![Live Site](https://img.shields.io/badge/Live-saltyget.com-0f172a?style=for-the-badge)](https://saltyget.com)
[![License](https://img.shields.io/badge/License-Unlicense-blue?style=for-the-badge)](./LICENSE)
[![Delivery](https://img.shields.io/badge/Edge-Cloudflare%20Tunnel-f38020?style=for-the-badge)](https://www.cloudflare.com/)

Official web frontend for **[saltyget.com](https://saltyget.com)**, a bulk app installer for **Windows, Linux, macOS, BSD and Haiku**. Pick the apps you want, then download them all with one click or install them with a single command.

The site is delivered from a self-hosted origin over a **Cloudflare Tunnel** (`saltyget-tunnel`) and version-controlled on GitHub (`tuzluerick/saltyget-web`).

---

## Table of Contents

- [What is SaltyGet?](#what-is-saltyget)
- [Features](#features)
- [How to Use](#how-to-use)
- [Supported Platforms](#supported-platforms)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Languages](#languages)
- [Project Structure](#project-structure)
- [Running Locally](#running-locally)
- [Deployment](#deployment)
- [Privacy and Network Use](#privacy-and-network-use)
- [Contributing](#contributing)
- [License](#license)

---

## What is SaltyGet?

Setting up a fresh computer usually means opening dozens of download pages one by one. SaltyGet puts hundreds of popular apps into one page, grouped by category. You tick the ones you want and SaltyGet builds the right install command for your system, or hands you a ready-to-run file.

- **839 apps** in **18 categories** on Windows, including browsers, communication, media, games, file sharing, creative tools, system utilities, office, development, VPN and network, security, AI, terminal, customization, hardware and drivers, disk and backup, education and science, emulators and Android, and web and server tools.
- No account, no installer to download first, no backend. The page builds commands in your browser.

## Features

- **Bulk selection.** Tick any number of apps across all categories. Use **Select visible** to pick everything on screen and **Clear** to start over.
- **Search.** Filter the whole catalog by app name or package ID.
- **One-click downloads.** **Download all instantly** fetches direct installers. Apps without a direct link fall back to their official download page.
- **Open all websites.** Opens the official site of every selected app in one go.
- **Install file (`.bat`).** Downloads a single `SaltyGet_Kur.bat` that installs everything through `winget`.
- **Quick command panel.** Copy a ready-made **Winget** or **Chocolatey** command for your selection. Apps without a Chocolatey package are marked with a `REM` line.
- **Install options.**
  - **Silent:** installs without asking questions.
  - **Parallel:** starts all installs at once (experimental).
  - **Live version:** adds the latest version number to the command (`--version`). An optional GitHub token raises the API rate limit; it is stored only in your browser.
- **System detection.** Run a short command, paste its output back, and SaltyGet marks which apps you already have. Apps then show **Installed**, **Update** and **Remove** actions.
- **App detail pages.** Click a card to see its official site, download link and install command.
- **Category pages.** Each category can be paged with its arrows, opened full page with **All**, or collapsed. The layout adapts to any screen width.
- **Loading screen.** App icons are cached in the background on first visit, so the grid appears ready.
- **Theme.** Dark and light themes, switchable from the dock or with the `T` key.
- **Keyboard friendly.** Almost everything has a shortcut (see below).
- **13 languages** with a built-in language switcher.

## How to Use

1. Choose your platform with the tabs at the top (**Windows**, **Linux**, **macOS**, **BSD & Haiku**). On Linux, pick your distribution or package manager.
2. Tick the box next to each app you want. Click a card to open its detail page.
3. In the left panel:
   - **Download all instantly** downloads the installers directly.
   - **Open all websites** opens each app's download page.
   - **Install file (.bat)** gives you a single Windows installer script.
4. Or use the command panel: copy the **Winget** or **Chocolatey** command, open a terminal, paste it, and press Enter. On Windows 10 and 11, `winget` is already installed.
5. Optionally turn on **Silent**, **Parallel** or **Live version**.

> Chocolatey commands need an administrator terminal. If Chocolatey is not installed, get it from [chocolatey.org/install](https://chocolatey.org/install) first.

## Supported Platforms

| Platform | Package managers and formats |
| --- | --- |
| **Windows** | Winget, Chocolatey, `.bat` installer, direct downloads |
| **Linux** | apt (Ubuntu, Debian), dnf (Fedora), pacman and AUR (Arch), zypper (openSUSE), Nix, Flatpak, Snap, Homebrew (Linuxbrew), Gentoo (emerge), Void (xbps), Alpine (apk), Solus (eopkg), Slackware (slackpkg and SlackBuilds), AppImage |
| **macOS** | Homebrew (formulae and casks) |
| **BSD and Haiku** | FreeBSD (pkg), OpenBSD (pkg_add), NetBSD (pkgin), Haiku (pkgman) |

Each distribution shows a short note about prerequisites, such as extra repositories for codecs or `yay` for AUR packages. On Linux, the list shows only apps that can be installed on the chosen system.

## Keyboard Shortcuts

Press `?` anywhere on the site to see this table.

| Key | Action |
| --- | --- |
| `/` or `Ctrl+K` | Go to search |
| Arrow keys | Move between apps |
| `Space` | Select or deselect the focused app |
| `Enter` | Open app details |
| `A` | Select all visible apps |
| `C` | Clear selection |
| `I` | Download all instantly |
| `W` | Open all websites |
| `B` | Download the `.bat` file |
| `K` | Copy the command |
| `M` | Switch Winget and Chocolatey |
| `S` | Toggle silent mode |
| `P` | Toggle parallel mode |
| `,` and `.` | Previous and next category |
| `H` | Home |
| `Backspace` or `Alt+Left` | Back |
| `T` | Dark and light theme |
| `Esc` | Close dialog or clear search |

## Languages

Turkish, English, Spanish, German, French, Portuguese, Russian, Arabic, Hindi, Japanese, Korean, Simplified Chinese and Traditional Chinese.

Turkish is the source language. The chosen language is remembered in your browser. Some long help texts are currently fully translated only in Turkish, English and Chinese; other languages fall back to English for those parts.

## Project Structure

```text
~/saltyget/public/
├── index.html      # The complete site: markup, styles, app catalog and scripts
├── style.css       # Legacy stylesheet (not used when index.html is self-contained)
├── app.js          # Legacy script (not used when index.html is self-contained)
├── favicon.svg     # Vector browser icon
├── CHANGELOG.md    # Release notes
├── README.md       # Project documentation
├── LICENSE         # Unlicense public domain terms
└── .gitignore      # Ignored local/temporary files
```

The current `index.html` is a **single self-contained file**. Styles, scripts and the app catalog are all inside it, so the site can be served from any static host. `style.css` and `app.js` can be removed if you no longer use them.

**Stack:** semantic HTML5, CSS3, vanilla JavaScript, SVG favicon. There is no build step and no framework.

## Running Locally

No installation is needed. Clone the repository and open the file:

```bash
git clone https://github.com/tuzluerick/saltyget-web.git
cd saltyget-web
```

Open `index.html` in a browser, or serve the folder with any static server:

```bash
python3 -m http.server 8080
# then visit http://localhost:8080
```

An internet connection is needed for app icons, live versions and downloads.

## Deployment

Production runs from a self-hosted origin behind a **Cloudflare Tunnel**, so no inbound ports need to be opened.

1. Update the files in this repository and push to `main`.
2. On the origin server, pull the latest version into the public folder:

   ```bash
   cd ~/saltyget/public
   git pull
   ```

3. Cloudflare serves the updated files through `saltyget-tunnel` at [saltyget.com](https://saltyget.com). Purge the Cloudflare cache if a change does not show up right away.

Pushing to GitHub does not update the live site on its own. The origin server has to pull the new files.

## Privacy and Network Use

- SaltyGet has no accounts, no analytics backend and no server-side code in this repository.
- Your selection, theme, language and optional GitHub token are stored only in your browser (`localStorage`).
- The page contacts third-party services for app icons, official version feeds and the GitHub API (for live versions). Downloads always come from each app's official source.
- SaltyGet only builds commands and links. You run them yourself.

## Contributing

Suggestions and fixes are welcome.

- **Report a bug or request an app:** open an [issue](https://github.com/tuzluerick/saltyget-web/issues) with the app name and its Winget ID, if you know it.
- **Fix a translation:** open an issue or pull request with the language and the text that needs correcting.
- **Send a change:** fork the repository, make your edit, and open a pull request with a short description.

## Maintainer

[@tuzluerick](https://github.com/tuzluerick)

## License

Released into the public domain under the [Unlicense](./LICENSE).
