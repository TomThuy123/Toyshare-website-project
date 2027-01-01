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

// Dots are counted in grid squares. y = 0 is the road, and y gets bigger going down.
// Fixed dots are attached to the land, so they never move.
const normalDots: Dot[] = [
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

/* Every level of the bridge game, in order. To add a level, add one more { } below,
   then open it in the list in LevelPage.tsx.
   gapWidth is counted in grid squares. Every level needs a road dot at each x from 0 to gapWidth. */
const levels: Level[] = [
    {
        name: 'Màn 1',
        gapWidth: 4,
        money: 10,
        dots: normalDots,
        vehicle: { name: 'Xe máy', weight: 150 },
    },
    {
        name: 'Màn 2',
        gapWidth: 4,
        money: 14,
        dots: normalDots,
        vehicle: { name: 'Xe máy chở hàng', weight: 250 },
    },
    {
        name: 'Màn 3',
        gapWidth: 4,
        money: 18,
        dots: normalDots,
        vehicle: { name: 'Xe ba gác', weight: 300 },
    },
]

export default levels
