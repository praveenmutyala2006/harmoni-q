# Harmoni-Q — AI DJ Set & Mashup Planner MCP Server

An advanced, production-grade Model Context Protocol (MCP) server built with **NitroStack** that analyzes a folder or list of songs, extracts their musical attributes, evaluates transition compatibility using harmonic mixing theory, and generates optimized setlists with interactive Next.js visual widgets.

---

## 🚀 Key Features

* **WASM Signal Processing**: Uses `essentia.js` and `audio-decode` to extract precise BPM and beat grids directly in Node.js (70% speedup via 60s audio slicing).
* **ID3 Metadata Extraction**: Extracts title, artist, year, bitrate, and samplerate using `music-metadata`.
* **Harmonic Mixing Estimation**: Implements the Camelot Wheel rules (adjacent keys, relative major/minor, and ±6% tempo boundaries) to evaluate mixability.
* **Graph-based Set Optimization**: Models the track library as a compatibility graph and runs a greedy sorting traversal to build a smooth tempo and energy progression DJ playlist.
* **AI Set Narrative (Gemini)**: Integrates `gemini-2.5-flash` using the official Google GenAI SDK to generate narrative set walkthroughs and transition explanations with built-in API safety fallbacks.
* **Premium Next.js Widgets**: Includes beautiful, responsive dark-mode widgets served on port 3001 and rendered inside NitroStudio:
  * **Track Analysis**: Vinyl rotation graphics, BPM confidence gauges, and simulated waveform beat-grids.
  * **DJ Transition Verdict**: Radial compatibility speedometer, side-by-side track metrics, and difference sliders.
  * **Optimal Set Timeline**: BPM energy ramp progression graphs and vertical timeline connector lines.

---

## 🛠️ Architecture

```
                        ┌─────────────────────────┐
                        │      Track Library      │  (Resource)
                        │     Local Audio Files   │
                        └────────────┬──────────────┘
                                     │
                          ┌───────────▼────────────┐
                          │   Tool: analyze_track    │  WASM essentia.js (BPM) + metadata
                          └───────────┬────────────┘
                                     │  (Writes in-memory cache)
                        ┌────────────▼─────────────┐
                        │  Resource: analysis_cache  │
                        └────────────┬─────────────┘
                                     │
                ┌────────────────────┼─────────────────────┐
                │                    │                     │
    ┌───────────▼───────────┐ ┌──────▼────────────┐  ┌─────▼──────────────┐
    │ Tool: find_compatible  │ │ Tool: generate_set │  │ Next.js UI Widgets  │
    │ _tracks (Camelot math) │ │ _order (Graph sort)│  │ /widgets/* (3001)   │
    └───────────────────────┘ └───────────────────┘  └────────────────────┘
```

---

## ⚙️ Installation & Setup

1. **Clone and Install Dependencies**:
   ```bash
   cd harmoni-q
   npm run install:all
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_google_ai_studio_api_key
   ```

3. **Build the Application**:
   ```bash
   npm run build
   ```

---

## 🏎️ Running Locally

1. **Launch the Development Server**:
   ```bash
   npm run dev
   ```
   This compiles the TypeScript files in watch mode, starts the MCP STDIO communication handler, and launches the Next.js widget server on `http://localhost:3001`.

2. **Open in NitroStudio**:
   * Open NitroStudio.
   * Add the project pointing to your local path: `C:\Users\LENOVO\harmoniq\harmoni-q`.
   * Click **Connect**.
   * Run the tools and watch the custom widgets render automatically!

---

## ☁️ Deployment

Deploy the MCP server publicly to the NitroStack Cloud:
```bash
npx nitrostack-cli deploy
```
Once completed, the CLI will output a hosted SSE connection URL (e.g., `https://api.nitrostack.app/s/...`) that you can connect directly to **Cursor**, **Claude Desktop**, or **ChatGPT Actions**!
