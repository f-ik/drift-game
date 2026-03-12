/**
 * Procedural level generation for Drift
 * Creates varied challenges with increasing difficulty
 */

import { GravityWell, Goal } from './physics.js';

export class LevelGenerator {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.levels = this.generateLevels();
    }

    generateLevels() {
        return [
            this.level1_Tutorial(),
            this.level2_Slingshot(),
            this.level3_Maze(),
            this.level4_Binary(),
            this.level5_Chaos(),
        ];
    }

    level1_Tutorial() {
        // Simple level: one weak well, direct path
        return {
            number: 1,
            name: 'Tutorial',
            startPos: { x: this.width * 0.2, y: this.height * 0.5 },
            wells: [
                new GravityWell(this.width * 0.5, this.height * 0.5, 3000)
            ],
            goal: new Goal(this.width * 0.8, this.height * 0.5, 35)
        };
    }

    level2_Slingshot() {
        // Two wells creating a slingshot path
        return {
            number: 2,
            name: 'Slingshot',
            startPos: { x: this.width * 0.2, y: this.height * 0.3 },
            wells: [
                new GravityWell(this.width * 0.4, this.height * 0.5, 4000),
                new GravityWell(this.width * 0.6, this.height * 0.5, 4000)
            ],
            goal: new Goal(this.width * 0.8, this.height * 0.7, 35)
        };
    }

    level3_Maze() {
        // Grid of weak wells creating a maze-like effect
        return {
            number: 3,
            name: 'Maze',
            startPos: { x: this.width * 0.1, y: this.height * 0.5 },
            wells: [
                new GravityWell(this.width * 0.3, this.height * 0.3, 3500),
                new GravityWell(this.width * 0.5, this.height * 0.5, -4000), // Repulsive!
                new GravityWell(this.width * 0.3, this.height * 0.7, 3500),
                new GravityWell(this.width * 0.7, this.height * 0.5, 3500)
            ],
            goal: new Goal(this.width * 0.9, this.height * 0.5, 30)
        };
    }

    level4_Binary() {
        // Two strong wells - tight navigation required
        return {
            number: 4,
            name: 'Binary',
            startPos: { x: this.width * 0.5, y: this.height * 0.1 },
            wells: [
                new GravityWell(this.width * 0.35, this.height * 0.5, 6000),
                new GravityWell(this.width * 0.65, this.height * 0.5, 6000)
            ],
            goal: new Goal(this.width * 0.5, this.height * 0.9, 30)
        };
    }

    level5_Chaos() {
        // Many wells of varying strength - complex field
        return {
            number: 5,
            name: 'Chaos',
            startPos: { x: this.width * 0.1, y: this.height * 0.1 },
            wells: [
                new GravityWell(this.width * 0.25, this.height * 0.25, 4000),
                new GravityWell(this.width * 0.5, this.height * 0.3, -3000), // Repulsive
                new GravityWell(this.width * 0.75, this.height * 0.25, 4000),
                new GravityWell(this.width * 0.3, this.height * 0.6, 5000),
                new GravityWell(this.width * 0.7, this.height * 0.65, 5000),
                new GravityWell(this.width * 0.5, this.height * 0.75, 3500)
            ],
            goal: new Goal(this.width * 0.9, this.height * 0.9, 30)
        };
    }

    getLevel(number) {
        return this.levels[number - 1] || null;
    }

    getTotalLevels() {
        return this.levels.length;
    }
}
