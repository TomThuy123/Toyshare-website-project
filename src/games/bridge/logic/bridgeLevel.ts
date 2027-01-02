export type Dot = {
    x: number
    y: number
    fixed: boolean
}

export type Level = {
    name: string
    // The middle of this level's node on the map in LevelPage.tsx, in pixels.
    // The map is 2400 wide and 430 high.
    nodeCoordinates: { x: number, y: number }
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
   then draw the line to its node in LevelPage.tsx.
   Levels 4 to 10 use quick numbers that are not balanced yet.
   gapWidth is counted in grid squares. Every level needs a road dot at each x from 0 to gapWidth. */
const levels: Level[] = [
    {
        name: 'Màn 1',
        nodeCoordinates: { x: 120, y: 280 },
        gapWidth: 4,
        money: 10,
        dots: normalDots,
        vehicle: { name: 'Xe máy', weight: 150 },
    },
    {
        name: 'Màn 2',
        nodeCoordinates: { x: 380, y: 160 },
        gapWidth: 4,
        money: 14,
        dots: normalDots,
        vehicle: { name: 'Xe máy chở hàng', weight: 250 },
    },
    {
        name: 'Màn 3',
        nodeCoordinates: { x: 600, y: 340 },
        gapWidth: 4,
        money: 18,
        dots: normalDots,
        vehicle: { name: 'Xe ba gác', weight: 300 },
    },
    {
        name: 'Màn 4',
        nodeCoordinates: { x: 840, y: 210 },
        gapWidth: 4,
        money: 20,
        dots: normalDots,
        vehicle: { name: 'Xe ba gác chở rau', weight: 320 },
    },
    {
        name: 'Màn 5',
        nodeCoordinates: { x: 1060, y: 70 },
        gapWidth: 4,
        money: 22,
        dots: normalDots,
        vehicle: { name: 'Xe ba gác chở gạo', weight: 340 },
    },
    {
        name: 'Màn 6',
        nodeCoordinates: { x: 1300, y: 250 },
        gapWidth: 4,
        money: 24,
        dots: normalDots,
        vehicle: { name: 'Xe ba gác chở nước', weight: 360 },
    },
    {
        name: 'Màn 7',
        nodeCoordinates: { x: 1520, y: 360 },
        gapWidth: 4,
        money: 26,
        dots: normalDots,
        vehicle: { name: 'Xe ba gác chở gỗ', weight: 380 },
    },
    {
        name: 'Màn 8',
        nodeCoordinates: { x: 1760, y: 190 },
        gapWidth: 4,
        money: 28,
        dots: normalDots,
        vehicle: { name: 'Xe ba gác chở cát', weight: 400 },
    },
    {
        name: 'Màn 9',
        nodeCoordinates: { x: 2000, y: 80 },
        gapWidth: 4,
        money: 32,
        dots: normalDots,
        vehicle: { name: 'Xe ba gác chở gạch', weight: 450 },
    },
    {
        name: 'Màn 10',
        nodeCoordinates: { x: 2260, y: 260 },
        gapWidth: 4,
        money: 36,
        dots: normalDots,
        vehicle: { name: 'Xe ba gác chở thép', weight: 500 },
    },
]

export default levels
