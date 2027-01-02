import { bendAmount } from './bridgeLevel'
import type { Gap, Level, MaterialName } from './bridgeLevel'
import { findBrokenBeam, getForces, getRoadPieces } from './bridgeStrength'
import type { Beam } from './bridgeStrength'

// Distances are in grid squares and times are in seconds.

// A point has a place and a speed. Dots and wheels are both points.
export type Point = {
    x: number
    y: number
    speedX: number
    speedY: number
    weight: number
    fixed: boolean
}

// A piece connects two points and tries to keep its length
export type Piece = {
    from: number
    to: number
    length: number
    material: MaterialName | 'road'
    isBroken: boolean
    beam: number
}

export type World = {
    level: Level
    points: Point[]
    pieces: Piece[]
    backWheel: Point
    frontWheel: Point
    carY: number
    carTurn: number
    carSpeedY: number
    carTurnSpeed: number
    result: 'driving' | 'broken' | 'unstable' | 'success'
    brokenBeam: number
    lastCarX: number
    timeSinceBreak: number
    roadBroken: boolean
    isStopped: boolean
}

// Change these to change how the movement feels
const gravity = 9
const driveSpeed = 1.3
const dotWeight = 6
const stepsPerFrame = 20
const fastest = 9

export const wheelSize = 0.09
export const wheelGap = 0.33
const roadHalf = 0.055
const wheelHeight = -(wheelSize + roadHalf)
const waterY = 1.82

function makePoint(x: number, y: number, weight: number, fixed: boolean): Point {
    return { x, y, speedX: 0, speedY: 0, weight, fixed }
}

// Turns the road and the student's beams into pieces that can be drawn and moved
export function makePieces(level: Level, beams: Beam[]): Piece[] {
    const road = getRoadPieces(level).map((piece): Piece => {
        return { ...piece, length: 1, material: 'road', isBroken: false, beam: -1 }
    })
    const built = beams.map((beam, i): Piece => {
        const a = level.dots[beam.from]
        const b = level.dots[beam.to]
        const length = Math.hypot(b.x - a.x, b.y - a.y)
        return { ...beam, length, isBroken: false, beam: i }
    })
    return [...road, ...built]
}

export function makeWorld(level: Level, beams: Beam[]): World {
    // The vehicle starts on the first land, one square before the first gap
    const startX = level.lands[0].to - 1

    return {
        level,
        points: level.dots.map((dot) => {
            return makePoint(dot.x, dot.y, dotWeight, dot.fixed)
        }),
        pieces: makePieces(level, beams),
        backWheel: makePoint(startX - wheelGap / 2, wheelHeight, level.vehicle.weight / 2, false),
        frontWheel: makePoint(startX + wheelGap / 2, wheelHeight, level.vehicle.weight / 2, false),
        carY: wheelHeight,
        carTurn: 0,
        carSpeedY: 0,
        carTurnSpeed: 0,
        result: 'driving',
        brokenBeam: -1,
        lastCarX: startX,
        timeSinceBreak: 0,
        roadBroken: false,
        isStopped: false,
    }
}

// Light points are easy to push, heavy points are hard, fixed points never move
function getEase(point: Point) {
    return point.fixed ? 0 : 1 / point.weight
}

// Pulls or pushes two points back to the right distance
function keepLength(a: Point, b: Point, length: number, softness: number) {
    const distance = Math.hypot(b.x - a.x, b.y - a.y)
    const ease = getEase(a) + getEase(b) + softness
    if (distance === 0 || ease === 0) {
        return
    }

    const push = (distance - length) / ease
    const across = (b.x - a.x) / distance
    const down = (b.y - a.y) / distance
    a.x += push * getEase(a) * across
    a.y += push * getEase(a) * down
    b.x -= push * getEase(b) * across
    b.y -= push * getEase(b) * down
}

