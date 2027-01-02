import { materials } from './bridgeLevel'
import type { Level, MaterialName } from './bridgeLevel'

// Connects two dots. The numbers are positions in the level's dots list.
type Connection = {
    from: number
    to: number
}

// A beam is a connection the student builds from wood or steel
export type Beam = Connection & {
    material: MaterialName
}

// In every gap, the road is made of pieces that connect the road dots from left to right
export function getRoadPieces(level: Level) {
    const roadPieces: Connection[] = []
    level.gaps.forEach((gap) => {
        for (let x = gap.from; x < gap.to; x++) {
            roadPieces.push({ from: findRoadDot(level, x), to: findRoadDot(level, x + 1) })
        }
    })
    return roadPieces
}

function findRoadDot(level: Level, x: number) {
    return level.dots.findIndex((dot) => {
        return dot.x === x && dot.y === 0
    })
}

// Where the road dots that need holding up are, from left to right.
// The dots at the two ends of a gap are on land, so they are left out.
export function getRoadPlaces(level: Level) {
    const places: number[] = []
    level.gaps.forEach((gap) => {
        for (let x = gap.from + 1; x < gap.to; x++) {
            places.push(x)
        }
    })
    return places
}

// A beam with a loose end carries nothing, so it is left out of the calculation
function removeLooseBeams(level: Level, beams: Beam[]) {
    const roadPieces = getRoadPieces(level)
    let kept = beams

    while (true) {
        const all: Connection[] = [...roadPieces, ...kept]
        const next = kept.filter((beam) => {
            return [beam.from, beam.to].every((dot) => {
                const connections = all.filter((other) => {
                    return other.from === dot || other.to === dot
                })
                return level.dots[dot].fixed || connections.length > 1
            })
        })

        if (next.length === kept.length) {
            return kept
        }
        kept = next
    }
}

// The length and direction of a beam
function measure(level: Level, beam: Connection) {
    const from = level.dots[beam.from]
    const to = level.dots[beam.to]
    const length = Math.hypot(to.x - from.x, to.y - from.y)
    return {
        length,
        across: (to.x - from.x) / length,
        down: (to.y - from.y) / length,
    }
}

// Solves many equations at the same time. Returns null if they cannot all be true.
// If a part of the bridge is free to swing, its answer is left at 0.
function solveEquations(table: number[][]) {
    const size = table.length
    const answers: number[] = new Array(size).fill(0)
    const solvedColumns: number[] = []

    for (let column = 0; column < size; column++) {
        const current = solvedColumns.length
        let best = current
        for (let row = current + 1; row < size; row++) {
            if (Math.abs(table[row][column]) > Math.abs(table[best][column])) {
                best = row
            }
        }

        if (Math.abs(table[best][column]) < 0.000001) {
            continue
        }

        const swap = table[current]
        table[current] = table[best]
        table[best] = swap

        for (let row = 0; row < size; row++) {
            if (row !== current) {
                const times = table[row][column] / table[current][column]
                for (let i = column; i <= size; i++) {
                    table[row][i] -= times * table[current][i]
                }
            }
        }
        solvedColumns.push(column)
    }

    // The rows left over have only zeros, so a weight there has nothing holding it up
    for (let row = solvedColumns.length; row < size; row++) {
        if (Math.abs(table[row][size]) > 0.000001) {
            return null
        }
    }

    solvedColumns.forEach((column, row) => {
        answers[column] = table[row][size] / table[row][column]
    })
    return answers
}

// A push on one dot. Across is left-right and down is up-down.
type Push = {
    dot: number
    across: number
    down: number
}

// The road shares 1 kg between the road dots on each side of the vehicle
function getRoadPushes(level: Level, vehicleX: number) {
    const pushes: Push[] = []
    level.dots.forEach((dot, i) => {
        const distance = Math.abs(dot.x - vehicleX)
        if (dot.y === 0 && distance < 1) {
            pushes.push({ dot: i, across: 0, down: 1 - distance })
        }
    })
    return pushes
}

