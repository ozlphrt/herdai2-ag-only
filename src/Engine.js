import { Dog } from './entities/Dog';
import { Sheep } from './entities/Sheep';
import { Obstacle } from './entities/Obstacle';
import { Hazard } from './entities/Hazard';
import { LEVELS } from './data/Levels';
import { ParticleSystem } from './systems/Particles';
import { modal } from './systems/Modal';

export class Engine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.entities = [];
        this.dog = null;
        this.vWidth = 800;
        this.vHeight = 800;
        this.scale = 1;
        this.offsetX = 0;
        this.offsetY = 0;

        this.particles = new ParticleSystem();
        this.running = false;
        this.pennedCount = 0;
        this.startTime = Date.now();

        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.loadLevel(0);
        this.setupInput();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        // Adaptive coordinate system
        // Width is fixed at 800, Height scales with aspect ratio
        this.scale = this.canvas.width / this.vWidth;
        this.vHeight = this.canvas.height / this.scale;

        // No offsets - world fills the screen
        this.offsetX = 0;
        this.offsetY = 0;
    }

    static getStoredLevel() {
        const stored = localStorage.getItem('herdai2_current_level');
        return stored ? parseInt(stored, 10) : 0;
    }

    loadLevel(index) {
        this.currentLevelIndex = index;
        localStorage.setItem('herdai2_current_level', index);
        const level = LEVELS[index];
        this.entities = [];
        this.obstacles = [];
        this.hazards = [];
        this.levelCompleted = false;
        this.running = true;

        // Center level content if it's designed for a 800x800 square
        // Most levels are built assuming 800x800 world
        this.levelOffsetY = (this.vHeight - 800) / 2;

        // Multi-pen support
        this.pens = (level.pens || [level.pen || { x: 20, y: 20, w: 150, h: 150 }]).map(p => ({
            ...p,
            y: (p.y || 0) + this.levelOffsetY, // Apply vertical centering
            type: p.type || 'any',
            currentCount: 0,
            newCount: 0
        }));
        this.pen = this.pens[0];

        // Update Level Number UI
        const levelNumEl = document.getElementById('level-number');
        if (levelNumEl) levelNumEl.textContent = index + 1;

        this.dog = new Dog(this.vWidth / 2, this.vHeight / 2);

        // Helper to find a spawn position outside of pens
        const getSafeSpawnPos = () => {
            let x, y, safe;
            let attempts = 0;
            do {
                x = Math.random() * (this.vWidth - 200) + 100;
                y = Math.random() * 600 + 100 + this.levelOffsetY;
                safe = true;
                for (const p of this.pens) {
                    if (x > p.x - 20 && x < p.x + p.w + 20 && y > p.y - 20 && y < p.y + p.h + 20) {
                        safe = false;
                        break;
                    }
                }
                attempts++;
                // Fallback after 50 attempts to prevent infinite loading loops on cramped levels
            } while (!safe && attempts < 50);
            return { x, y };
        };

        if (level.sheepConfig) {
            for (const config of level.sheepConfig) {
                for (let i = 0; i < config.count; i++) {
                    const pos = getSafeSpawnPos();
                    this.entities.push(new Sheep(pos.x, pos.y, config.type));
                }
            }
        } else {
            for (let i = 0; i < level.sheepCount; i++) {
                const pos = getSafeSpawnPos();
                this.entities.push(new Sheep(pos.x, pos.y));
            }
        }

        if (level.obstacles) {
            for (const obs of level.obstacles) {
                this.obstacles.push(new Obstacle(obs.x, obs.y + this.levelOffsetY, obs.w, obs.h, obs.type));
            }
        }

        if (level.hazards) {
            for (const h of level.hazards) {
                this.hazards.push(new Hazard(h.x, h.y + this.levelOffsetY, h.w, h.h, h.type));
            }
        }
    }

    restartLevel() {
        this.loadLevel(this.currentLevelIndex);
    }

    setupInput() {
        let lastTap = 0;

        const updateDogTarget = (e) => {
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;

            // Map screen coords back to virtual world coords
            const x = (clientX - this.offsetX) / this.scale;
            const y = (clientY - this.offsetY) / this.scale;

            this.dog.setTarget(x, y);
        };

        const setImmersive = (immersive) => {
            const ui = document.getElementById('ui-container');
            if (ui) {
                if (immersive) ui.classList.add('immersive-mode');
                else ui.classList.remove('immersive-mode');
            }
        };

        const handleBark = () => {
            if (this.dog.bark()) {
                this.particles.emitShockwave(this.dog.pos.x, this.dog.pos.y, this.dog.barkRadius, 'rgba(251, 191, 36, 0.4)');
            }
        };

        this.canvas.addEventListener('mousemove', updateDogTarget);
        this.canvas.addEventListener('mousedown', (e) => {
            setImmersive(true);
            const now = Date.now();
            if (now - lastTap < 300) {
                handleBark();
            }
            lastTap = now;
        });
        window.addEventListener('mouseup', () => setImmersive(false));

        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            updateDogTarget(e);
        }, { passive: false });

        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            setImmersive(true);
            const now = Date.now();
            if (now - lastTap < 300) {
                handleBark();
            }
            lastTap = now;
            updateDogTarget(e);
        }, { passive: false });

        this.canvas.addEventListener('touchend', () => setImmersive(false));
        this.canvas.addEventListener('touchcancel', () => setImmersive(false));

        // UI Hook for Bark button if it exists
        const barkBtn = document.getElementById('bark-btn');
        if (barkBtn) barkBtn.addEventListener('click', handleBark);
    }

    start() {
        this.running = true;
        this.startTime = Date.now();
        this.loop();
    }

    loop() {
        if (!this.running) return;

        this.update();
        this.draw();
        this.updateUI();
        this.particles.update();
        requestAnimationFrame(() => this.loop());
    }

    updateUI() {
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const secs = (elapsed % 60).toString().padStart(2, '0');

        const herdedEl = document.getElementById('herded-count');
        const timerEl = document.getElementById('timer');

        const totalPenned = this.pens.reduce((sum, pen) => sum + (pen.currentCount || 0), 0);
        const level = LEVELS[this.currentLevelIndex];

        if (herdedEl) herdedEl.textContent = `${totalPenned}/${level.targetPenned}`;
        if (timerEl) timerEl.textContent = `${mins}:${secs}`;

        // Check level completion
        if (totalPenned >= level.targetPenned && !this.levelCompleted) {
            this.completeLevel();
        }
    }

    async completeLevel() {
        this.levelCompleted = true;

        const nextLevel = this.currentLevelIndex + 1;
        if (nextLevel < LEVELS.length) {
            const confirmed = await modal.confirm(
                'Level Complete!',
                `Excellent herding! Would you like to proceed to ${LEVELS[nextLevel].name}?`,
                'Proceed',
                'Stay'
            );

            if (confirmed) {
                this.loadLevel(nextLevel);
            }
        } else {
            await modal.alert('Victory!', "All levels cleared! You've proven yourself a master herder.");
            location.reload();
        }
    }

    update() {
        // Reset modifiers and pen counts
        this.dog.maxSpeed = 5;
        this.dog.alpha = 1;

        for (const pen of this.pens) {
            pen.newCount = 0;
        }

        for (const hazard of this.hazards) {
            if (hazard.contains(this.dog.pos)) {
                if (hazard.type === 'mud') this.dog.maxSpeed *= hazard.params.speedMultiplier;
                if (hazard.type === 'wind') this.dog.applyForce(hazard.params.force);
                // Dog doesn't get transparency from grass, usually
            }
        }

        this.dog.update(this.obstacles);

        // Resolve dog collisions with obstacles and handle gates
        for (const obs of this.obstacles) {
            this.dog.resolveCollision(obs);

            if (obs.type === 'gate') {
                const d = this.dog.pos.dist(obs.pos);
                // Basic proximity check for gate center
                if (d < 50) {
                    if (obs.toggle()) {
                        this.particles.emit(obs.pos.x + obs.width / 2, obs.pos.y + obs.height / 2, 10, obs.isOpen ? '#4ade80' : '#f43f5e');
                    }
                }
            }
        }

        // Emit particles for dog movement
        if (this.dog.vel.mag() > 1) {
            this.particles.emit(this.dog.pos.x, this.dog.pos.y, 1, 'rgba(251, 191, 36, 0.2)');
        }

        let currentPenned = 0;
        for (const sheep of this.entities) {
            // Reset modifiers
            sheep.maxSpeed = 2;
            sheep.alpha = 1;

            for (const hazard of this.hazards) {
                if (hazard.contains(sheep.pos)) {
                    if (hazard.type === 'mud') sheep.maxSpeed *= hazard.params.speedMultiplier;
                    if (hazard.type === 'grass') sheep.alpha = hazard.params.alpha;
                    if (hazard.type === 'wind') sheep.applyForce(hazard.params.force);
                }
            }

            sheep.behaviors(this.dog, this.entities, this.obstacles);
            sheep.update();

            // Resolve sheep collisions with obstacles
            for (const obs of this.obstacles) {
                sheep.resolveCollision(obs);
            }

            this.boundaries(sheep);

            // Emit particles for sheep movement
            if (sheep.vel.mag() > 0.5) {
                this.particles.emit(sheep.pos.x, sheep.pos.y, 1, 'rgba(255, 255, 255, 0.1)');
            }

            // Check if sheep is in any pen
            for (const pen of this.pens) {
                if (this.isInSpecificPen(sheep.pos, pen)) {
                    // Check type requirement (safe check)
                    const pType = pen.type || 'any';
                    const sType = sheep.type || 'standard';

                    if (pType === 'any' ||
                        (pType === 'white' && sType !== 'black') ||
                        (pType === 'black' && sType === 'black')) {
                        pen.newCount++;
                    }
                }
            }
        }

        // Finalize counts and handle effects
        let total = 0;
        for (const pen of this.pens) {
            if (pen.newCount > (pen.currentCount || 0)) {
                this.particles.emit(pen.x + pen.w / 2, pen.y + pen.h / 2, 20,
                    pen.type === 'black' ? 'rgba(50, 50, 50, 0.5)' : 'rgba(74, 222, 128, 0.5)');
            }
            pen.currentCount = pen.newCount;
            total += pen.currentCount;
        }

        this.pennedCount = total;
        this.boundaries(this.dog);
    }

    isInSpecificPen(pos, pen) {
        return pos.x > pen.x && pos.x < pen.x + pen.w &&
            pos.y > pen.y && pos.y < pen.y + pen.h;
    }

    isInPen(pos) {
        return this.isInSpecificPen(pos, this.pen);
    }

    boundaries(entity) {
        const d = 50; // Soft boundary distance
        const pad = entity.radius || 10; // Hard boundary padding

        const yMin = this.levelOffsetY || 0;
        const yMax = (this.levelOffsetY || 0) + 800;

        // Soft force to turn back
        if (entity.pos.x < d) entity.applyForce(entity.seek({ x: d, y: entity.pos.y }));
        if (entity.pos.x > this.vWidth - d) entity.applyForce(entity.seek({ x: this.vWidth - d, y: entity.pos.y }));
        if (entity.pos.y < yMin + d) entity.applyForce(entity.seek({ x: entity.pos.x, y: yMin + d }));
        if (entity.pos.y > yMax - d) entity.applyForce(entity.seek({ x: entity.pos.x, y: yMax - d }));

        // Hard clamp
        if (entity.pos.x < pad) {
            entity.pos.x = pad;
            entity.vel.x *= -0.5; // Bounce slightly
        }
        if (entity.pos.x > this.vWidth - pad) {
            entity.pos.x = this.vWidth - pad;
            entity.vel.x *= -0.5;
        }
        if (entity.pos.y < yMin + pad) {
            entity.pos.y = yMin + pad;
            entity.vel.y *= -0.5;
        }
        if (entity.pos.y > yMax - pad) {
            entity.pos.y = yMax + pad; // Wait, clamp to yMax - pad
            entity.pos.y = yMax - pad;
            entity.vel.y *= -0.5;
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        this.ctx.translate(this.offsetX, this.offsetY);
        this.ctx.scale(this.scale, this.scale);

        // Draw Field (Subtle Grid)
        this.drawField();

        // Draw Pen Area
        this.drawPen();

        // Draw Hazards
        for (const h of this.hazards) {
            h.draw(this.ctx);
        }

        // Draw Obstacles
        for (const obs of this.obstacles) {
            obs.draw(this.ctx);
        }

        this.particles.draw(this.ctx);

        for (const sheep of this.entities) {
            sheep.draw(this.ctx);
        }
        this.dog.draw(this.ctx);

        this.ctx.restore();
    }

    drawField() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        const size = 50;
        for (let x = 0; x <= this.vWidth; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.vHeight);
            this.ctx.stroke();
        }
        for (let y = 0; y <= this.vHeight; y += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.vWidth, y);
            this.ctx.stroke();
        }
    }

    drawPen() {
        for (const pen of this.pens) {
            const isBlack = pen.type === 'black';
            const color = isBlack ? '#1e293b' : 'var(--primary)';
            const bg = isBlack ? 'rgba(30, 41, 59, 0.4)' : 'rgba(74, 222, 128, 0.1)';

            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.strokeRect(pen.x, pen.y, pen.w, pen.h);
            this.ctx.setLineDash([]);

            this.ctx.fillStyle = bg;
            this.ctx.fillRect(pen.x, pen.y, pen.w, pen.h);

            this.ctx.fillStyle = color;
            this.ctx.font = 'bold 12px Outfit';
            const label = isBlack ? 'BLACK SHEEP' : (pen.type === 'white' ? 'WHITE SHEEP' : 'PEN');
            this.ctx.fillText(label, pen.x + 10, pen.y + 25);
        }
    }
}
