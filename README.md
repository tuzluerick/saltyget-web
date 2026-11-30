# SaltyGet Web

[![Live Site](https://img.shields.io/badge/Live-saltyget.com-0f172a?style=for-the-badge)](https://saltyget.com)
[![License](https://img.shields.io/badge/License-Unlicense-blue?style=for-the-badge)](./LICENSE)
[![Delivery](https://img.shields.io/badge/Edge-Cloudflare%20Tunnel-f38020?style=for-the-badge)](https://www.cloudflare.com/)

Official web frontend for **saltyget.com**, delivered from a self-hosted origin over a **Cloudflare Tunnel** (`saltyget-tunnel`) and version-controlled on GitHub (`tuzluerick/saltyget-web`).

## Overview

`saltyget-web` provides the frontend experience for **saltyget.com**, designed for fast loading, clean structure, and straightforward maintenance directly from the origin server.

- **Domain:** [https://saltyget.com](https://saltyget.com)
- **Maintainer:** [@tuzluerick](https://github.com/tuzluerick)
- **Stack:** Semantic HTML5, CSS3, Vanilla JavaScript, SVG favicon

## Project Structure

```text
~/saltyget/public/
├── index.html      # Main landing page and entry markup
├── style.css       # Layout, typography, and visual styling
├── app.js          # Client-side interactivity and behavior
├── favicon.svg     # Vector browser icon
├── README.md       # Project documentation
├── LICENSE         # Unlicense public domain terms
└── .gitignore      # Ignored local/temporary files