// Finds how far every dot moves when some dots are pushed.
// Each beam acts like a very stiff spring, and the dots move until everything
// is balanced. Returns null if nothing holds the pushed dots in place.
function getDotMoves(level: Level, beams: Beam[], pushes: Push[]) {
    const used = removeLooseBeams(level, beams)
    const pieces: Connection[] = [...getRoadPieces(level), ...used]

    // Only dots that can move and have something attached need to be solved
    const moving: number[] = []
    level.dots.forEach((dot, i) => {
        const attached = pieces.some((piece) => {
            return piece.from === i || piece.to === i
        })
        if (!dot.fixed && attached) {
            moving.push(i)
        }
    })

    // Two equations for each dot: one for left-right, one for up-down.
    // The last column is the force pushing on that dot.
    const size = moving.length * 2
    const table: number[][] = []
    for (let row = 0; row < size; row++) {
        table.push(new Array(size + 1).fill(0))
    }

    pieces.forEach((piece) => {
        const { length, across, down } = measure(level, piece)

        // How much the piece stretches when each of its ends moves
        const effects = [
            { place: moving.indexOf(piece.from) * 2, amount: -across },
            { place: moving.indexOf(piece.from) * 2 + 1, amount: -down },
            { place: moving.indexOf(piece.to) * 2, amount: across },
            { place: moving.indexOf(piece.to) * 2 + 1, amount: down },
        ].filter((effect) => {
            return effect.place >= 0
        })

        effects.forEach((a) => {
            effects.forEach((b) => {
                table[a.place][b.place] += a.amount * b.amount / length
            })
        })
    })

    pushes.forEach((push) => {
        const place = moving.indexOf(push.dot) * 2
        if (place >= 0) {
            table[place][size] = push.across
            table[place + 1][size] = push.down
        }
    })

    const answers = solveEquations(table)
    if (answers === null) {
        return null
    }

    return level.dots.map((_, i) => {
        const place = moving.indexOf(i) * 2
        if (place < 0) {
            return { x: 0, y: 0 }
        }
        return { x: answers[place], y: answers[place + 1] }
    })
}

// Finds the force in every beam when something weighing 1 kg stands at vehicleX.
// The more a beam is stretched or squashed, the bigger its force.
// Wood and steel stretch the same, so swapping one only changes when it breaks.
// Returns null if nothing holds the road up there.
export function getForces(level: Level, beams: Beam[], vehicleX: number) {
    const moves = getDotMoves(level, beams, getRoadPushes(level, vehicleX))
    if (moves === null) {
        return null
    }

    const used = removeLooseBeams(level, beams)
    return beams.map((beam) => {
        if (!used.includes(beam)) {
            return 0
        }
        const { length, across, down } = measure(level, beam)
        const moveX = moves[beam.to].x - moves[beam.from].x
        const moveY = moves[beam.to].y - moves[beam.from].y
        return (moveX * across + moveY * down) / length
    })
}

// Checks if a dot stays in place when it is pushed sideways and down
export function isHeld(level: Level, beams: Beam[], dot: number) {
    if (level.dots[dot].fixed) {
        return true
    }

    const pieces: Connection[] = [...getRoadPieces(level), ...removeLooseBeams(level, beams)]
    const isAttached = pieces.some((piece) => {
        return piece.from === dot || piece.to === dot
    })
    return isAttached
        && getDotMoves(level, beams, [{ dot, across: 1, down: 0 }]) !== null
        && getDotMoves(level, beams, [{ dot, across: 0, down: 1 }]) !== null
}

// The most weight each road dot can hold before a beam breaks, from left to right.
// A dot with nothing holding it up gets 0.
export function getDotLoads(level: Level, beams: Beam[]) {
    return getRoadPlaces(level).map((x) => {
        const forces = getForces(level, beams, x)
        let load = forces === null ? 0 : Infinity
        forces?.forEach((force, i) => {
            const strength = materials[beams[i].material].strength
            load = Math.min(load, strength / Math.abs(force))
        })

        // The tiny extra stops an exact 200 from being shown as 199
        return Math.floor(load + 0.00001)
    })
}

// The most weight the whole bridge can hold. This is the weakest road dot,
// because a beam's force is always biggest when the vehicle is right above a dot.
export function getLoad(level: Level, beams: Beam[]) {
    return Math.min(...getDotLoads(level, beams))
}

// The first beam that breaks with the vehicle at vehicleX, or -1 if they all hold
export function findBrokenBeam(level: Level, beams: Beam[], vehicleX: number, weight: number) {
    const forces = getForces(level, beams, vehicleX)
    if (forces === null) {
        return -1
    }

    let worst = -1
    // 1 means a beam is carrying exactly as much as it can take.
    // The tiny extra matches the one in getDotLoads, so both always agree.
    let worstStrain = 1.0000001
    forces.forEach((force, i) => {
        const strain = Math.abs(force * weight) / materials[beams[i].material].strength
        if (strain > worstStrain) {
            worst = i
            worstStrain = strain
        }
    })
    return worst
}
