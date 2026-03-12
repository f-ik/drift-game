/**
 * Main game controller for Drift
 * Manages game state, level progression, and input
 */

import { Particle, Boundary, Vec2 } from './physics.js';
import { Renderer } from './renderer.js';
import { LevelGenerator } from './levels.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.renderer = new Renderer(canvas);
        this.levelGenerator = new LevelGenerator(canvas.width, canvas.height);

        this.particle = null;
        this.boundary = null;
        this.currentLevel = null;
        this.currentLevelNumber = 1;
        this.attemptCount = 0;
        this.state = 'START'; // START, LEVEL_INTRO, PLAYING, LEVEL_COMPLETE, GAME_COMPLETE

        this.input = {
            thrust: new Vec2(0, 0),
            mouseDown: false,
            mousePos: new Vec2(0, 0)
        };

        this.setupCanvas();
        this.setupInput();
    }

    setupCanvas() {
        const resize = () => {
            const maxWidth = 1200;
            const maxHeight = 800;
            const width = Math.min(window.innerWidth, maxWidth);
            const height = Math.min(window.innerHeight, maxHeight);

            this.renderer.resize(width, height);
            this.boundary = new Boundary(0, 0, width, height);
            this.levelGenerator = new LevelGenerator(width, height);
        };

        resize();
        window.addEventListener('resize', resize);
    }

    setupInput() {
        // Keyboard controls
        const keys = {};
        const thrustForce = 2;

        window.addEventListener('keydown', (e) => {
            keys[e.key.toLowerCase()] = true;
            this.updateKeyboardThrust(keys, thrustForce);
        });

        window.addEventListener('keyup', (e) => {
            keys[e.key.toLowerCase()] = false;
            this.updateKeyboardThrust(keys, thrustForce);
        });

        // Mouse/touch controls
        this.canvas.addEventListener('mousedown', (e) => {
            if (this.state !== 'PLAYING') return;
            this.input.mouseDown = true;
            this.updateMousePos(e);
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (this.state !== 'PLAYING') return;
            this.updateMousePos(e);
        });

        window.addEventListener('mouseup', () => {
            this.input.mouseDown = false;
        });

        // Touch controls
        this.canvas.addEventListener('touchstart', (e) => {
            if (this.state !== 'PLAYING') return;
            e.preventDefault();
            this.input.mouseDown = true;
            this.updateTouchPos(e);
        });

        this.canvas.addEventListener('touchmove', (e) => {
            if (this.state !== 'PLAYING') return;
            e.preventDefault();
            this.updateTouchPos(e);
        });

        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.input.mouseDown = false;
        });
    }

    updateKeyboardThrust(keys, force) {
        this.input.thrust = new Vec2(0, 0);

        if (keys['arrowleft'] || keys['a']) this.input.thrust.x -= force;
        if (keys['arrowright'] || keys['d']) this.input.thrust.x += force;
        if (keys['arrowup'] || keys['w']) this.input.thrust.y -= force;
        if (keys['arrowdown'] || keys['s']) this.input.thrust.y += force;
    }

    updateMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.input.mousePos = new Vec2(
            e.clientX - rect.left,
            e.clientY - rect.top
        );
    }

    updateTouchPos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const touch = e.touches[0];
        this.input.mousePos = new Vec2(
            touch.clientX - rect.left,
            touch.clientY - rect.top
        );
    }

    startLevel(levelNumber) {
        const levelData = this.levelGenerator.getLevel(levelNumber);
        if (!levelData) return false;

        this.currentLevel = levelData;
        this.currentLevelNumber = levelNumber;
        this.particle = new Particle(levelData.startPos.x, levelData.startPos.y);
        this.attemptCount = 0;

        return true;
    }

    resetLevel() {
        if (!this.currentLevel) return;
        this.particle.reset(this.currentLevel.startPos.x, this.currentLevel.startPos.y);
        this.attemptCount++;
    }

    update(dt) {
        if (this.state !== 'PLAYING' || !this.currentLevel) return;

        // Apply user input as thrust
        if (this.input.thrust.lengthSq() > 0) {
            this.particle.applyForce(this.input.thrust);
        }

        // Mouse/touch thrust
        if (this.input.mouseDown) {
            const direction = this.input.mousePos.sub(this.particle.pos).normalize();
            this.particle.applyForce(direction.mul(3));
        }

        // Apply gravity from wells
        for (const well of this.currentLevel.wells) {
            well.applyGravity(this.particle);
            well.update(dt);
        }

        // Update particle physics
        this.particle.update(dt);

        // Constrain to boundaries and detect collisions
        const hadCollision = this.boundary.constrainParticle(this.particle);
        if (hadCollision && this.particle.vel.lengthSq() > 100) {
            this.renderer.applyShake(8);
        }

        // Update goal
        this.currentLevel.goal.update(dt);

        // Check win condition
        if (this.currentLevel.goal.contains(this.particle)) {
            this.onLevelComplete();
        }
    }

    render() {
        this.renderer.clear();
        this.renderer.drawGrid();

        if (!this.currentLevel || this.state === 'START') {
            this.renderer.finishFrame();
            return;
        }

        // Draw goal
        this.renderer.drawGoal(this.currentLevel.goal);

        // Draw gravity wells
        for (const well of this.currentLevel.wells) {
            this.renderer.drawGravityWell(well);
        }

        // Draw particle
        if (this.particle) {
            this.renderer.drawParticle(this.particle);
        }

        this.renderer.finishFrame();
    }

    onLevelComplete() {
        this.state = 'LEVEL_COMPLETE';

        if (this.currentLevelNumber >= this.levelGenerator.getTotalLevels()) {
            this.state = 'GAME_COMPLETE';
        }
    }

    nextLevel() {
        const nextLevelNumber = this.currentLevelNumber + 1;
        if (this.startLevel(nextLevelNumber)) {
            this.state = 'LEVEL_INTRO';
        }
    }

    restart() {
        this.currentLevelNumber = 1;
        this.startLevel(1);
        this.state = 'START';
    }
}
