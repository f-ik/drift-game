/**
 * Main entry point for Drift
 * Handles UI state management and game loop
 */

import { Game } from './game.js';

class DriftApp {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.game = new Game(this.canvas);

        // UI elements
        this.ui = {
            startScreen: document.getElementById('start-screen'),
            levelIntro: document.getElementById('level-intro'),
            hud: document.getElementById('hud'),
            levelComplete: document.getElementById('level-complete'),
            gameComplete: document.getElementById('game-complete'),
            startButton: document.getElementById('start-button'),
            nextLevelButton: document.getElementById('next-level-button'),
            restartButton: document.getElementById('restart-button'),
            levelNumber: document.getElementById('level-number'),
            currentLevel: document.getElementById('current-level'),
            attemptCount: document.getElementById('attempt-count')
        };

        this.setupUI();
        this.lastTime = 0;
        this.running = false;
    }

    setupUI() {
        this.ui.startButton.addEventListener('click', () => {
            this.game.startLevel(1);
            this.game.state = 'LEVEL_INTRO';
            this.showLevelIntro();
        });

        this.ui.nextLevelButton.addEventListener('click', () => {
            this.game.nextLevel();
            this.showLevelIntro();
        });

        this.ui.restartButton.addEventListener('click', () => {
            this.game.restart();
            this.hideAllScreens();
            this.ui.startScreen.classList.remove('hidden');
        });

        // R key to reset current level
        window.addEventListener('keydown', (e) => {
            if (e.key.toLowerCase() === 'r' && this.game.state === 'PLAYING') {
                this.game.resetLevel();
                this.updateHUD();
            }
        });
    }

    showLevelIntro() {
        this.hideAllScreens();
        this.ui.levelIntro.classList.remove('hidden');
        this.ui.levelNumber.textContent = `Level ${this.game.currentLevelNumber}`;

        setTimeout(() => {
            this.ui.levelIntro.classList.add('hidden');
            this.startPlaying();
        }, 1500);
    }

    startPlaying() {
        this.game.state = 'PLAYING';
        this.ui.hud.classList.remove('hidden');
        this.updateHUD();
    }

    hideAllScreens() {
        this.ui.startScreen.classList.add('hidden');
        this.ui.levelIntro.classList.add('hidden');
        this.ui.levelComplete.classList.add('hidden');
        this.ui.gameComplete.classList.add('hidden');
        this.ui.hud.classList.add('hidden');
    }

    updateHUD() {
        this.ui.currentLevel.textContent = this.game.currentLevelNumber;
        this.ui.attemptCount.textContent = this.game.attemptCount;
    }

    gameLoop(timestamp) {
        if (!this.running) return;

        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;

        // Update game state
        this.game.update(dt);

        // Render
        this.game.render();

        // Check state transitions
        if (this.game.state === 'LEVEL_COMPLETE') {
            this.hideAllScreens();
            this.ui.levelComplete.classList.remove('hidden');
        } else if (this.game.state === 'GAME_COMPLETE') {
            this.hideAllScreens();
            this.ui.gameComplete.classList.remove('hidden');
        }

        // Update HUD
        if (this.game.state === 'PLAYING') {
            this.updateHUD();
        }

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    start() {
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    }
}

// Initialize and start the game
const app = new DriftApp();
app.start();
