import { useEffect, useState } from 'react'
import { makeWorld, moveWorld, stopWorld } from '../../../logic/bridgePhysics'
import type { World } from '../../../logic/bridgePhysics'
import type { Beam } from '../../../logic/bridgeStrength'
import type { Level } from '../../../logic/bridgeLevel'

export type Phase = 'building' | 'driving' | 'falling' | 'success'

/* Runs the test and remembers how it is going */
export function useBridgeTest(level: Level, beams: Beam[]) {
    const [phase, setPhase] = useState<Phase>('building')
    const [world, setWorld] = useState<World | null>(null)
    const [brokenBeam, setBrokenBeam] = useState(-1)
    const [, setFrame] = useState(0)

    /* Stop the old test when it ends or the page closes */
    useEffect(() => {
        return () => {
            if (world !== null) {
                stopWorld(world)
            }
        }
    }, [world])

    function startTest() {
        const newWorld = makeWorld(level, beams)
        setBrokenBeam(-1)
        setWorld(newWorld)
        setPhase('driving')

        let lastTime = performance.now()
        let waiting = 0
        let framesAfterEnd = 0

        /* Runs every frame */
        function drive(time: number) {
            if (newWorld.isStopped) {
                return
            }

            /* Same speed on every screen */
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

            /* Redraw */
            setFrame(time)

            /* Stop 6 seconds after the end */
            if (framesAfterEnd < 360) {
                requestAnimationFrame(drive)
            }
        }

        requestAnimationFrame(drive)
    }

    function stopTest() {
        setWorld(null)
        setPhase('building')
    }

    function forgetBrokenBeam() {
        setBrokenBeam(-1)
    }

    return { phase, world, brokenBeam, startTest, stopTest, forgetBrokenBeam }
}
