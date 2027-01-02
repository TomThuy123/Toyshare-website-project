import { getForces, getRoadPieces, getRoadPlaces, isHeld } from './bridgeStrength'
import type { Beam } from './bridgeStrength'
import { materials } from './bridgeLevel'
import type { Level } from './bridgeLevel'

// Everything here only helps the student see what is going on.
// It asks the calculator, and never changes the result of the test.

// An arrow along a beam, from one dot to another.
// Easy: plenty of strength left. Hard: close to its limit. Breaking: over its limit.
export type Arrow = {
    from: number
    to: number
    work: 'easy' | 'hard' | 'breaking'
}

// A beam using more than this much of its strength counts as working hard
const hardWork = 0.7

// Every dot that would drop or swing, because nothing holds it in place
export function getLooseDots(level: Level, beams: Beam[]) {
    const loose: number[] = []
    level.dots.forEach((dot, i) => {
        const isUsed = dot.y === 0 || beams.some((beam) => {
            return beam.from === i || beam.to === i
        })
        if (isUsed && !isHeld(level, beams, i)) {
            loose.push(i)
        }
    })
    return loose
}

// The way the weight travels: from the road, along the beams, to the cliffs.
// Beams that carry nothing get no arrow.
export function getArrows(level: Level, beams: Beam[]) {
    // How much of its strength each beam uses at the worst moment. 1 is its limit.
    const carrying = new Map<Beam, number>()
    getRoadPlaces(level).forEach((x) => {
        getForces(level, beams, x)?.forEach((force, i) => {
            if (Math.abs(force) > 0.001) {
                const strain = Math.abs(force) * level.vehicle.weight / materials[beams[i].material].strength
                carrying.set(beams[i], Math.max(strain, carrying.get(beams[i]) ?? 0))
            }
        })
    })

    // Count how many beams each dot is away from a cliff, starting at the cliffs
    const steps = level.dots.map((dot) => {
        return dot.fixed ? 0 : Infinity
    })
    for (let round = 0; round < level.dots.length; round++) {
        carrying.forEach((_, beam) => {
            steps[beam.from] = Math.min(steps[beam.from], steps[beam.to] + 1)
            steps[beam.to] = Math.min(steps[beam.to], steps[beam.from] + 1)
        })
    }

    // Each arrow points to the end that is closer to a cliff
    const arrows: Arrow[] = []
    carrying.forEach((strain, beam) => {
        let work: Arrow['work'] = 'easy'
        if (strain > 1.0000001) {
            work = 'breaking'
        } else if (strain > hardWork) {
            work = 'hard'
        }

        if (steps[beam.from] >= steps[beam.to]) {
            arrows.push({ from: beam.from, to: beam.to, work })
        } else {
            arrows.push({ from: beam.to, to: beam.from, work })
        }
    })
    return arrows
}

// Every triangle made by beams, the road and the cliffs, as three dots
export function getTriangles(level: Level, beams: Beam[]) {
    const pieces = [...getRoadPieces(level), ...beams]
    const { dots } = level

    function isConnected(a: number, b: number) {
        const isCliff = dots[a].fixed && dots[b].fixed && dots[a].x === dots[b].x
        return isCliff || pieces.some((piece) => {
            return (piece.from === a && piece.to === b) || (piece.from === b && piece.to === a)
        })
    }

    const triangles: number[][] = []
    for (let a = 0; a < dots.length; a++) {
        for (let b = a + 1; b < dots.length; b++) {
            for (let c = b + 1; c < dots.length; c++) {
                if (isConnected(a, b) && isConnected(b, c) && isConnected(a, c)) {
                    triangles.push([a, b, c])
                }
            }
        }
    }
    return triangles
}
