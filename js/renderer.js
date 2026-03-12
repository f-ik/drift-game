/**
 * Rendering layer for Drift
 * Handles all visual effects: particle glow, trails, gravity wells, goal zone
 */

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;

        // Color palette
        this.colors = {
            background: '#0a0a0f',
            particle: '#ffffff',
            particleGlow: '#4dd0e1',
            trail: '#4dd0e1',
            goal: '#ffb300',
            weakWell: '#4dd0e1',
            strongWell: '#ffb300',
            grid: 'rgba(176, 190, 197, 0.05)'
        };

        // Screen shake state
        this.shakeOffset = { x: 0, y: 0 };
        this.shakeIntensity = 0;
        this.shakeDecay = 0.9;
    }

    clear() {
        this.ctx.fillStyle = this.colors.background;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Update screen shake
        if (this.shakeIntensity > 0.1) {
            this.shakeOffset.x = (Math.random() - 0.5) * this.shakeIntensity;
            this.shakeOffset.y = (Math.random() - 0.5) * this.shakeIntensity;
            this.shakeIntensity *= this.shakeDecay;
        } else {
            this.shakeOffset.x = 0;
            this.shakeOffset.y = 0;
            this.shakeIntensity = 0;
        }

        // Apply shake offset
        this.ctx.save();
        this.ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
    }

    applyShake(intensity = 10) {
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    }

    finishFrame() {
        this.ctx.restore();
    }

    drawGrid() {
        const gridSize = 50;
        this.ctx.strokeStyle = this.colors.grid;
        this.ctx.lineWidth = 1;

        for (let x = 0; x < this.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }

        for (let y = 0; y < this.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
    }

    drawParticle(particle) {
        const ctx = this.ctx;

        // Draw trail with fading opacity
        if (particle.trail.length > 1) {
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            for (let i = 1; i < particle.trail.length; i++) {
                const alpha = i / particle.trail.length;
                const prev = particle.trail[i - 1];
                const curr = particle.trail[i];

                ctx.strokeStyle = `rgba(77, 208, 225, ${alpha * 0.6})`;
                ctx.lineWidth = 3 * alpha;

                ctx.beginPath();
                ctx.moveTo(prev.x, prev.y);
                ctx.lineTo(curr.x, curr.y);
                ctx.stroke();
            }
        }

        // Draw outer glow
        const gradient = ctx.createRadialGradient(
            particle.pos.x, particle.pos.y, 0,
            particle.pos.x, particle.pos.y, particle.radius * 4
        );
        gradient.addColorStop(0, 'rgba(77, 208, 225, 0.8)');
        gradient.addColorStop(0.5, 'rgba(77, 208, 225, 0.3)');
        gradient.addColorStop(1, 'rgba(77, 208, 225, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(particle.pos.x, particle.pos.y, particle.radius * 4, 0, Math.PI * 2);
        ctx.fill();

        // Draw core with pulse
        const pulse = 1 + Math.sin(Date.now() * 0.003) * 0.1;
        const coreGradient = ctx.createRadialGradient(
            particle.pos.x, particle.pos.y, 0,
            particle.pos.x, particle.pos.y, particle.radius * pulse
        );
        coreGradient.addColorStop(0, '#ffffff');
        coreGradient.addColorStop(0.7, '#4dd0e1');
        coreGradient.addColorStop(1, 'rgba(77, 208, 225, 0.5)');

        ctx.fillStyle = coreGradient;
        ctx.beginPath();
        ctx.arc(particle.pos.x, particle.pos.y, particle.radius * pulse, 0, Math.PI * 2);
        ctx.fill();
    }

    drawGravityWell(well) {
        const ctx = this.ctx;
        const isStrong = Math.abs(well.strength) > 5000;
        const baseColor = isStrong ? this.colors.strongWell : this.colors.weakWell;

        // Draw concentric rings
        const ringCount = 3;
        for (let i = 0; i < ringCount; i++) {
            const t = (well.rotation + i * 0.5) % 1;
            const radius = well.radius * (1 + i * 0.3);
            const alpha = 0.4 - (t * 0.3);

            ctx.strokeStyle = isStrong
                ? `rgba(255, 179, 0, ${alpha})`
                : `rgba(77, 208, 225, ${alpha})`;
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.arc(well.pos.x, well.pos.y, radius, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Draw center glow
        const gradient = ctx.createRadialGradient(
            well.pos.x, well.pos.y, 0,
            well.pos.x, well.pos.y, well.radius * 0.5
        );

        if (isStrong) {
            gradient.addColorStop(0, 'rgba(255, 179, 0, 0.6)');
            gradient.addColorStop(1, 'rgba(255, 179, 0, 0)');
        } else {
            gradient.addColorStop(0, 'rgba(77, 208, 225, 0.6)');
            gradient.addColorStop(1, 'rgba(77, 208, 225, 0)');
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(well.pos.x, well.pos.y, well.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }

    drawGoal(goal) {
        const ctx = this.ctx;
        const pulseScale = 1 + Math.sin(goal.pulse) * 0.1;

        // Outer pulsing ring
        ctx.strokeStyle = `rgba(255, 179, 0, ${0.6 + Math.sin(goal.pulse) * 0.2})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(goal.pos.x, goal.pos.y, goal.radius * pulseScale, 0, Math.PI * 2);
        ctx.stroke();

        // Inner ring
        ctx.strokeStyle = 'rgba(255, 179, 0, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(goal.pos.x, goal.pos.y, goal.radius * 0.7, 0, Math.PI * 2);
        ctx.stroke();

        // Center glow
        const gradient = ctx.createRadialGradient(
            goal.pos.x, goal.pos.y, 0,
            goal.pos.x, goal.pos.y, goal.radius * 0.5
        );
        gradient.addColorStop(0, 'rgba(255, 179, 0, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 179, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(goal.pos.x, goal.pos.y, goal.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        this.canvas.width = width;
        this.canvas.height = height;
    }
}
