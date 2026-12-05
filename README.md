# Islamic E-Learning for Preschoolers

**Language:** **English** | [Bahasa Indonesia](README.id.md)

<p align="center">
  <img src="assets/mascots/hero-kids.jpg" width="200" alt="Ahmad and Aisyah mascot illustration">
</p>

A zero-dependency, touch-friendly Single-Page Application (SPA) introducing foundational Islamic worship and daily manners to preschool and kindergarten children (ages 4 to 6).

**Live Demo:** [https://mralligator.github.io/elearning/](https://mralligator.github.io/elearning/)

## The Problem

Early-childhood learners (ages 4 to 6) are still pre-readers: text-heavy educational apps overwhelm them, while web apps that require backend servers or complex build toolchains cannot be opened offline on classroom tablets or low-end school PCs.

## Solution & Design

The application runs entirely in the browser with vanilla HTML, CSS, and JavaScript, pairing illustrated visual cards with full voice narration so pre-reading children can navigate independently:

- **Two-stage learning loop per topic:** Every module starts with **Learn First** (illustrated story cards with spoken narration) followed by **Let's Play** (interactive drag-and-drop and tap-based mini-games built for both touchscreens and mice).
- **Pre-recorded narration with automatic TTS fallback:** Ships with 82 Indonesian `.mp3` voice clips across lessons, prompts, and feedback; if a new card lacks an `.mp3` file, playback falls back automatically to the browser's native `Web Speech API` (`id-ID`).
- **Offline-friendly progress persistence:** Tracks 0 to 3 stars per module (12 stars total) in browser `localStorage` with no account signup or server required.
- **Zero-build static architecture:** Content and answer keys live in a plain `js/data.js` configuration file so teachers or contributors can edit lessons and swap `.mp3` recordings without installing Node.js or running a bundler.

### Learning Modules

| Topic | Curriculum Scope | Interactive Game Mechanic |
| :--- | :--- | :--- |
| **Daily Prayers & Rakaat** | The 5 obligatory daily prayers (Fajr, Dhuhr, Asr, Maghrib, Isha) | Match each prayer card to its rakaat count (`2`, `3`, or `4`) aided by visual counting dots |
| **Prayer Sequence** | 11 prayer movements from intention (*Niat*) to closing greeting (*Salam*) | Step-by-step ordering game selecting the correct next movement from 4 visual choices |
| **Ablution (*Wudhu*) Steps** | 8 ordered steps of *wudhu* from washing hands to washing feet | Sequential sorting challenge guided by the previously completed step |
| **Good Manners (*Akhlak*)** | 8 everyday behavior scenarios (4 commendable habits and 4 habits to avoid) | Sort scenario cards into *Good Manners* vs. *Avoid* buckets with spoken explanations |

## Tech Stack

- **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3 (Responsive Touch UI)
- **Audio & Storage:** HTML5 Audio, Web Speech API (`id-ID` fallback), `localStorage`
- **Hosting:** GitHub Pages (static root deployment, zero build step)

## Running Locally

### Option 1: Open Directly
Clone or download this repository and open `index.html` directly in any modern browser:

```bash
git clone https://github.com/MrAlligator/elearning.git
cd elearning
```

### Option 2: Local Static Server
Serve the root folder via Laragon (`http://localhost/elearning/`), VS Code Live Server, or Python:

```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## Project Structure

```text
elearning/
├── index.html          # Single-page application shell
├── css/
│   └── style.css       # Responsive layout and touch component styles
├── js/
│   ├── data.js         # Lesson content, prompts, and answer keys for all 4 modules
│   └── app.js          # View routing, drag/tap game logic, audio player, and localStorage stars
└── assets/
    ├── audio/          # 82 Indonesian voice narration clips (.mp3)
    ├── mascots/        # Ahmad and Aisyah mascot illustrations
    ├── rakaat/         # 5 daily prayer time illustrations
    ├── sholat/         # 10 prayer posture illustrations
    ├── wudhu/          # 8 ablution step illustrations
    └── akhlak/         # 8 daily behavior scenario illustrations
```

## Customizing Audio & Lesson Content

- **Replacing voice clips:** Record a new `.mp3` file and overwrite the matching filename inside `assets/audio/`:
  - Lesson cards: `learn-<topic>-<id>.mp3` (e.g., `learn-sholat-niat.mp3`)
  - Quiz prompts: `play-<topic>-<id>.mp3` (e.g., `play-rakaat-subuh.mp3`)
  - Correct-answer feedback: `fb-<topic>-<id>.mp3` (e.g., `fb-wudhu-berkumur.mp3`)
  - Shared cues: `intro-sholat.mp3`, `intro-wudhu.mp3`, `retry.mp3`, `win-1.mp3`, `win-2.mp3`, `win-3.mp3`, and `win-wudhu.mp3`.
- **Editing lessons:** Update titles, descriptions, or answer keys directly in `js/data.js` and refresh the browser.
