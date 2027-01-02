export type Dot = {
    x: number
    y: number
    fixed: boolean
}

/* Land, in grid squares. Height is not used yet */
export type Land = {
    from: number
    to: number
    height: number
}

/* Space between two lands */
export type Gap = {
    from: number
    to: number
}

/* Written by hand */
type LevelSettings = {
    name: string
    /* Position on the map */
    nodeCoordinates: { x: number, y: number }
    /* From left to right */
    lands: Land[]
    /* In triệu đồng */
    money: number
    vehicle: {
        name: string
        weight: number
    }
}

/* Gaps and dots are made by the game */
export type Level = LevelSettings & {
    gaps: Gap[]
    dots: Dot[]
}

/* Materials. Price is in triệu đồng */
export const materials = {
    wood: { name: 'Gỗ', strength: 200, price: 1 },
    steel: { name: 'Thép', strength: 400, price: 3 },
}

export type MaterialName = keyof typeof materials

/* Longest beam allowed */
export const longestBeam = 1.5

/* Bigger bends more */
export const bendAmount = 0.0001

/* Find the gaps between lands */
function makeGaps(lands: Land[]) {
    const gaps: Gap[] = []
    for (let i = 0; i < lands.length - 1; i++) {
        gaps.push({ from: lands[i].to, to: lands[i + 1].from })
    }
    return gaps
}

/* Fill each gap with dots. y gets bigger going down */
function makeDots(gaps: Gap[]) {
    const dots: Dot[] = []
    gaps.forEach((gap) => {
        /* Above the road */
        for (let x = gap.from + 1; x < gap.to; x++) {
            dots.push({ x, y: -1, fixed: false })
        }

        /* On the road */
        for (let x = gap.from; x <= gap.to; x++) {
            dots.push({ x, y: 0, fixed: x === gap.from || x === gap.to })
        }

        /* Under the road */
        for (let x = gap.from; x <= gap.to; x++) {
            dots.push({ x, y: 1, fixed: x === gap.from || x === gap.to })
        }
    })
    return dots
}

/* Default land placement */
const normalLands: Land[] = [
    { from: -2, to: 0, height: 0 },
    { from: 4, to: 6, height: 0 },
]

/* Every level, in order. New levels also need a line in LevelPage.tsx */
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
        /* Three gaps with two rocks */
        lands: [
            { from: -2, to: 0, height: 0 },
            { from: 3, to: 4, height: 0 },
            { from: 7, to: 8, height: 0 },
            { from: 11, to: 13, height: 0 },
        ],
        money: 32,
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

/* Add gaps and dots to every level */
const levels = levelSettings.map((settings): Level => {
    const gaps = makeGaps(settings.lands)
    return { ...settings, gaps, dots: makeDots(gaps) }
})

export default levels
