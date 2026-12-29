# Sky Island 2D

A colorful 2D HTML5 Canvas platformer built with **HTML**, **CSS**, and **vanilla JavaScript**. Ride directional air currents between floating sky islands, collect energy orbs, dodge moving blockers, and reach the destination portal across 3 handcrafted levels.

## Features
- **Main Menu & Level Select** — Three levels with difficulty badges (`Easy`, `Medium`, `Hard`) and persistent unlock progression via `localStorage`
- **3 Playable Levels**
  1. **Training Island** — Untimed tutorial level with in-world hints and zero hazards
  2. **Sky Island Escape** — Tighter wind streams, 60s countdown, moving blockers, and limited energy
  3. **Sky Island Challenge** — Twilight theme, 45s countdown, faster horizontal & vertical blockers
- **Animated 2D Character** — Cute cartoon sprite with idle, walk, and fly animations, blinking eyes, flowing scarf, and squash-and-stretch landing physics
- **Air Currents & Limited Energy** — Directional wind streams that boost the player across gaps, paired with a wind energy meter and glowing recharge orbs
- **Scoring & High Scores** — Points for visited islands, energy orbs, wind efficiency, and speed, saved in `localStorage`
- **Audio & Effects** — Web Audio API chiptune sky music per level, sound effects, mute toggle, and landing cloud puff particles

## Controls
| Key | Action |
| --- | --- |
| `←` / `→` or `A` / `D` | Move left & right |
| `↑` / `W` | Jump |
| `Space` | Activate air current (uses Wind Energy) |
| `R` | Restart current level |
| `Esc` | Pause / Resume |

## Running Locally
Open `index.html` directly in any modern web browser, or serve the folder with a local HTTP server:

```bash
python -m http.server 8000
```

## Project Structure
```text
skyisland 2d/
├── index.html          # Main page, menus, HUD, and canvas
├── style.css           # Responsive sky-themed UI styles
├── js/
│   ├── engine.js       # requestAnimationFrame loop & input manager
│   ├── environment.js  # Sky gradients, sun, parallax clouds & distant islands
│   ├── islands.js      # Floating islands, flowers, butterflies & portal beacon
│   ├── airCurrents.js  # Directional wind stream visuals & force mechanics
│   ├── collision.js    # Boundaries, fall detection, sky obstacles & moving blockers
│   ├── physics.js      # Gravity, acceleration, friction, coyote time & jump buffer
│   ├── scoring.js      # Score calculation & localStorage high score
│   ├── audio.js        # Web Audio API music & sound effects
│   ├── player.js       # Animated player character & energy consumption
│   └── main.js         # Game state, levels, HUD, and screen flow
└── assets/             # Future media assets
```
