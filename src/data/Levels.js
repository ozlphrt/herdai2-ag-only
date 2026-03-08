export const LEVELS = [
    {
        name: "Training Grounds",
        sheepCount: 25,
        targetPenned: 25,
        pen: { x: 20, y: 20, w: 250, h: 250 },
        obstacles: [
            { x: 400, y: 300, w: 200, h: 20, type: 'fence' }
        ]
    },
    {
        name: "Stone Field",
        sheepCount: 40,
        targetPenned: 35,
        pen: { x: 20, y: 20, w: 250, h: 250 },
        obstacles: [
            { x: 300, y: 200, w: 60, h: 60, type: 'rock' },
            { x: 500, y: 400, w: 60, h: 60, type: 'rock' },
            { x: 200, y: 500, w: 200, h: 20, type: 'fence' }
        ]
    },
    {
        name: "The Maze",
        sheepCount: 50,
        targetPenned: 45,
        pen: { x: 20, y: 20, w: 250, h: 250 },
        obstacles: [
            { x: 150, y: 150, w: 300, h: 20, type: 'fence' },
            { x: 450, y: 150, w: 100, h: 40, type: 'gate' },
            { x: 500, y: 300, w: 20, h: 300, type: 'fence' },
            { x: 400, y: 500, w: 100, h: 100, type: 'bush' }
        ]
    },
    {
        name: "The Compound",
        sheepCount: 60,
        targetPenned: 50,
        pen: { x: 250, y: 250, w: 300, h: 300 }, // Inside the compound!
        obstacles: [
            { x: 200, y: 200, w: 400, h: 20, type: 'fence' },
            { x: 200, y: 200, w: 20, h: 400, type: 'fence' },
            { x: 600, y: 200, w: 20, h: 400, type: 'fence' },
            { x: 350, y: 600, w: 120, h: 40, type: 'gate' },
            { x: 250, y: 400, w: 80, h: 80, type: 'rock' },
            { x: 500, y: 400, w: 80, h: 80, type: 'rock' }
        ]
    },
    {
        name: "The Mire",
        sheepCount: 60,
        targetPenned: 50,
        pen: { x: 20, y: 20, w: 250, h: 250 },
        hazards: [
            { x: 200, y: 100, w: 200, h: 150, type: 'mud' },
            { x: 500, y: 300, w: 250, h: 200, type: 'mud' },
            { x: 100, y: 400, w: 180, h: 120, type: 'mud' }
        ],
        obstacles: [
            { x: 400, y: 100, w: 40, h: 40, type: 'rock' },
            { x: 300, y: 500, w: 100, h: 20, type: 'fence' }
        ]
    },
    {
        name: "Windy Pass",
        sheepCount: 40,
        targetPenned: 35,
        pen: { x: 150, y: 500, w: 160, h: 160 },
        hazards: [
            { x: 0, y: 0, w: 800, h: 150, type: 'wind' },
            { x: 50, y: 200, w: 250, h: 250, type: 'grass' }
        ],
        obstacles: [
            { x: 320, y: 200, w: 20, h: 300, type: 'fence' },
            { x: 0, y: 500, w: 180, h: 20, type: 'fence' }
        ]
    },
    {
        name: "The Long Grass",
        sheepCount: 80,
        targetPenned: 70,
        pen: { x: 50, y: 450, w: 250, h: 250 },
        hazards: [
            { x: 0, y: 100, w: 400, h: 400, type: 'grass' }
        ],
        obstacles: [
            { x: 0, y: 100, w: 400, h: 20, type: 'fence' },
            { x: 0, y: 100, w: 20, h: 400, type: 'fence' },
            { x: 380, y: 100, w: 20, h: 400, type: 'fence' },
            { x: 140, y: 500, w: 120, h: 30, type: 'gate' }
        ]
    },
    {
        name: "Ram's Run",
        sheepCount: 40,
        targetPenned: 35,
        pen: { x: 20, y: 400, w: 250, h: 250 },
        sheepConfig: [
            { type: 'ram', count: 20 },
            { type: 'standard', count: 20 }
        ],
        obstacles: [
            { x: 200, y: 100, w: 20, h: 400, type: 'fence' }
        ]
    },
    {
        name: "Lamb's Leap",
        sheepCount: 60,
        targetPenned: 50,
        pen: { x: 100, y: 20, w: 200, h: 200 },
        sheepConfig: [
            { type: 'lamb', count: 40 },
            { type: 'standard', count: 20 }
        ],
        hazards: [
            { x: 50, y: 250, w: 300, h: 300, type: 'grass' }
        ]
    },
    {
        name: "The Black Sheep",
        sheepCount: 50,
        targetPenned: 40,
        pen: { x: 80, y: 20, w: 220, h: 220 },
        sheepConfig: [
            { type: 'black', count: 15 },
            { type: 'standard', count: 35 }
        ],
        obstacles: [
            { x: 50, y: 250, w: 300, h: 20, type: 'fence' },
            { x: 150, y: 250, w: 60, h: 40, type: 'gate' }
        ]
    },
    {
        name: "The Great Sorting",
        sheepCount: 60,
        targetPenned: 50,
        pens: [
            { x: 20, y: 20, w: 160, h: 160, type: 'white' },
            { x: 200, y: 20, w: 160, h: 160, type: 'black' }
        ],
        sheepConfig: [
            { type: 'standard', count: 30 },
            { type: 'black', count: 30 }
        ],
        obstacles: [
            { x: 0, y: 200, w: 400, h: 20, type: 'fence' },
            { x: 170, y: 200, w: 60, h: 40, type: 'gate' }
        ]
    },
    {
        name: "Grand Finale",
        sheepCount: 70,
        targetPenned: 60,
        pens: [
            { x: 20, y: 20, w: 180, h: 180, type: 'white' },
            { x: 220, y: 400, w: 180, h: 180, type: 'black' }
        ],
        sheepConfig: [
            { type: 'standard', count: 20 },
            { type: 'black', count: 20 },
            { type: 'ram', count: 15 },
            { type: 'lamb', count: 15 }
        ],
        hazards: [
            { x: 0, y: 150, w: 400, h: 100, type: 'wind' },
            { x: 50, y: 260, w: 120, h: 120, type: 'mud' },
            { x: 220, y: 260, w: 120, h: 120, type: 'grass' }
        ],
        obstacles: [
            { x: 175, y: 300, w: 50, h: 50, type: 'rock' }
        ]
    }
];