// Keeps a wheel on top of a road piece. The wheel pushes the road down,
// and the road pushes the wheel up. Returns true if they are touching.
function touchRoad(wheel: Point, a: Point, b: Point) {
    const across = b.x - a.x
    const down = b.y - a.y
    const length = Math.hypot(across, down)
    const place = ((wheel.x - a.x) * across + (wheel.y - a.y) * down) / (length * length)
    if (place < 0 || place > 1) {
        return false
    }

    // The direction that points up, away from the road
    const upX = down / length
    const upY = -across / length
    const height = (wheel.x - a.x) * upX + (wheel.y - a.y) * upY
    if (height < 0 || height > wheelSize + roadHalf) {
        return false
    }

    const ease = getEase(wheel) + getEase(a) * (1 - place) ** 2 + getEase(b) * place ** 2
    const push = (wheelSize + roadHalf - height) / ease
    wheel.x += push * getEase(wheel) * upX
    wheel.y += push * getEase(wheel) * upY
    a.x -= push * getEase(a) * (1 - place) * upX
    a.y -= push * getEase(a) * (1 - place) * upY
    b.x -= push * getEase(b) * place * upX
    b.y -= push * getEase(b) * place * upY
    return true
}

// How far x is outside a gap. Inside the gap it is 0.
function getDistance(gap: Gap, x: number) {
    return Math.max(gap.from - x, x - gap.to, 0)
}

// Keeps a wheel on top of the land and outside the cliffs
function touchLand(wheel: Point, gaps: Gap[]) {
    const nearest = gaps.reduce((best, gap) => {
        return getDistance(gap, wheel.x) < getDistance(best, wheel.x) ? gap : best
    })
    const overLand = getDistance(nearest, wheel.x) > 0
    if (overLand && wheel.y > wheelHeight && wheel.y < 0.1) {
        wheel.y = wheelHeight
        return true
    }
    if (wheel.y >= 0.1) {
        wheel.x = Math.min(Math.max(wheel.x, nearest.from + wheelSize), nearest.to - wheelSize)
    }
    return false
}

// Snaps a piece into two halves that hang from their own ends
function breakPiece(world: World, piece: Piece) {
    const a = world.points[piece.from]
    const b = world.points[piece.to]

    function makeMiddle() {
        const middle = makePoint((a.x + b.x) / 2, (a.y + b.y) / 2, dotWeight / 2, false)
        middle.speedX = (a.speedX + b.speedX) / 2
        middle.speedY = (a.speedY + b.speedY) / 2
        world.points.push(middle)
        return world.points.length - 1
    }

    const half = { ...piece, length: piece.length / 2, isBroken: true }
    world.pieces = world.pieces.filter((other) => {
        return other !== piece
    })
    world.pieces.push({ ...half, to: makeMiddle() })
    world.pieces.push({ ...half, from: makeMiddle() })
}

// Moves everything by a very small amount of time
function moveStep(world: World, time: number) {
    const wheels = [world.backWheel, world.frontWheel]
    const all = [...world.points, ...wheels]
    const before = all.map((point) => {
        return { x: point.x, y: point.y }
    })

    // 1. Gravity makes every point fall a little
    all.forEach((point) => {
        if (!point.fixed) {
            point.speedY += gravity * time
            point.x += point.speedX * time
            point.y += point.speedY * time
        }
    })

    // 2. Every piece pulls its two ends back to the right distance
    world.pieces.forEach((piece) => {
        const softness = piece.length * bendAmount / gravity / (time * time)
        keepLength(world.points[piece.from], world.points[piece.to], piece.length, softness)
    })
    keepLength(world.backWheel, world.frontWheel, wheelGap, 0)

    // 3. The wheels stand on the road and the land
    const touching = wheels.map((wheel) => {
        let touches = touchLand(wheel, world.level.gaps)
        world.pieces.forEach((piece) => {
            if (piece.material === 'road' && !world.roadBroken && touchRoad(wheel, world.points[piece.from], world.points[piece.to])) {
                touches = true
            }
        })
        return touches
    })

    // 4. The new speed is how far each point really moved
    all.forEach((point, i) => {
        if (point.fixed) {
            return
        }
        point.speedX = (point.x - before[i].x) / time
        point.speedY = (point.y - before[i].y) / time

        // Everything slows down a little, and a lot in the water
        let slow = world.result === 'driving' ? 3 : 1.5
        if (point.y > waterY) {
            slow = 9
        } else if (wheels.includes(point)) {
            slow = 0.1
        }
        point.speedX *= 1 - slow * time
        point.speedY *= 1 - slow * time

        // The road softens the bounce of a wheel that is standing on it
        if (touching[wheels.indexOf(point)]) {
            point.speedY *= 1 - 8 * time
        }

        // Nothing may go too fast, so pieces never get thrown around
        const speed = Math.hypot(point.speedX, point.speedY)
        if (speed > fastest) {
            point.speedX *= fastest / speed
            point.speedY *= fastest / speed
        }
    })

    // 5. The engine turns the wheels that touch something
    const targetSpeed = world.result === 'success' ? 0 : driveSpeed
    wheels.forEach((wheel, i) => {
        if (touching[i]) {
            const change = (targetSpeed - wheel.speedX) * 5
            wheel.speedX += Math.min(Math.max(change, -5), 5) * time
        }
    })
}

