export type Dot = {
    x: number
    y: number
    fixed: boolean
}

export type Level = {
    name: string
    gapWidth: number
    // In triệu đồng
    money: number
    dots: Dot[]
    vehicle: {
        name: string
        weight: number
    }
}

// The materials a beam can be made of.
// Strength is how much push or pull one beam can take before it breaks.
// Price is for one beam, in triệu đồng.
export const materials = {
    wood: { name: 'Gỗ', strength: 200, price: 1 },
    steel: { name: 'Thép', strength: 400, price: 3 },
}

export type MaterialName = keyof typeof materials

// The longest beam allowed: one square across, down or diagonally
export const longestBeam = 1.5

// How much the bridge bends under weight. A bigger number bends more.
// This only changes the movement, not the strength.
export const bendAmount = 0.0001

/* Every level of the bridge game. To add a level, add one more { } below.
   Dots and gapWidth are counted in grid squares. y = 0 is the road, and y gets bigger going down.
   Every level needs a road dot at each x from 0 to gapWidth.
   Fixed dots are attached to the land, so they never move. */
const levels: Level[] = [
    {
        name: 'Khoảng trống',
        gapWidth: 4,
        money: 10,
        dots: [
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
        ],
        vehicle: {
            name: 'Xe máy',
            weight: 150,
        },
    },
]

export default levels
