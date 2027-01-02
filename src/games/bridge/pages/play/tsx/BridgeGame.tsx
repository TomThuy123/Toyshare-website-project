import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import '../styles/BridgeGame.css'
import Header from '../../../../../shared/tsx/Header'
import WinCard from './WinCard'
import levels, { longestBeam, materials } from '../../../logic/bridgeLevel'
import type { Level, MaterialName } from '../../../logic/bridgeLevel'
import { getArrows, getLooseDots, getTriangles } from '../../../logic/bridgeGuide'
import { makePieces, makeWorld, moveWorld, stopWorld, wheelGap, wheelSize } from '../../../logic/bridgePhysics'
import type { World } from '../../../logic/bridgePhysics'
import { getDotLoads, getLoad } from '../../../logic/bridgeStrength'
import type { Beam } from '../../../logic/bridgeStrength'

// The size of one grid square in the drawing, and where the first gap starts
const square = 110
const gapLeft = 180
const roadTop = 200

function toScreenX(x: number) {
    return gapLeft + x * square
}

function toScreenY(y: number) {
    return roadTop + y * square
}

// Reads the number at the end of the address and opens that level
function BridgeGame() {
    const { number } = useParams()
    const level = levels[Number(number) - 1]

    // There is no such level, so go back to the level page
    if (level === undefined) {
        return <Navigate to="/games/bridge" replace />
    }

    // A new key makes React start again with an empty bridge for every level
    return <BridgeLevel key={number} level={level} />
}

