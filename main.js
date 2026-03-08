import './index.css';
import { Engine } from './src/Engine';
import { modal } from './src/systems/Modal';
import { LevelSelector } from './src/systems/LevelSelector';

window.addEventListener('DOMContentLoaded', () => {
    const startLevel = Engine.getStoredLevel();
    const engine = new Engine('gameCanvas');
    engine.loadLevel(startLevel);

    const levelSelector = new LevelSelector((index) => {
        engine.loadLevel(index);
    });

    // Hide loading screen after a short delay
    setTimeout(() => {
        const loader = document.getElementById('loading-screen');
        if (loader) {
            loader.style.opacity = '0';
            loader.style.transition = 'opacity 0.5s ease-out';
            setTimeout(() => loader.remove(), 500);
        }
    }, 1000);

    engine.start();

    // UI Wireup
    document.getElementById('settings-btn').addEventListener('click', () => {
        levelSelector.show();
    });
});
