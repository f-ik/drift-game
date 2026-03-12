# Drift

A minimalist physics game where players guide a luminous particle through procedurally generated gravitational fields.

## Overview

Drift is a browser-based physics game built with vanilla JavaScript, HTML5 Canvas, and no external dependencies. Navigate a glowing particle through increasingly complex gravitational fields, using precise control and physics intuition to reach each level's goal.

## Features

- **Realistic Physics**: Verlet integration for smooth, stable particle motion
- **Gravity Wells**: Attractive and repulsive point masses that influence the particle
- **5 Unique Levels**: Progressively challenging levels from tutorial to chaos
- **Beautiful Visuals**: Luminous particle with glow effects, motion trails, and pulsing goal zones
- **Responsive Controls**: Keyboard (WASD/Arrows), mouse, and touch support
- **60 FPS Performance**: Optimized rendering with canvas compositing

## How to Play

### Controls

- **Keyboard**: Use arrow keys or WASD to apply thrust to the particle
- **Mouse**: Click and drag to apply directional thrust
- **Touch**: Tap and drag on mobile devices
- **R Key**: Reset current level

### Objective

Guide the luminous particle from the start position to the pulsing goal zone. Navigate around or use gravity wells strategically to reach your target.

- **Blue wells**: Weak to moderate gravity
- **Amber wells**: Strong gravity
- **Some wells are repulsive!** They push instead of pull

## Running Locally

No build step required! Just open the HTML file:

1. Clone or download this repository
2. Open `index.html` in a modern web browser
3. Click "Start" and begin playing

Alternatively, serve with any static file server:

```bash
# Python 3
python -m http.server 8000

# Node.js (if you have http-server installed)
npx http-server
```

Then navigate to `http://localhost:8000` in your browser.

## Technical Details

### Architecture

- **Modular ES6**: Clean module structure with no bundler required
- **Physics Engine** (`physics.js`): Particle dynamics, gravity wells, boundaries, goal detection
- **Renderer** (`renderer.js`): Canvas-based rendering with glow effects and trails
- **Level Generator** (`levels.js`): Procedural level definitions
- **Game Controller** (`game.js`): State management, input handling, game loop
- **Main** (`main.js`): UI coordination and application entry point

### Physics

Uses Verlet integration for stable particle motion:
- Position-based dynamics
- Inverse-square gravity law with tuned falloff
- Boundary collision with bounce effect
- Delta-time-aware at 60fps via `requestAnimationFrame`

### Visual Design

Color palette:
- Background: Deep dark (`#0a0a0f`)
- Particle glow: Soft cyan (`#4dd0e1`)
- Strong wells: Warm amber (`#ffb300`)
- Grid: Subtle dots for depth

Effects:
- Radial gradient glow on particle
- Fading motion trail
- Pulsing animations on goal and particle core
- Rotating concentric rings on gravity wells

## Browser Compatibility

Tested on modern browsers with HTML5 Canvas support:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Future Enhancements

Potential additions:
- More levels with obstacles and boundaries
- Level editor
- Leaderboard with time/attempts tracking
- Sound effects and ambient audio
- Particle customization

## License

MIT License - feel free to use and modify.

## Credits

Built with vanilla JavaScript, HTML5 Canvas, and a love for physics-based games.
