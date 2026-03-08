import { Vector } from './Entity';

export class Obstacle {
    constructor(x, y, width, height, type = 'fence') {
        this.pos = new Vector(x, y);
        this.width = width;
        this.height = height;
        this.type = type; // 'fence', 'rock', 'bush', 'gate'
        this.isOpen = false;
        this.toggleCooldown = 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.pos.x, this.pos.y);

        if (this.type === 'fence') {
            this.drawFence(ctx);
        } else if (this.type === 'rock') {
            this.drawRock(ctx);
        } else if (this.type === 'bush') {
            this.drawBush(ctx);
        } else if (this.type === 'gate') {
            this.drawGate(ctx);
        }

        ctx.restore();
    }

    drawFence(ctx) {
        ctx.strokeStyle = '#78350f'; // Amber 900
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';

        // Horizontal rails
        ctx.beginPath();
        ctx.moveTo(0, this.height * 0.3);
        ctx.lineTo(this.width, this.height * 0.3);
        ctx.moveTo(0, this.height * 0.7);
        ctx.lineTo(this.width, this.height * 0.7);
        ctx.stroke();

        // Vertical posts
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(this.width * 0.2, 0);
        ctx.lineTo(this.width * 0.2, this.height);
        ctx.moveTo(this.width * 0.8, 0);
        ctx.lineTo(this.width * 0.8, this.height);
        ctx.stroke();
    }

    drawRock(ctx) {
        ctx.fillStyle = '#475569'; // Slate 600
        ctx.beginPath();
        ctx.moveTo(0, this.height * 0.8);
        ctx.lineTo(this.width * 0.2, this.height * 0.2);
        ctx.lineTo(this.width * 0.6, 0);
        ctx.lineTo(this.width, this.height * 0.4);
        ctx.lineTo(this.width * 0.9, this.height);
        ctx.closePath();
        ctx.fill();

        // Highlight
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(this.width * 0.2, this.height * 0.2);
        ctx.lineTo(this.width * 0.5, this.height * 0.1);
        ctx.lineTo(this.width * 0.4, this.height * 0.4);
        ctx.fill();
    }

    drawBush(ctx) {
        ctx.fillStyle = '#166534'; // Green 800
        const radius = Math.min(this.width, this.height) / 2;
        ctx.beginPath();
        ctx.arc(radius, radius, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(radius * 0.7, radius * 0.7, radius * 0.6, 0, Math.PI * 2);
        ctx.fill();
    }

    drawGate(ctx) {
        const color = this.isOpen ? '#4ade80' : '#f43f5e'; // Green if open, Red if closed
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;

        // Gate Frame
        ctx.strokeRect(0, 0, this.width, this.height);

        // Diagonal cross
        if (!this.isOpen) {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(this.width, this.height);
            ctx.moveTo(this.width, 0);
            ctx.lineTo(0, this.height);
            ctx.stroke();
        } else {
            // Open indicator (subtle bars on sides)
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.lineTo(0, this.height);
            ctx.moveTo(this.width, 0); ctx.lineTo(this.width, this.height);
            ctx.stroke();
        }

        // Status light
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(this.width / 2, this.height / 2, 4, 0, Math.PI * 2);
        ctx.fill();

        if (!this.isOpen) {
            ctx.globalAlpha = 0.2;
            ctx.fillRect(0, 0, this.width, this.height);
            ctx.globalAlpha = 1.0;
        }
    }

    toggle() {
        if (Date.now() - this.toggleCooldown > 1000) {
            this.isOpen = !this.isOpen;
            this.toggleCooldown = Date.now();
            return true;
        }
        return false;
    }

    // AABB collision helper
    getBounds() {
        return {
            left: this.pos.x,
            right: this.pos.x + this.width,
            top: this.pos.y,
            bottom: this.pos.y + this.height
        };
    }
}
