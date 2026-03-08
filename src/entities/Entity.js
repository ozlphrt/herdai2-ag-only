export class Vector {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    add(v) {
        this.x += v.x;
        this.y += v.y;
        return this;
    }

    sub(v) {
        this.x -= v.x;
        this.y -= v.y;
        return this;
    }

    mult(n) {
        this.x *= n;
        this.y *= n;
        return this;
    }

    div(n) {
        this.x /= n;
        this.y /= n;
        return this;
    }

    copy() {
        return new Vector(this.x, this.y);
    }

    mag() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    normalize() {
        const m = this.mag();
        if (m > 0) this.div(m);
        return this;
    }

    limit(max) {
        if (this.mag() > max) {
            this.normalize();
            this.mult(max);
        }
        return this;
    }

    dist(v) {
        const dx = this.x - v.x;
        const dy = this.y - v.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    static sub(v1, v2) {
        return new Vector(v1.x - v2.x, v1.y - v2.y);
    }

    static dist(v1, v2) {
        return v1.dist(v2);
    }
}

export class Entity {
    constructor(x, y, radius) {
        this.pos = new Vector(x, y);
        this.vel = new Vector(0, 0);
        this.acc = new Vector(0, 0);
        this.radius = radius;
        this.maxSpeed = 2;
        this.maxForce = 0.1;
    }

    applyForce(force) {
        this.acc.add(force);
    }

    update() {
        this.vel.add(this.acc);
        this.vel.limit(this.maxSpeed);
        this.pos.add(this.vel);
        this.acc.mult(0);
    }

    seek(target) {
        const desired = Vector.sub(target, this.pos);
        desired.normalize();
        desired.mult(this.maxSpeed);
        const steer = Vector.sub(desired, this.vel);
        steer.limit(this.maxForce);
        return steer;
    }

    flee(target, range = 100) {
        const d = this.pos.dist(target);
        if (d < range) {
            const desired = Vector.sub(this.pos, target);
            desired.normalize();
            desired.mult(this.maxSpeed);
            const steer = Vector.sub(desired, this.vel);
            steer.limit(this.maxForce);
            return steer;
        }
        return new Vector(0, 0);
    }

    avoidObstacles(obstacles) {
        const lookAhead = 40;
        let steer = new Vector(0, 0);
        const ahead = this.vel.copy().normalize().mult(lookAhead).add(this.pos);

        for (const obs of obstacles) {
            const bounds = obs.getBounds();
            // Simple circle vs AABB or point in rect check for "ahead"
            if (ahead.x > bounds.left - 10 && ahead.x < bounds.right + 10 &&
                ahead.y > bounds.top - 10 && ahead.y < bounds.bottom + 10) {

                const center = new Vector(bounds.left + (bounds.right - bounds.left) / 2, bounds.top + (bounds.bottom - bounds.top) / 2);
                const avoidance = Vector.sub(ahead, center);
                avoidance.normalize().mult(this.maxSpeed);
                steer.add(avoidance);
            }
        }

        if (steer.mag() > 0) {
            steer.limit(this.maxForce * 2);
        }
        return steer;
    }

    resolveCollision(obstacle) {
        if (obstacle.type === 'gate' && obstacle.isOpen) return;

        const bounds = obstacle.getBounds();

        // Find the closest point on the rectangle to the circle center
        const closestX = Math.max(bounds.left, Math.min(this.pos.x, bounds.right));
        const closestY = Math.max(bounds.top, Math.min(this.pos.y, bounds.bottom));

        // Calculate distance between circle center and closest point
        const distanceX = this.pos.x - closestX;
        const distanceY = this.pos.y - closestY;
        const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);

        if (distanceSquared < (this.radius * this.radius)) {
            const distance = Math.sqrt(distanceSquared);
            const overlap = this.radius - distance;

            // If circle center is exactly on the closest point, push out randomly or along velocity
            if (distance === 0) {
                const pushX = Math.random() > 0.5 ? 1 : -1;
                this.pos.x += pushX * this.radius;
                return;
            }

            // Push the circle away from the closest point
            this.pos.x += (distanceX / distance) * overlap;
            this.pos.y += (distanceY / distance) * overlap;

            // Dampen velocity along the collision normal
            const normal = new Vector(distanceX / distance, distanceY / distance);
            const dot = this.vel.x * normal.x + this.vel.y * normal.y;
            if (dot < 0) {
                this.vel.x -= 1.2 * dot * normal.x;
                this.vel.y -= 1.2 * dot * normal.y;
            }
        }
    }
}
