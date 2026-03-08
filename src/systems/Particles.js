import { Vector } from '../entities/Entity';

export class Particle {
    constructor(x, y, color) {
        this.pos = new Vector(x, y);
        this.vel = new Vector((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);
        this.acc = new Vector(0, 0);
        this.lifespan = 255;
        this.color = color;
        this.size = Math.random() * 3 + 1;
    }

    update() {
        this.vel.add(this.acc);
        this.pos.add(this.vel);
        this.lifespan -= 4;
        this.acc.mult(0);
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.lifespan / 255;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.pos.x, this.pos.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.lifespan <= 0;
    }
}

export class Shockwave {
    constructor(x, y, maxRadius, color) {
        this.pos = new Vector(x, y);
        this.radius = 0;
        this.maxRadius = maxRadius;
        this.color = color;
        this.lifespan = 255;
    }

    update() {
        this.radius += (this.maxRadius - this.radius) * 0.15;
        this.lifespan -= 8;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.lifespan / 255;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(this.pos.x, this.pos.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    isDead() {
        return this.lifespan <= 0;
    }
}

export class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, count = 5, color = 'rgba(255, 255, 255, 0.5)') {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    emitShockwave(x, y, radius = 100, color = 'rgba(255, 255, 255, 0.5)') {
        this.particles.push(new Shockwave(x, y, radius, color));
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].isDead()) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        for (const p of this.particles) {
            p.draw(ctx);
        }
    }
}
