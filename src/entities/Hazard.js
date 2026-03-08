import { Vector } from './Entity';

export class Hazard {
    constructor(x, y, w, h, type) {
        this.pos = new Vector(x, y);
        this.width = w;
        this.height = h;
        this.type = type; // 'mud', 'grass', 'wind'
        this.params = this.getParamsForType(type);
    }

    getParamsForType(type) {
        switch (type) {
            case 'mud':
                return { speedMultiplier: 0.4, color: 'rgba(92, 64, 51, 0.4)' };
            case 'grass':
                return { alpha: 0.3, color: 'rgba(34, 197, 94, 0.6)' };
            case 'wind':
                return { force: new Vector(0.5, 0), color: 'rgba(255, 255, 255, 0.1)' };
            default:
                return {};
        }
    }

    contains(pos) {
        return pos.x > this.pos.x && pos.x < this.pos.x + this.width &&
            pos.y > this.pos.y && pos.y < this.pos.y + this.height;
    }

    draw(ctx) {
        ctx.fillStyle = this.params.color;

        if (this.type === 'mud') {
            // Draw puddle shape
            ctx.beginPath();
            ctx.ellipse(this.pos.x + this.width / 2, this.pos.y + this.height / 2, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'grass') {
            // Draw rounded rect for tall grass
            ctx.beginPath();
            ctx.roundRect(this.pos.x, this.pos.y, this.width, this.height, 10);
            ctx.fill();

            // Draw some blade details
            ctx.strokeStyle = 'rgba(20, 80, 40, 0.4)';
            ctx.lineWidth = 1;
            for (let i = 0; i < 5; i++) {
                const bx = this.pos.x + Math.random() * this.width;
                const by = this.pos.y + Math.random() * this.height;
                ctx.beginPath();
                ctx.moveTo(bx, by);
                ctx.lineTo(bx + 5, by - 10);
                ctx.stroke();
            }
        } else if (this.type === 'wind') {
            // Draw subtle streaks
            ctx.fillRect(this.pos.x, this.pos.y, this.width, this.height);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 1;

            const force = this.params.force || { x: 0.5, y: 0 };
            const time = Date.now() * 0.005;
            const streakCount = 8;

            for (let i = 0; i < streakCount; i++) {
                // Use i to create "stable" pseudo-random vertical positions
                const seed = (i * 13.37) % 1;
                const offsetY = this.height * seed;

                // Animation based on force strength and direction
                const speed = 100; // base speed
                const progress = (time * speed + i * (this.width / streakCount)) % this.width;

                const startX = this.pos.x + progress;
                const startY = this.pos.y + offsetY;

                // Draw a short streak
                ctx.beginPath();
                ctx.moveTo(startX, startY);
                // Streak length depends on speed
                const endX = startX + 25 * (force.x > 0 ? 1 : -1);
                const endY = startY + 25 * (force.y || 0); // Handle pure horizontal wind
                ctx.lineTo(endX, endY);
                ctx.stroke();

                // Draw chevron
                const arrowSize = 4;
                const dirX = force.x > 0 ? 1 : -1;
                ctx.beginPath();
                ctx.moveTo(endX - arrowSize * dirX, endY - arrowSize);
                ctx.lineTo(endX, endY);
                ctx.lineTo(endX - arrowSize * dirX, endY + arrowSize);
                ctx.stroke();

                // Wrap around visual for streaks crossing the right boundary
                if (startX + 30 > this.pos.x + this.width) {
                    const wrapX = startX - this.width;
                    const wrapEndX = wrapX + 25 * (force.x > 0 ? 1 : -1);
                    const wrapEndY = startY + 25 * (force.y || 0);

                    ctx.beginPath();
                    ctx.moveTo(wrapX, startY);
                    ctx.lineTo(wrapEndX, wrapEndY);
                    ctx.stroke();

                    // Chevron on wrapped streak
                    ctx.beginPath();
                    ctx.moveTo(wrapEndX - arrowSize * dirX, wrapEndY - arrowSize);
                    ctx.lineTo(wrapEndX, wrapEndY);
                    ctx.lineTo(wrapEndX - arrowSize * dirX, wrapEndY + arrowSize);
                    ctx.stroke();
                }
            }
        }
    }
}