// One level of the game
function BridgeLevel({ level }: { level: Level }) {
    const navigate = useNavigate()
    const { lands, gaps, dots, vehicle } = level

    // levels starts counting at 0, but the addresses start at 1
    const levelNumber = levels.indexOf(level) + 1
    const isLastLevel = levelNumber === levels.length
    const [beams, setBeams] = useState<Beam[]>([])
    const [history, setHistory] = useState<Beam[][]>([])
    const [material, setMaterial] = useState<MaterialName>('wood')
    const [notEnoughMoney, setNotEnoughMoney] = useState(false)
    const [selectedDot, setSelectedDot] = useState(-1)
    const [phase, setPhase] = useState('building')
    const [world, setWorld] = useState<World | null>(null)
    const [, setFrame] = useState(0)
    const [brokenBeam, setBrokenBeam] = useState(-1)
    const [wobbleTime, setWobbleTime] = useState(0)

    // useMemo only asks the calculator again when the beams change, not on every frame
    const { load, dotLoads, looseDots, arrows, triangles } = useMemo(() => {
        return {
            load: getLoad(level, beams),
            dotLoads: getDotLoads(level, beams),
            looseDots: getLooseDots(level, beams),
            arrows: getArrows(level, beams),
            triangles: getTriangles(level, beams),
        }
    }, [level, beams])
    const heldDots = dotLoads.filter((dotLoad) => {
        return dotLoad > 0
    }).length

    // Counted from the beams every time, so deleting a beam always gives its money back
    const moneyLeft = beams.reduce((left, beam) => {
        return left - materials[beam.material].price
    }, level.money)

    // While building, the bridge stands still. While testing, the physics moves it.
    const points = world === null ? getWobblingDots() : world.points
    const pieces = world === null ? makePieces(level, beams) : world.pieces
    const car = world === null ? makeWorld(level, beams) : world

    // While something is loose, redraw on every frame so it keeps wobbling
    const isWobbling = phase === 'building' && looseDots.length > 0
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

    // Loose dots hang a little lower and swing. All the others stay still.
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

    // Every change to the bridge goes through here, so it can be undone
    function changeBeams(newBeams: Beam[]) {
        setHistory([...history, beams])
        setBeams(newBeams)
        setSelectedDot(-1)
        setBrokenBeam(-1)
        setNotEnoughMoney(false)
    }

    function undo() {
        setBeams(history[history.length - 1])
        setHistory(history.slice(0, -1))
        setSelectedDot(-1)
        setBrokenBeam(-1)
        setNotEnoughMoney(false)
    }

    function clickDot(dot: number) {
        if (phase !== 'building') {
            return
        }

        setNotEnoughMoney(false)
        if (selectedDot === -1) {
            setSelectedDot(dot)
        } else if (selectedDot === dot) {
            setSelectedDot(-1)
        } else if (canConnect(selectedDot, dot)) {
            if (materials[material].price > moneyLeft) {
                setSelectedDot(-1)
                setNotEnoughMoney(true)
            } else {
                changeBeams([...beams, { from: selectedDot, to: dot, material }])
            }
        } else {
            setSelectedDot(dot)
        }
    }

    function deleteBeam(position: number) {
        if (phase !== 'building') {
            return
        }

        changeBeams(beams.filter((_, i) => {
            return i !== position
        }))
    }

    function testBridge() {
        const newWorld = makeWorld(level, beams)
        setSelectedDot(-1)
        setBrokenBeam(-1)
        setNotEnoughMoney(false)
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

    // Stops the movement first, so nothing keeps running after the student leaves
    function leaveLevel(address: string) {
        if (world !== null) {
            stopWorld(world)
        }
        navigate(address)
    }

    function openNextLevel() {
        if (isLastLevel) {
            leaveLevel('/games/bridge')
        } else {
            leaveLevel(`/games/bridge/${levelNumber + 1}`)
        }
    }

    // First shows how many road dots are held up, then how much the whole bridge can hold
    function getLoadText() {
        if (heldDots < dotLoads.length) {
            return `Đã đỡ: ${heldDots}/${dotLoads.length} điểm`
        }
        return `Cầu chịu được: ${load} kg / Cần: ${vehicle.weight} kg${load >= vehicle.weight ? ' ✓' : ''}`
    }

    function getMessage() {
        if (phase === 'driving') {
            return 'Xe đang qua cầu...'
        }
        if (phase === 'falling' && brokenBeam === -1) {
            return 'Cầu chưa vững nên bị sập. Thử thêm thanh để tạo thành các hình tam giác nhé!'
        }
        if (phase === 'falling') {
            return 'Cầu sập rồi! Thanh màu đỏ bị gãy trước. Em hãy tìm cách giúp nó nhé!'
        }
        if (phase === 'success') {
            return 'Xe đã qua cầu an toàn!'
        }
        if (notEnoughMoney) {
            return `Không đủ tiền mua thanh ${materials[material].name.toLowerCase()}. Em hãy xóa bớt một thanh nhé!`
        }
        if (beams.length === 0) {
            return 'Nhấn vào hai chấm để nối một thanh. Chấm đỏ là chỗ đường sắp sập.'
        }
        if (heldDots < dotLoads.length) {
            return 'Chấm đỏ sắp sập. Hãy nối thêm thanh để tạo thành các hình tam giác nhé!'
        }
        if (load < vehicle.weight) {
            return 'Thanh có mũi tên đỏ sẽ bị gãy. Hãy nhấn vào thanh đó để xóa rồi thay bằng thép, hoặc thêm thanh để đỡ bớt.'
        }
        return 'Không còn mũi tên đỏ nữa! Nhấn Thử để cho xe qua cầu.'
    }

    return (
        <div className="bridge-container">
            <Header />

            {/* Game area */}
            <div className="bridge-area">
                <div className="back-container" onClick={() => {leaveLevel('/games/bridge')}}>← Chọn màn</div>

                {/* Numbers */}
                <div className="numbers-container">
                    <div className="numbers-load">{getLoadText()}</div>
                    <div className="numbers-vehicle">{vehicle.name}: {vehicle.weight} kg</div>
                    <div className="numbers-money">Còn lại: {moneyLeft}/{level.money} triệu</div>
                </div>

                {/* Message */}
                <div className="message-container">{getMessage()}</div>

                {/* Materials */}
                <div className="materials-container">
                    {(Object.keys(materials) as MaterialName[]).map((name) => {
                        return (
                            <button
                                key={name}
                                className={name === material ? 'materials-button-chosen' : 'materials-button'}
                                aria-pressed={name === material}
                                disabled={phase !== 'building'}
                                onClick={() => {setMaterial(name)}}
                            >
                                {materials[name].name}: {materials[name].price} triệu
                            </button>
                        )
                    })}
                </div>

                {/* Drawing, with the win card on top of it */}
                <div className="drawing-area">
                    <svg className="drawing-container" viewBox="0 0 800 460">
                        <rect className="drawing-sky" x="0" y="0" width="800" height="460" />

                        {/* Lands. They are cut off at 0 and 800, the two sides of the drawing */}
                        {lands.map((land) => {
                            const left = Math.max(toScreenX(land.from), 0)
                            const right = Math.min(toScreenX(land.to), 800)
                            return <rect key={land.from} className="drawing-land" x={left} y={roadTop - 6} width={right - left} height="266" />
                        })}

                        {/* Triangles */}
                        {phase === 'building' && triangles.map((triangle) => {
                            const corners = triangle.map((dot) => {
                                return `${toScreenX(points[dot].x)},${toScreenY(points[dot].y)}`
                            })
                            return <polygon key={triangle.join('-')} className="drawing-triangle" points={corners.join(' ')} />
                        })}

                        {/* Road and beams. The second line is invisible and wider, so it is easier to click. */}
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
                                <g key={i} className="drawing-beam" onClick={() => {deleteBeam(piece.beam)}}>
                                    <line className={beamClass} x1={x1} y1={y1} x2={x2} y2={y2} />
                                    <line className="drawing-click" x1={x1} y1={y1} x2={x2} y2={y2} />
                                </g>
                            )
                        })}

                        {/* One arrow on each beam, moving towards the cliffs. The colour shows how hard the beam works. */}
                        {phase === 'building' && arrows.map((arrow) => {
                            const from = points[arrow.from]
                            const to = points[arrow.to]
                            const length = Math.hypot(to.x - from.x, to.y - from.y) * square
                            const turn = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI

                            return (
                                <g
                                    key={`${arrow.from}-${arrow.to}`}
                                    transform={`translate(${toScreenX(from.x)} ${toScreenY(from.y)}) rotate(${turn})`}
                                >
                                    <path
                                        className={`drawing-arrow-${arrow.work}`}
                                        d="M -10 -12 L 12 0 L -10 12 Z"
                                        style={{ '--length': `${length}px` } as CSSProperties}
                                    />
                                </g>
                            )
                        })}

                        {/* Dots. A red dot with a ! is a part of the road that nothing holds up. */}
                        {phase === 'building' && points.map((dot, i) => {
                            const isFalling = dots[i].y === 0 && looseDots.includes(i)
                            let color = dot.fixed ? 'dimgray' : 'white'
                            if (isFalling) {
                                color = 'crimson'
                            }
                            if (selectedDot === i) {
                                color = 'orange'
                            } else if (selectedDot !== -1 && canConnect(selectedDot, i)) {
                                color = 'gold'
                            }

                            return (
                                <g key={i} className="drawing-dot" onClick={() => {clickDot(i)}}>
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

                        {/* Water in front of every gap, so things sink behind it */}
                        {gaps.map((gap) => {
                            return <rect key={gap.from} className="drawing-water" x={toScreenX(gap.from)} y="400" width={(gap.to - gap.from) * square} height="60" />
                        })}
                    </svg>

                    {phase === 'success' && (
                        <WinCard
                            load={load}
                            moneyUsed={level.money - moneyLeft}
                            money={level.money}
                            isLastLevel={isLastLevel}
                            onBuildAgain={buildAgain}
                            onNext={openNextLevel}
                        />
                    )}
                </div>

                {/* Buttons */}
                <div className="buttons-container">
                    {phase === 'building' && <button className="buttons-undo" disabled={history.length === 0} onClick={undo}>Hoàn tác</button>}
                    {phase === 'building' && <button className="buttons-delete" disabled={beams.length === 0} onClick={() => {changeBeams([])}}>Xóa hết</button>}
                    {phase === 'building' && <button className="buttons-test" onClick={testBridge}>Thử</button>}
                    {phase === 'falling' && <button className="buttons-again" onClick={buildAgain}>Sửa cầu</button>}
                </div>
            </div>
        </div>
    )
}

export default BridgeGame