// The car body follows the wheels like it is on soft springs
function moveCarBody(world: World, time: number) {
    const { backWheel, frontWheel } = world
    const wheelsY = (backWheel.y + frontWheel.y) / 2
    const wheelsTurn = Math.atan2(frontWheel.y - backWheel.y, frontWheel.x - backWheel.x)

    // Soft springs on the road, but very stiff ones while falling, so the car stays in one piece
    const isFalling = world.result === 'broken' || world.result === 'unstable'
    const spring = isFalling ? 20000 : 400
    const calm = isFalling ? 280 : 25

    world.carSpeedY += ((wheelsY - world.carY) * spring - world.carSpeedY * calm) * time
    world.carY += world.carSpeedY * time

    // Take the short way around if the car rolls over
    let turnLeft = wheelsTurn - world.carTurn
    turnLeft = Math.atan2(Math.sin(turnLeft), Math.cos(turnLeft))
    world.carTurnSpeed += (turnLeft * spring - world.carTurnSpeed * calm) * time
    world.carTurn += world.carTurnSpeed * time
}

// Uses the calculator to decide if something breaks
function checkBridge(world: World, beams: Beam[]) {
    const { level } = world
    const carX = (world.backWheel.x + world.frontWheel.x) / 2

    if (world.result === 'driving') {
        // If the car just passed a road dot, check exactly at that dot,
        // because that is where the force is biggest
        const passedDot = Math.floor(carX) > Math.floor(world.lastCarX)
        const checkX = passedDot ? Math.floor(carX) : carX
        world.lastCarX = carX

        // The first half square of a gap is skipped, so the vehicle gets onto the road before it falls
        const isOnBridge = level.gaps.some((gap) => {
            return carX > gap.from + 0.5 && carX < gap.to
        })
        const lastLand = level.lands[level.lands.length - 1]

        const broken = findBrokenBeam(level, beams, checkX, level.vehicle.weight)
        if (broken !== -1) {
            world.result = 'broken'
            world.brokenBeam = broken
            const piece = world.pieces.find((other) => {
                return other.beam === broken
            })
            if (piece !== undefined) {
                breakPiece(world, piece)
            }
        } else if (isOnBridge && getForces(level, beams, carX) === null) {
            world.result = 'unstable'
        } else if (carX > lastLand.from + 0.5) {
            world.result = 'success'
        }
    }

    // Soon after the first beam breaks, the road under the car gives way too
    if ((world.result === 'broken' || world.result === 'unstable') && !world.roadBroken) {
        world.timeSinceBreak += 1 / 60
        const road = world.pieces.find((piece) => {
            return piece.material === 'road' && world.points[piece.from].x <= carX && world.points[piece.to].x >= carX
        })
        if (world.timeSinceBreak > 0.35 && road !== undefined) {
            breakPiece(world, road)
            world.roadBroken = true
        }
    }
}

// Stops the world, so the game loop knows it can end
export function stopWorld(world: World) {
    world.isStopped = true
}

// Moves the whole world forward by one frame (1/60 of a second)
export function moveWorld(world: World, beams: Beam[]) {
    const time = 1 / 60 / stepsPerFrame
    for (let i = 0; i < stepsPerFrame; i++) {
        moveStep(world, time)
        moveCarBody(world, time)
    }
    checkBridge(world, beams)
}
