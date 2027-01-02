import { useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import '../styles/BridgeGame.css'
import BridgeDrawing from './parts/BridgeDrawing'
import TopBar from './parts/TopBar'
import BottomBar from './parts/BottomBar'
import WinCard from './parts/WinCard'
import { useBridgeTest } from '../ts/bridgeTest'
import { getLoadText, getMessage } from '../ts/bridgeText'
import levels, { longestBeam, materials } from '../../../logic/bridgeLevel'
import type { Level, MaterialName } from '../../../logic/bridgeLevel'
import { getDotLoads, getLoad } from '../../../logic/bridgeStrength'
import type { Beam } from '../../../logic/bridgeStrength'

/* Open the level in the address */
function BridgeGame() {
    const { number } = useParams()
    const level = levels[Number(number) - 1]

    /* No such level */
    if (level === undefined) {
        return <Navigate to="/games/bridge" replace />
    }

    /* New key, so every level starts empty */
    return <BridgeLevel key={number} level={level} />
}

/* One level */
function BridgeLevel({ level }: { level: Level }) {
    const navigate = useNavigate()
    const { lands, dots, vehicle } = level

    const levelNumber = levels.indexOf(level) + 1
    const isLastLevel = levelNumber === levels.length

    /* Up to 4 squares already fit on the screen */
    const canZoom = lands[lands.length - 1].from - lands[0].to > 4

    /* States */
    const [beams, setBeams] = useState<Beam[]>([])
    const [history, setHistory] = useState<Beam[][]>([])
    const [material, setMaterial] = useState<MaterialName>('wood')
    const [notEnoughMoney, setNotEnoughMoney] = useState(false)
    const [selectedDot, setSelectedDot] = useState(-1)
    const [isZoomedOut, setIsZoomedOut] = useState(false)
    const { phase, world, brokenBeam, startTest, stopTest, forgetBrokenBeam } = useBridgeTest(level, beams)

    /* Calculate again only when the beams change */
    const { load, dotLoads } = useMemo(() => {
        return {
            load: getLoad(level, beams),
            dotLoads: getDotLoads(level, beams),
        }
    }, [level, beams])
    const heldDots = dotLoads.filter((dotLoad) => {
        return dotLoad > 0
    }).length

    /* Money */
    const moneyLeft = beams.reduce((left, beam) => {
        return left - materials[beam.material].price
    }, level.money)

    /* Building */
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

    function clearMarks() {
        setSelectedDot(-1)
        setNotEnoughMoney(false)
        forgetBrokenBeam()
    }

    /* Change the beams and remember the old ones */
    function changeBeams(newBeams: Beam[]) {
        setHistory([...history, beams])
        setBeams(newBeams)
        clearMarks()
    }

    /* Undo an action */
    function undo() {
        setBeams(history[history.length - 1])
        setHistory(history.slice(0, -1))
        clearMarks()
    }

    /* Selecting a dot */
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

    /* Deletion of a beam via clicking */
    function deleteBeam(position: number) {
        if (phase !== 'building') {
            return
        }

        changeBeams(beams.filter((_, i) => {
            return i !== position
        }))
    }

    /* Start vehicle test */
    const testStartTime = useRef(0)
    function testBridge() {
        testStartTime.current = performance.now()
        clearMarks()
        startTest()
    }

    /* Cancelling test */
    function cancelTest() {
        /* Double-clicking Thử should not cancel */
        if (performance.now() - testStartTime.current > 500) {
            stopTest()
        }
    }

    /* Next level */
    function openNextLevel() {
        if (isLastLevel) {
            navigate('/games/bridge')
        } else {
            navigate(`/games/bridge/${levelNumber + 1}`)
        }
    }

    /* Texts */
    const gameState = {
        phase,
        brokenBeam,
        notEnoughMoney,
        material,
        beamCount: beams.length,
        heldDots,
        roadDots: dotLoads.length,
        load,
        vehicleWeight: vehicle.weight,
    }

    /* Other Components */
    return (
        <div className="bridge-container">
            <BridgeDrawing
                level={level}
                beams={beams}
                world={world}
                brokenBeam={brokenBeam}
                isZoomedOut={isZoomedOut}
                selectedDot={selectedDot}
                canConnect={canConnect}
                onClickDot={clickDot}
                onClickBeam={deleteBeam}
            />

            {phase === 'success' && (
                <WinCard
                    load={load}
                    moneyUsed={level.money - moneyLeft}
                    money={level.money}
                    isLastLevel={isLastLevel}
                    onBuildAgain={stopTest}
                    onNext={openNextLevel}
                />
            )}

            <TopBar
                levelName={level.name}
                loadText={getLoadText(gameState)}
                vehicleName={vehicle.name}
                vehicleWeight={vehicle.weight}
                moneyLeft={moneyLeft}
                money={level.money}
                message={getMessage(gameState)}
                onHome={() => {navigate('/games/bridge')}}
            />

            <BottomBar
                isBuilding={phase === 'building'}
                isDriving={phase === 'driving'}
                isFallen={phase === 'falling'}
                canZoom={canZoom}
                isZoomedOut={isZoomedOut}
                canUndo={history.length > 0}
                canClear={beams.length > 0}
                chosenMaterial={material}
                onUndo={undo}
                onClear={() => {changeBeams([])}}
                onChooseMaterial={setMaterial}
                onZoom={() => {setIsZoomedOut(!isZoomedOut)}}
                onTest={testBridge}
                onCancel={cancelTest}
                onBuildAgain={stopTest}
            />
        </div>
    )
}

export default BridgeGame
