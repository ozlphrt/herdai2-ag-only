import { Entity, Vector } from './Entity';

export class Sheep extends Entity {
    constructor(x, y, type = 'standard') {
        super(x, y, 6);
        this.type = type;
        this.initType(type);
        this.wobble = Math.random() * Math.PI * 2;
        this.angle = 0;
        this.alpha = 1;
    }

    initType(type) {
        switch (type) {
            case 'ram':
                this.radius = 16;
                this.maxSpeed = 1.0;
                this.maxForce = 0.03;
                this.fleeRadius = 80; // Stubborn
                this.color = '#e2e8f0'; // Slightly grey
                this.weights = { dog: 1.5, sep: 1.0, coh: 2.0, obs: 5.0 };
                break;
            case 'lamb':
                this.radius = 8;
                this.maxSpeed = 2.5;
                this.maxForce = 0.15;
                this.fleeRadius = 180; // Skittish
                this.color = '#ffffff';
                this.weights = { dog: 4.0, sep: 2.0, coh: 0.2, obs: 5.0 };
                break;
            case 'black':
                this.radius = 12;
                this.maxSpeed = 1.8;
                this.maxForce = 0.08;
                this.fleeRadius = 130;
                this.color = '#1e293b'; // Black!
                this.weights = { dog: 2.5, sep: 5.0, coh: -0.5, obs: 5.0 }; // Separates from others
                break;
            case 'standard':
            default:
                this.radius = 12;
                this.maxSpeed = 1.5 + Math.random() * 0.5;
                this.maxForce = 0.05;
                this.fleeRadius = 120;
                this.color = '#ffffff';
                this.weights = { dog: 2.5, sep: 1.5, coh: 0.5, obs: 5.0 };
                break;
        }
    }

    behaviors(dog, others, obstacles) {
        let dogFleeRadius = this.fleeRadius;
        let dogFleeMult = this.weights.dog;

        // Check for bark power-up
        if (dog.isBarked) {
            const d = this.pos.dist(dog.pos);
            if (d < dog.barkRadius) {
                dogFleeRadius = dog.barkRadius;
                dogFleeMult = 8.0; // Violent push works on all types
            }
        }

        const dogFlee = this.flee(dog.pos, dogFleeRadius);
        const flockSeparation = this.separate(others);
        const flockCohesion = this.cohesion(others);
        const obstacleAvoidance = this.avoidObstacles(obstacles);

        dogFlee.mult(dogFleeMult);
        flockSeparation.mult(this.weights.sep);
        flockCohesion.mult(this.weights.coh);
        obstacleAvoidance.mult(this.weights.obs);

        this.applyForce(dogFlee);
        this.applyForce(flockSeparation);
        this.applyForce(flockCohesion);
        this.applyForce(obstacleAvoidance);
    }

    separate(others) {
        const desiredSeparation = 25;
        let steer = new Vector(0, 0);
        let count = 0;

        for (const other of others) {
            const d = this.pos.dist(other.pos);
            if (d > 0 && d < desiredSeparation) {
                const diff = Vector.sub(this.pos, other.pos);
                diff.normalize();
                diff.div(d);
                steer.add(diff);
                count++;
            }
        }

        if (count > 0) {
            steer.div(count);
        }

        if (steer.mag() > 0) {
            steer.normalize();
            steer.mult(this.maxSpeed);
            steer.sub(this.vel);
            steer.limit(this.maxForce);
        }
        return steer;
    }

    cohesion(others) {
        const neighborDist = 50;
        let sum = new Vector(0, 0);
        let count = 0;

        for (const other of others) {
            const d = this.pos.dist(other.pos);
            if (d > 0 && d < neighborDist) {
                sum.add(other.pos);
                count++;
            }
        }

        if (count > 0) {
            sum.div(count);
            return this.seek(sum);
        }
        return new Vector(0, 0);
    }

    draw(ctx) {
        this.wobble += this.vel.mag() * 0.1;
        const s = Math.sin(this.wobble) * 1.5;

        // Smoothly rotate towards velocity
        const targetAngle = Math.atan2(this.vel.y, this.vel.x);
        let diff = targetAngle - this.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        this.angle += diff * 0.1;

        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.pos.x, this.pos.y);
        ctx.rotate(this.angle);

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.ellipse(0, this.radius * 0.6, this.radius * 1.2, this.radius * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, (this.radius * 1.3) + s, this.radius - s, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.fillStyle = this.type === 'black' ? '#ffffff' : '#1e293b'; // White eyes/head for black sheep
        ctx.beginPath();
        ctx.arc(this.radius * 1.1, 0, this.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
