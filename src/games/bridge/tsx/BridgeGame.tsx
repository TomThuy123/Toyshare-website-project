import { useState } from 'react'
import '../styles/BridgeGame.css'
import Header from '../../../shared/tsx/Header'
import { dots, gapWidth, longestBeam, vehicle } from '../bridgeLevel'
import { makePieces, makeWorld, moveWorld, stopWorld, wheelGap, wheelSize } from '../bridgePhysics'
import type { World } from '../bridgePhysics'
import { getLoad } from '../bridgeStrength'
import type { Beam } from '../bridgeStrength'

// The size of one grid square in the drawing, and where the gap starts
const square = 110
const gapLeft = 180
const roadTop = 200

function toScreenX(x: number) {
    return gapLeft + x * square
}

function toScreenY(y: number) {
    return roadTop + y * square
}

function BridgeGame() {
    const [beams, setBeams] = useState<Beam[]>([])
    const [selectedDot, setSelectedDot] = useState(-1)
    const [phase, setPhase] = useState('building')
    const [world, setWorld] = useState<World | null>(null)
    const [, setFrame] = useState(0)
    const [brokenBeam, setBrokenBeam] = useState(-1)

    const load = getLoad(beams)

    // While building, the bridge stands still. While testing, the physics moves it.
    const points = world === null ? dots : world.points
    const pieces = world === null ? makePieces(beams) : world.pieces
    const car = world === null ? makeWorld(beams) : world

    function canConnect(from: number, to: number) {
        const a = dots[from]
        const b = dots[to]
        const isRoad = a.y === 0 && b.y === 0
        const isLand = a.fixed && b.fixed
        const length = Math.hypot(a.x - b.x, a.y - b.y)
        const alreadyThere = beams.some((beam) => {
            return (beam.from === from && beam.to === to) || (beam.from === to && beam.to === from)
        })

        return from !== to && !isRoad && !isLand && !alreadyThere && length <= longestBeam
    }

    function clickDot(dot: number) {
        if (phase !== 'building') {
            return
        }

        if (selectedDot === -1) {
            setSelectedDot(dot)
        } else if (selectedDot === dot) {
            setSelectedDot(-1)
        } else if (canConnect(selectedDot, dot)) {
            setBeams([...beams, { from: selectedDot, to: dot }])
            setSelectedDot(-1)
            setBrokenBeam(-1)
        } else {
            setSelectedDot(dot)
        }
    }

    function deleteBeam(position: number) {
        if (phase !== 'building') {
            return
        }

        setBeams(beams.filter((_, i) => {
            return i !== position
        }))
        setBrokenBeam(-1)
    }

    function deleteAll() {
        setBeams([])
        setSelectedDot(-1)
        setBrokenBeam(-1)
    }

    function testBridge() {
        const newWorld = makeWorld(beams)
        setSelectedDot(-1)
        setBrokenBeam(-1)
        setWorld(newWorld)
        setPhase('driving')

        let lastTime = performance.now()
        let waiting = 0
        let framesAfterEnd = 0

        // Runs once for every frame, like a game loop
        function drive(time: number) {
            // The student pressed the button to build again
            if (newWorld.isStopped) {
                return
            }

            // Move the physics forward 60 times a second on every screen
            waiting += Math.min(time - lastTime, 100)
            lastTime = time
            while (waiting >= 1000 / 60) {
                waiting -= 1000 / 60
                moveWorld(newWorld, beams)
                if (newWorld.result !== 'driving') {
                    framesAfterEnd += 1
                }
            }

            if (newWorld.result === 'success') {
                setPhase('success')
            } else if (newWorld.result !== 'driving') {
                setBrokenBeam(newWorld.brokenBeam)
                setPhase('falling')
            }

            // Tell React to draw the new positions
            setFrame(time)

            // Keep moving for 6 seconds after the end, so the pieces can settle
            if (framesAfterEnd < 360) {
                requestAnimationFrame(drive)
            }
        }

        requestAnimationFrame(drive)
    }

    function buildAgain() {
        if (world !== null) {
            stopWorld(world)
        }
        setWorld(null)
        setPhase('building')
    }

    function getMessage() {
        if (phase === 'driving') {
            return 'Xe đang qua cầu...'
        }
        if (phase === 'falling' && brokenBeam === -1) {
            return 'Cầu chưa vững nên bị sập. Thử thêm thanh gỗ để tạo thành các hình tam giác nhé!'
        }
        if (phase === 'falling') {
            return 'Cầu sập rồi! Thanh màu đỏ bị gãy trước. Em hãy tìm cách giúp nó nhé!'
        }
        if (phase === 'success') {
            return 'Xe đã qua cầu an toàn!'
        }
        return 'Nhấn vào hai chấm để đặt một thanh gỗ. Nhấn vào thanh gỗ để xóa.'
    }

    return (
        <div className="bridge-container">
            <Header />

            {/* Game area */}
            <div className="bridge-area">

                {/* Numbers */}
                <div className="numbers-container">
                    <div className="numbers-load">
                        Sức chịu tải: {load === null ? 'Cầu chưa vững' : `${load} kg`}
                    </div>
                    <div className="numbers-vehicle">{vehicle.name}: {vehicle.weight} kg</div>
                </div>

                {/* Message */}
                <div className="message-container">{getMessage()}</div>

                {/* Drawing */}
                <svg className="drawing-container" viewBox="0 0 800 460">
                    <rect className="drawing-sky" x="0" y="0" width="800" height="460" />
                    <rect className="drawing-land" x="0" y={roadTop - 6} width={gapLeft} height="266" />
                    <rect className="drawing-land" x={toScreenX(gapWidth)} y={roadTop - 6} width="180" height="266" />

                    {/* Road and beams. The second line is invisible and wider, so it is easier to click. */}
                    {pieces.map((piece, i) => {
                        const x1 = toScreenX(points[piece.from].x)
                        const y1 = toScreenY(points[piece.from].y)
                        const x2 = toScreenX(points[piece.to].x)
                        const y2 = toScreenY(points[piece.to].y)

                        if (piece.isRoad) {
                            return <line key={i} className="drawing-road" x1={x1} y1={y1} x2={x2} y2={y2} />
                        }

                        const isRed = piece.beam === brokenBeam
                        return (
                            <g key={i} className="drawing-beam" onClick={() => {deleteBeam(piece.beam)}}>
                                <line className={isRed ? 'drawing-wood-broken' : 'drawing-wood'} x1={x1} y1={y1} x2={x2} y2={y2} />
                                <line className="drawing-click" x1={x1} y1={y1} x2={x2} y2={y2} />
                            </g>
                        )
                    })}

                    {/* Dots */}
                    {phase === 'building' && dots.map((dot, i) => {
                        let color = dot.fixed ? 'dimgray' : 'white'
                        if (selectedDot === i) {
                            color = 'orange'
                        } else if (selectedDot !== -1 && canConnect(selectedDot, i)) {
                            color = 'gold'
                        }

                        return (
                            <g key={i} className="drawing-dot" onClick={() => {clickDot(i)}}>
                                <circle cx={toScreenX(dot.x)} cy={toScreenY(dot.y)} r="24" fill="transparent" />
                                <circle cx={toScreenX(dot.x)} cy={toScreenY(dot.y)} r="9" fill={color} stroke="black" strokeWidth="2" />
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

                    {/* Water in front, so things sink behind it */}
                    <rect className="drawing-water" x={gapLeft} y="400" width={gapWidth * square} height="60" />
                </svg>

                {/* Buttons */}
                <div className="buttons-container">
                    {phase === 'building' && <button className="buttons-delete" onClick={deleteAll}>Xóa hết</button>}
                    {phase === 'building' && <button className="buttons-test" onClick={testBridge}>Thử</button>}
                    {phase === 'falling' && <button className="buttons-again" onClick={buildAgain}>Sửa cầu</button>}
                    {phase === 'success' && <button className="buttons-again" onClick={buildAgain}>Xây tiếp</button>}
                </div>
            </div>
        </div>
    )
}

export default BridgeGame
