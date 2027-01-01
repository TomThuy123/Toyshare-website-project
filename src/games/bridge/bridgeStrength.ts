import { dots, gapWidth, woodStrength } from './bridgeLevel'

// A beam connects two dots. The numbers are positions in the dots list.
export type Beam = {
    from: number
    to: number
}

// The road is made of pieces that connect the road dots from left to right
export const roadPieces: Beam[] = []
for (let x = 0; x < gapWidth; x++) {
    roadPieces.push({ from: findRoadDot(x), to: findRoadDot(x + 1) })
}

function findRoadDot(x: number) {
    return dots.findIndex((dot) => {
        return dot.x === x && dot.y === 0
    })
}

// A beam with a loose end carries nothing, so it is left out of the calculation
function removeLooseBeams(beams: Beam[]) {
    let kept = beams

    while (true) {
        const all = [...roadPieces, ...kept]
        const next = kept.filter((beam) => {
            return [beam.from, beam.to].every((dot) => {
                const connections = all.filter((other) => {
                    return other.from === dot || other.to === dot
                })
                return dots[dot].fixed || connections.length > 1
            })
        })

        if (next.length === kept.length) {
            return kept
        }
        kept = next
    }
}

// The length and direction of a beam
function measure(beam: Beam) {
    const from = dots[beam.from]
    const to = dots[beam.to]
    const length = Math.hypot(to.x - from.x, to.y - from.y)
    return {
        length,
        across: (to.x - from.x) / length,
        down: (to.y - from.y) / length,
    }
}

// Solves many equations at the same time. Returns null if there is no single answer.
function solveEquations(table: number[][]) {
    const size = table.length

    for (let column = 0; column < size; column++) {
        let best = column
        for (let row = column + 1; row < size; row++) {
            if (Math.abs(table[row][column]) > Math.abs(table[best][column])) {
                best = row
            }
        }

        if (Math.abs(table[best][column]) < 0.000001) {
            return null
        }

        const swap = table[column]
        table[column] = table[best]
        table[best] = swap

        for (let row = 0; row < size; row++) {
            if (row !== column) {
                const times = table[row][column] / table[column][column]
                for (let i = column; i <= size; i++) {
                    table[row][i] -= times * table[column][i]
                }
            }
        }
    }

    return table.map((row, i) => {
        return row[size] / row[i]
    })
}

// Finds how far every dot moves when something weighing 1 kg stands at vehicleX.
// Each beam acts like a very stiff spring, and the dots move until everything
// is balanced. Returns null if the bridge cannot hold its shape.
function getDotMoves(beams: Beam[], vehicleX: number) {
    const used = removeLooseBeams(beams)
    const pieces = [...roadPieces, ...used]

    // Only dots that can move and have something attached need to be solved
    const moving: number[] = []
    dots.forEach((dot, i) => {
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
        const { length, across, down } = measure(piece)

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

    // The road shares the weight between the road dots on each side of the vehicle
    moving.forEach((dot, i) => {
        const distance = Math.abs(dots[dot].x - vehicleX)
        if (dots[dot].y === 0 && distance < 1) {
            table[i * 2 + 1][size] = 1 - distance
        }
    })

    const answers = solveEquations(table)
    if (answers === null) {
        return null
    }

    return dots.map((_, i) => {
        const place = moving.indexOf(i) * 2
        if (place < 0) {
            return { x: 0, y: 0 }
        }
        return { x: answers[place], y: answers[place + 1] }
    })
}

// Finds the force in every beam when something weighing 1 kg stands at vehicleX.
// The more a beam is stretched or squashed, the bigger its force.
// Returns null if the bridge cannot hold its shape.
export function getForces(beams: Beam[], vehicleX: number) {
    const moves = getDotMoves(beams, vehicleX)
    if (moves === null) {
        return null
    }

    const used = removeLooseBeams(beams)
    return beams.map((beam) => {
        if (!used.includes(beam)) {
            return 0
        }
        const { length, across, down } = measure(beam)
        const moveX = moves[beam.to].x - moves[beam.from].x
        const moveY = moves[beam.to].y - moves[beam.from].y
        return (moveX * across + moveY * down) / length
    })
}

// The most weight the bridge can hold before its first beam breaks.
// Returns null if the bridge cannot hold its shape.
export function getLoad(beams: Beam[]) {
    let load = Infinity

    // A beam's force is always biggest when the vehicle is right above a road dot
    for (let x = 1; x < gapWidth; x++) {
        const forces = getForces(beams, x)
        if (forces === null) {
            return null
        }
        forces.forEach((force) => {
            load = Math.min(load, woodStrength / Math.abs(force))
        })
    }

    return Math.floor(load)
}

// The first beam that breaks with the vehicle at vehicleX, or -1 if they all hold
export function findBrokenBeam(beams: Beam[], vehicleX: number, weight: number) {
    const forces = getForces(beams, vehicleX)
    if (forces === null) {
        return -1
    }

    let worst = -1
    let worstForce = woodStrength
    forces.forEach((force, i) => {
        if (Math.abs(force * weight) > worstForce) {
            worst = i
            worstForce = Math.abs(force * weight)
        }
    })
    return worst
}
