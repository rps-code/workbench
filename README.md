# Workbench

A swiss-army knife DevTools extension for web developers. Adds a dedicated panel to Chrome DevTools with a growing set of inspection and conversion tools.

Built with [WXT](https://wxt.dev), Vue 3, TypeScript, and Tailwind v4.

---

## Tools

| Tool           | Category | Description                                                                     |
| -------------- | -------- | ------------------------------------------------------------------------------- |
| **Rulers**     | Page     | Drag horizontal and vertical guide lines onto any page                          |
| **TW Inspect** | Inspect  | Hover over elements to see Tailwind classes grouped by category                 |
| **Breakpoint** | Inspect  | Live Tailwind breakpoint indicator for the inspected page                       |
| **CSS Vars**   | Inspect  | Extract all CSS custom properties — click colour swatches to edit live          |
| **GC Widgets** | GC       | Highlight Gamechanger widgets via `widgettype` attributes, list component props |
| **Spacing**    | Convert  | Full Tailwind spacing scale with px ↔ rem converter                             |
| **Colour**     | Convert  | EyeDropper picker, hex/rgb/hsl converter, nearest Tailwind colour finder        |

---

## Installation

### From release (recommended)

1. Download the latest `.zip` from [Releases](../../releases)
2. Unzip it
3. Open `chrome://extensions`, enable **Developer mode**
4. Click **Load unpacked** and select the unzipped folder

### From source

```bash
npm install
npm run build
```

Load `.output/chrome-mv3/` as an unpacked extension.

For development with HMR:

```bash
npm run dev
```

---

## Usage

Open DevTools (`F12`) on any page → select the **Workbench** panel from the DevTools tab bar.

---

## Tech

- **[WXT](https://wxt.dev)** — Web Extension framework (MV3)
- **Vue 3** with `<script setup>` + TypeScript
- **Tailwind CSS v4** with `@theme {}` custom properties
- **Vite 7**

---

_AI Disclaimer: Developed with assistance from [Claude](https://claude.ai) (Anthropic)._
