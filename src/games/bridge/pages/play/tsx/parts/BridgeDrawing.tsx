import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import '../../styles/parts/BridgeDrawing.css'
import type { Level } from '../../../../logic/bridgeLevel'
import { getArrows, getLooseDots, getTriangles } from '../../../../logic/bridgeGuide'
import { makePieces, makeWorld, wheelGap, wheelSize } from '../../../../logic/bridgePhysics'
import type { World } from '../../../../logic/bridgePhysics'
import type { Beam } from '../../../../logic/bridgeStrength'
import { scrollMap } from '../../../levels/ts/mapScroll'
import { startDrag } from '../../ts/dragScroll'
import { followCar, startFollow, stopFollow } from '../../ts/followCar'
import { startPan } from '../../ts/openingPan'
import { getPlace, keepPlace } from '../../ts/zoomView'

/* Drawing sizes */
const square = 110
const gapLeft = 180
const roadTop = 200

/* How much of the scene is seen without zooming out */
const normalWidth = 800

/* Past the edge of any screen */
const farAway = 5000

function toScreenX(x: number) {
    return gapLeft + x * square
}

function toScreenY(y: number) {
    return roadTop + y * square
}

type BridgeDrawingProps = {
    level: Level
    beams: Beam[]
    world: World | null
    brokenBeam: number
    isZoomedOut: boolean
    selectedDot: number
    canConnect: (from: number, to: number) => boolean
    onClickDot: (dot: number) => void
    onClickBeam: (beam: number) => void
}

