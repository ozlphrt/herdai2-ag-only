import { LEVELS } from '../data/Levels';

export class LevelSelector {
    constructor(onSelect) {
        this.onSelect = onSelect;
        this.overlay = document.createElement('div');
        this.overlay.className = 'overlay hidden';
        this.overlay.id = 'level-selector-overlay';

        const container = document.createElement('div');
        container.className = 'glass-panel level-selector-panel';

        const header = document.createElement('h2');
        header.textContent = 'Select Level';
        container.appendChild(header);

        const grid = document.createElement('div');
        grid.className = 'level-grid';

        LEVELS.forEach((level, index) => {
            const btn = document.createElement('button');
            btn.className = 'level-card glass-panel';
            btn.innerHTML = `
                <span class="level-number">${index + 1}</span>
                <span class="level-name">${level.name}</span>
            `;
            btn.onclick = () => {
                this.hide();
                this.onSelect(index);
            };
            grid.appendChild(btn);
        });

        container.appendChild(grid);

        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn-secondary close-selector';
        closeBtn.textContent = 'Close';
        closeBtn.onclick = () => this.hide();
        container.appendChild(closeBtn);

        this.overlay.appendChild(container);
        document.getElementById('app').appendChild(this.overlay);
    }

    show() {
        this.overlay.classList.remove('hidden');
    }

    hide() {
        this.overlay.classList.add('hidden');
    }
}
