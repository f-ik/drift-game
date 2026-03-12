/**
 * Physics engine for Drift
 * Uses Verlet integration for smooth, stable particle motion
 */

export class Vec2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    add(v) {
        return new Vec2(this.x + v.x, this.y + v.y);
    }

    sub(v) {
        return new Vec2(this.x - v.x, this.y - v.y);
    }

    mul(scalar) {
        return new Vec2(this.x * scalar, this.y * scalar);
    }

    lengthSq() {
        return this.x * this.x + this.y * this.y;
    }

    length() {
        return Math.sqrt(this.lengthSq());
    }

    normalize() {
        const len = this.length();
        return len > 0 ? this.mul(1 / len) : new Vec2(0, 0);
    }

    copy() {
        return new Vec2(this.x, this.y);
    }
}

export class Particle {
    constructor(x, y) {
        this.pos = new Vec2(x, y);
        this.prevPos = new Vec2(x, y);
        this.acc = new Vec2(0, 0);
        this.vel = new Vec2(0, 0);
        this.radius = 6;
        this.trail = [];
        this.maxTrailLength = 30;
    }

    applyForce(force) {
        this.acc = this.acc.add(force);
    }

    // Verlet integration for smooth motion
    update(dt) {
        this.vel = this.pos.sub(this.prevPos);
        this.prevPos = this.pos.copy();

        // Add trail point
        this.trail.push(this.pos.copy());
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }

        // pos = pos + vel + acc * dt^2
        this.pos = this.pos.add(this.vel).add(this.acc.mul(dt * dt));

        // Reset acceleration
        this.acc = new Vec2(0, 0);
    }

    reset(x, y) {
        this.pos = new Vec2(x, y);
        this.prevPos = new Vec2(x, y);
        this.acc = new Vec2(0, 0);
        this.trail = [];
    }
}

export class GravityWell {
    constructor(x, y, strength) {
        this.pos = new Vec2(x, y);
        this.strength = strength;
        this.radius = Math.max(20, Math.abs(strength) / 10);
        this.rotation = 0;
    }

    applyGravity(particle) {
        const diff = this.pos.sub(particle.pos);
        const distSq = diff.lengthSq();

        // Avoid singularity at well center
        if (distSq < 100) return;

        // Inverse-square law with tuned falloff
        const force = diff.normalize().mul(this.strength / distSq);
        particle.applyForce(force);
    }

    update(dt) {
        this.rotation += dt * 0.5; // Gentle rotation for visual effect
    }
}

export class Goal {
    constructor(x, y, radius = 30) {
        this.pos = new Vec2(x, y);
        this.radius = radius;
        this.pulse = 0;
    }

    contains(particle) {
        const dist = particle.pos.sub(this.pos).length();
        return dist < this.radius;
    }

    update(dt) {
        this.pulse += dt * 3;
    }
}

export class Boundary {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    constrainParticle(particle) {
        const margin = particle.radius;
        let hadCollision = false;

        if (particle.pos.x < this.x + margin) {
            particle.pos.x = this.x + margin;
            particle.prevPos.x = particle.pos.x + 1; // Bounce effect
            hadCollision = true;
        }
        if (particle.pos.x > this.x + this.width - margin) {
            particle.pos.x = this.x + this.width - margin;
            particle.prevPos.x = particle.pos.x - 1;
            hadCollision = true;
        }
        if (particle.pos.y < this.y + margin) {
            particle.pos.y = this.y + margin;
            particle.prevPos.y = particle.pos.y + 1;
            hadCollision = true;
        }
        if (particle.pos.y > this.y + this.height - margin) {
            particle.pos.y = this.y + this.height - margin;
            particle.prevPos.y = particle.pos.y - 1;
            hadCollision = true;
        }

        return hadCollision;
    }
}