function BridgeDrawing({ level, beams, world, brokenBeam, isZoomedOut, selectedDot, canConnect, onClickDot, onClickBeam }: BridgeDrawingProps) {
    const { lands, gaps, dots } = level
    const isBuilding = world === null
    const isDriving = world !== null && world.result === 'driving'
    const [wobbleTime, setWobbleTime] = useState(0)

    /* Longer levels get a wider scene */
    const sceneLeft = toScreenX(lands[0].to) - gapLeft
    const sceneRight = toScreenX(lands[lands.length - 1].from) + gapLeft
    const sceneWidth = sceneRight - sceneLeft

    /* Calculate again only when the beams change */
    const { looseDots, arrows, triangles } = useMemo(() => {
        return {
            looseDots: getLooseDots(level, beams),
            arrows: getArrows(level, beams),
            triangles: getTriangles(level, beams),
        }
    }, [level, beams])

    /* Physics only moves things during a test */
    const points = world === null ? getWobblingDots() : world.points
    const pieces = world === null ? makePieces(level, beams) : world.pieces
    const car = world === null ? makeWorld(level, beams) : world

    /* Where the car is, from 0 (start of the level) to 1 (end) */
    const carX = toScreenX((car.backWheel.x + car.frontWheel.x) / 2)
    const carPlace = (carX - sceneLeft) / sceneWidth

    /* Show the whole level once when it opens */
    const box = useRef<HTMLDivElement>(null)
    useLayoutEffect(() => {
        if (box.current !== null && box.current.scrollWidth > box.current.clientWidth) {
            return startPan(box.current)
        }
    }, [])

    /* Start following when a test starts */
    useLayoutEffect(() => {
        if (world !== null && box.current !== null) {
            startFollow(box.current)
        }
    }, [world])

    /* Follow the car every time it is drawn */
    useLayoutEffect(() => {
        if (world !== null && box.current !== null) {
            followCar(box.current, carPlace * box.current.scrollWidth)
        }
    })

    /* Look at the same place again after zooming out and in */
    const wasZoomedOut = useRef(false)
    const oldPlace = useRef(0)
    useLayoutEffect(() => {
        if (box.current === null || wasZoomedOut.current === isZoomedOut) return
        wasZoomedOut.current = isZoomedOut

        if (isZoomedOut) {
            oldPlace.current = getPlace(box.current)
        }
        if (!isDriving) {
            stopFollow()
            keepPlace(box.current, world === null ? oldPlace.current : carPlace)
        }
    })

    /* Wobbling */
    const isWobbling = isBuilding && looseDots.length > 0
    useEffect(() => {
        if (!isWobbling) {
            return
        }

        let frame = requestAnimationFrame(wobble)
        function wobble(time: number) {
            setWobbleTime(time / 1000)
            frame = requestAnimationFrame(wobble)
        }
        return () => {
            cancelAnimationFrame(frame)
        }
    }, [isWobbling])

    /* Loose dots hang lower and swing */
    function getWobblingDots() {
        return dots.map((dot, i) => {
            if (!looseDots.includes(i)) {
                return dot
            }
            return {
                ...dot,
                x: dot.x + 0.03 * Math.sin(wobbleTime * 4 + dot.y),
                y: dot.y + 0.07 + 0.03 * Math.sin(wobbleTime * 5 + dot.x),
            }
        })
    }

    /* Draw the scene */
    return (
        <div
            ref={box}
            className="drawing-box"
            style={{ '--scene-width': sceneWidth, '--seen-width': isZoomedOut ? sceneWidth : normalWidth } as CSSProperties}
            onWheel={(event) => {
                if (isDriving) return
                stopFollow()
                scrollMap(event.currentTarget, event.deltaY)
            }}
            onPointerDown={(event) => {
                if (isDriving) return
                stopFollow()
                startDrag(event)
            }}
        >
            <div className="drawing-scene">
                <svg className="drawing-container" viewBox={`${sceneLeft} 60 ${sceneWidth} 360`}>
                    {/* Lands */}
                    {lands.map((land, i) => {
                        const left = i === 0 ? -farAway : toScreenX(land.from)
                        const right = i === lands.length - 1 ? farAway : toScreenX(land.to)
                        return <rect key={land.from} className="drawing-land" x={left} y={roadTop - 6} width={right - left} height={farAway} />
                    })}

                    {/* Triangles */}
                    {isBuilding && triangles.map((triangle) => {
                        const corners = triangle.map((dot) => {
                            return `${toScreenX(points[dot].x)},${toScreenY(points[dot].y)}`
                        })
                        return <polygon key={triangle.join('-')} className="drawing-triangle" points={corners.join(' ')} />
                    })}

                    {/* Road and beams */}
                    {pieces.map((piece, i) => {
                        const x1 = toScreenX(points[piece.from].x)
                        const y1 = toScreenY(points[piece.from].y)
                        const x2 = toScreenX(points[piece.to].x)
                        const y2 = toScreenY(points[piece.to].y)

                        if (piece.material === 'road') {
                            return <line key={i} className="drawing-road" x1={x1} y1={y1} x2={x2} y2={y2} />
                        }

                        let beamClass = piece.material === 'steel' ? 'drawing-steel' : 'drawing-wood'
                        if (piece.beam === brokenBeam) {
                            beamClass = 'drawing-beam-broken'
                        }

                        return (
                            <g key={i} className="drawing-beam" onClick={() => {onClickBeam(piece.beam)}}>
                                <line className={beamClass} x1={x1} y1={y1} x2={x2} y2={y2} />
                                {/* Invisible, for easier clicking */}
                                <line className="drawing-click" x1={x1} y1={y1} x2={x2} y2={y2} />
                            </g>
                        )
                    })}

                    {/* Arrows */}
                    {isBuilding && arrows.map((arrow) => {
                        const from = points[arrow.from]
                        const to = points[arrow.to]
                        const length = Math.hypot(to.x - from.x, to.y - from.y) * square
                        const turn = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI

                        return (
                            <g
                                // Arrow movement
                                key={`${arrow.from}-${arrow.to}`}
                                transform={`translate(${toScreenX(from.x)} ${toScreenY(from.y)}) rotate(${turn})`}
                            >
                                <path
                                    // Arrow visual
                                    className={`drawing-arrow-${arrow.work}`}
                                    d="M -10 -12 L 12 0 L -10 12 Z"
                                    style={{ '--length': `${length}px` } as CSSProperties}
                                />
                            </g>
                        )
                    })}

                    {/* Dots */}
                    {isBuilding && points.map((dot, i) => {
                        const isFalling = dots[i].y === 0 && looseDots.includes(i)
                        let color = dot.fixed ? 'dimgray' : 'white'

                        // Dot color change
                        if (isFalling) {
                            color = 'crimson'
                        }
                        if (selectedDot === i) {
                            color = 'orange'
                        } else if (selectedDot !== -1 && canConnect(selectedDot, i)) {
                            color = 'gold'
                        }

                        return (
                            <g key={i} className="drawing-dot" onClick={() => {onClickDot(i)}}>
                                <circle cx={toScreenX(dot.x)} cy={toScreenY(dot.y)} r="24" fill="transparent" />
                                <circle cx={toScreenX(dot.x)} cy={toScreenY(dot.y)} r={isFalling ? 13 : 9} fill={color} stroke="black" strokeWidth="2" />
                                {isFalling && <text className="drawing-dot-warning" x={toScreenX(dot.x)} y={toScreenY(dot.y) + 7}>!</text>}
                            </g>
                        )
                    })}

                    {/* Vehicle */}
                    <rect
                        className="drawing-car"
                        x={-wheelGap * square / 2 - 8}
                        y="-26"
                        width={wheelGap * square + 16}
                        height="22"
                        rx="6"
                        transform={`translate(${toScreenX((car.backWheel.x + car.frontWheel.x) / 2)} ${toScreenY(car.carY)}) rotate(${car.carTurn * 180 / Math.PI})`}
                    />
                    <circle className="drawing-wheel" cx={toScreenX(car.backWheel.x)} cy={toScreenY(car.backWheel.y)} r={wheelSize * square} />
                    <circle className="drawing-wheel" cx={toScreenX(car.frontWheel.x)} cy={toScreenY(car.frontWheel.y)} r={wheelSize * square} />

                    {/* Water, in front of everything */}
                    {gaps.map((gap) => {
                        return <rect key={gap.from} className="drawing-water" x={toScreenX(gap.from)} y="400" width={(gap.to - gap.from) * square} height={farAway} />
                    })}
                </svg>
            </div>
        </div>
    )
}

export default BridgeDrawing
