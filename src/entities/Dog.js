import { Entity, Vector } from './Entity';

export class Dog extends Entity {
    constructor(x, y) {
        super(x, y, 20); // Doubled from 10
        this.maxSpeed = 5;
        this.maxForce = 0.5;
        this.target = new Vector(x, y);
        this.lastBark = 0;
        this.barkCooldown = 2000;
        this.barkRadius = 150;
        this.isBarked = false; // Transient state for one frame
        this.alpha = 1;
    }

    setTarget(x, y) {
        this.target.x = x;
        this.target.y = y;
    }

    bark() {
        const now = Date.now();
        if (now - this.lastBark > this.barkCooldown) {
            this.lastBark = now;
            this.isBarked = true;
            return true;
        }
        return false;
    }

    update(obstacles) {
        const steer = this.seek(this.target);
        const avoidance = this.avoidObstacles(obstacles);
        avoidance.mult(2.0);

        this.applyForce(steer);
        this.applyForce(avoidance);
        super.update();

        // Reset bark state after one update cycle
        if (this.isBarked) {
            this.isBarked = false;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.pos.x, this.pos.y);
        ctx.rotate(Math.atan2(this.vel.y, this.vel.x));

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(0, 12, 24, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Body
        ctx.fillStyle = '#b45309'; // Amber 700
        ctx.beginPath();
        ctx.ellipse(0, 0, 24, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // Ears
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.ellipse(-8, -10, 8, 4, Math.PI / 4, 0, Math.PI * 2);
        ctx.ellipse(-8, 10, 8, 4, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(16, 0, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
