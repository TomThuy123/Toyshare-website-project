export type Dot = {
    x: number
    y: number
    fixed: boolean
}

// A piece of land, from its left edge to its right edge, counted in grid squares.
// height is not used yet, so keep it at 0. It is for the sloped bridges later.
export type Land = {
    from: number
    to: number
    height: number
}

// The empty space between two lands, where the student builds
export type Gap = {
    from: number
    to: number
}

// What is written by hand for each level
type LevelSettings = {
    name: string
    // The middle of this level's node on the map in LevelPage.tsx, in pixels.
    // The map is 2400 wide and 430 high.
    nodeCoordinates: { x: number, y: number }
    // From left to right, with a gap between each land and the next
    lands: Land[]
    // In triệu đồng
    money: number
    vehicle: {
        name: string
        weight: number
    }
}

// A finished level: the settings, plus the gaps and dots the game makes from the lands
export type Level = LevelSettings & {
    gaps: Gap[]
    dots: Dot[]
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

// Each gap starts where one land ends, and stops where the next land starts
function makeGaps(lands: Land[]) {
    const gaps: Gap[] = []
    for (let i = 0; i < lands.length - 1; i++) {
        gaps.push({ from: lands[i].to, to: lands[i + 1].from })
    }
    return gaps
}

// Dots are counted in grid squares. y = 0 is the road, and y gets bigger going down.
// Fixed dots are attached to the land, so they never move.
function makeDots(gaps: Gap[]) {
    const dots: Dot[] = []
    gaps.forEach((gap) => {
        // Above the road. There is no land up here, so the two ends get no dot
        for (let x = gap.from + 1; x < gap.to; x++) {
            dots.push({ x, y: -1, fixed: false })
        }

        // On the road
        for (let x = gap.from; x <= gap.to; x++) {
            dots.push({ x, y: 0, fixed: x === gap.from || x === gap.to })
        }

        // Under the road
        for (let x = gap.from; x <= gap.to; x++) {
            dots.push({ x, y: 1, fixed: x === gap.from || x === gap.to })
        }
    })
    return dots
}

// One gap, 4 squares wide. Most levels use this for now.
const normalLands: Land[] = [
    { from: -2, to: 0, height: 0 },
    { from: 4, to: 6, height: 0 },
]

/* Every level of the bridge game, in order. To add a level, add one more { } below,
   then draw the line to its node in LevelPage.tsx.
   Levels 4 to 10 use quick numbers that are not balanced yet.
   Lands use whole numbers. The first land ends at 0, because the drawing starts there. */
const levelSettings: LevelSettings[] = [
    {
        name: 'Màn 1',
        nodeCoordinates: { x: 120, y: 280 },
        lands: normalLands,
        money: 10,
        vehicle: { name: 'Xe máy', weight: 150 },
    },
    {
        name: 'Màn 2',
        nodeCoordinates: { x: 380, y: 160 },
        lands: normalLands,
        money: 14,
        vehicle: { name: 'Xe máy chở hàng', weight: 250 },
    },
    {
        name: 'Màn 3',
        nodeCoordinates: { x: 600, y: 340 },
        lands: normalLands,
        money: 18,
        vehicle: { name: 'Xe ba gác', weight: 300 },
    },
    {
        name: 'Màn 4',
        nodeCoordinates: { x: 840, y: 210 },
        // Two gaps, with a rock between them
        lands: [
            { from: -2, to: 0, height: 0 },
            { from: 2, to: 3, height: 0 },
            { from: 5, to: 7, height: 0 },
        ],
        money: 20,
        vehicle: { name: 'Xe ba gác chở rau', weight: 320 },
    },
    {
        name: 'Màn 5',
        nodeCoordinates: { x: 1060, y: 70 },
        lands: normalLands,
        money: 22,
        vehicle: { name: 'Xe ba gác chở gạo', weight: 340 },
    },
    {
        name: 'Màn 6',
        nodeCoordinates: { x: 1300, y: 250 },
        lands: normalLands,
        money: 24,
        vehicle: { name: 'Xe ba gác chở nước', weight: 360 },
    },
    {
        name: 'Màn 7',
        nodeCoordinates: { x: 1520, y: 360 },
        lands: normalLands,
        money: 26,
        vehicle: { name: 'Xe ba gác chở gỗ', weight: 380 },
    },
    {
        name: 'Màn 8',
        nodeCoordinates: { x: 1760, y: 190 },
        lands: normalLands,
        money: 28,
        vehicle: { name: 'Xe ba gác chở cát', weight: 400 },
    },
    {
        name: 'Màn 9',
        nodeCoordinates: { x: 2000, y: 80 },
        lands: normalLands,
        money: 32,
        vehicle: { name: 'Xe ba gác chở gạch', weight: 450 },
    },
    {
        name: 'Màn 10',
        nodeCoordinates: { x: 2260, y: 260 },
        lands: normalLands,
        money: 36,
        vehicle: { name: 'Xe ba gác chở thép', weight: 500 },
    },
]

// Adds the gaps and the dots to every level
const levels = levelSettings.map((settings): Level => {
    const gaps = makeGaps(settings.lands)
    return { ...settings, gaps, dots: makeDots(gaps) }
})

export default levels
