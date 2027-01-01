// Everything that makes this level different is in this file.

export type Dot = {
    x: number
    y: number
    fixed: boolean
}

// Dots are counted in grid squares. y = 0 is the road, and y gets bigger going down.
// Fixed dots are attached to the land, so they never move.
export const dots: Dot[] = [
    // Above the road
    { x: 1, y: -1, fixed: false },
    { x: 2, y: -1, fixed: false },
    { x: 3, y: -1, fixed: false },

    // On the road
    { x: 0, y: 0, fixed: true },
    { x: 1, y: 0, fixed: false },
    { x: 2, y: 0, fixed: false },
    { x: 3, y: 0, fixed: false },
    { x: 4, y: 0, fixed: true },

    // Under the road
    { x: 0, y: 1, fixed: true },
    { x: 1, y: 1, fixed: false },
    { x: 2, y: 1, fixed: false },
    { x: 3, y: 1, fixed: false },
    { x: 4, y: 1, fixed: true },
]

// The width of the gap, in grid squares
export const gapWidth = 4

// The longest beam allowed: one square across, down or diagonally
export const longestBeam = 1.5

// How much push or pull one wood beam can take before it breaks
export const woodStrength = 200

// How much the bridge bends under weight. A bigger number bends more.
// This only changes the movement, not the strength.
export const bendAmount = 0.0002

export const vehicle = {
    name: 'Xe máy',
    weight: 150,
}
