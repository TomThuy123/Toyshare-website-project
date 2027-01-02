import '../styles/MapBackground.css'

/* The moving picture behind the level map. It is only decoration and knows nothing about the levels.
   Visibility, wobble and speed are in MapBackground.css. */


/* Cogwheels */

// Goes in: the middle and the size of a circle. Comes out: the circle as path text
function getCircle(x: number, y: number, size: number) {
    return `M ${x + size} ${y} A ${size} ${size} 0 1 0 ${x - size} ${y} A ${size} ${size} 0 1 0 ${x + size} ${y} Z`
}

// Goes in: how many teeth. Comes out: the shape of the cogwheel as path text
function getGearShape(teeth: number) {
    const size = teeth * 4
    const points: string[] = []

    // Each tooth has four points: bottom, top, top, bottom
    for (let tooth = 0; tooth < teeth; tooth++) {
        for (const [distance, shift] of [[size - 7.5, -0.3], [size + 6.5, -0.16], [size + 6.5, 0.16], [size - 7.5, 0.3]]) {
            const angle = (tooth + shift) * 2 * Math.PI / teeth
            points.push(`${distance * Math.cos(angle)} ${distance * Math.sin(angle)}`)
        }
    }

    // One hole in the middle, and five around it in the bigger cogwheels
    let holes = getCircle(0, 0, size * 0.2)
    if (teeth > 9) {
        for (let hole = 0; hole < 5; hole++) {
            const angle = hole * 2 * Math.PI / 5
            holes += getCircle(size * 0.52 * Math.cos(angle), size * 0.52 * Math.sin(angle), size * 0.17)
        }
    }

    return `M ${points.join(' L ')} Z ${holes}`
}

type GearProps = {
    x: number
    y: number
    teeth: number
    startAngle: number
    direction: 'normal' | 'reverse'
}

function Gear({ x, y, teeth, startAngle, direction }: GearProps) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <g className="gear-turn" style={{ animationDuration: `${teeth * 1.75}s`, animationDirection: direction }}>
                <path transform={`rotate(${startAngle})`} fill="currentColor" fillRule="evenodd" d={getGearShape(teeth)} />
            </g>
        </g>
    )
}


/* Parts that the vehicles share */

function Wheel({ x, size }: { x: number, size: number }) {
    const inside = size * 0.64

    return (
        <g transform={`translate(${x} ${-size})`}>
            <circle r={size} fill="#3f7698" />
            <circle r={inside} fill="#d3e7f3" />
            <path className="vehicle-spokes" stroke="#3f7698" strokeWidth="1.4" d={`M ${-inside} 0 H ${inside} M 0 ${-inside} V ${inside}`} />
        </g>
    )
}

// Three puffs, one after another
function Smoke({ x, y, size }: { x: number, y: number, size: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle className="vehicle-smoke" r={size} fill="#9cc4dc" />
            <circle className="vehicle-smoke" r={size} fill="#9cc4dc" style={{ animationDelay: '0.7s' }} />
            <circle className="vehicle-smoke" r={size} fill="#9cc4dc" style={{ animationDelay: '1.4s' }} />
        </g>
    )
}


/* Vehicles. They face right, and 0 0 is the spot on the road under their middle */

function Truck() {
    return (
        <g className="truck" transform="scale(1.45)">
            <Smoke x={-45} y={-9} size={4} />
            <g className="vehicle-bounce">
                <g className="vehicle-tilt">
                    {/* Frame, then cargo box and cab, then window, then lines on the box */}
                    <path fill="#5a92b5" d="M -42 -11 H 39 V -7 H -42 Z" />
                    <path fill="#6fa5c6" d="M -43 -12 V -40 H 12 V -12 Z M 15 -9 V -33 H 28 Q 31 -33 33 -29 L 37 -20 Q 40 -19 40 -16 V -9 Z" />
                    <path fill="#d3e7f3" d="M 20 -29 H 27 L 32 -20 H 20 Z" />
                    <path stroke="#5a92b5" strokeWidth="2" d="M -29 -35 V -17 M -15 -35 V -17 M -1 -35 V -17" />
                </g>
            </g>
            <Wheel x={-29} size={7.5} />
            <Wheel x={-11} size={7.5} />
            <Wheel x={27} size={7.5} />
        </g>
    )
}

function Car() {
    return (
        <g className="car" transform="scale(1.25)">
            <Smoke x={-32} y={-8} size={2.8} />
            <g className="vehicle-bounce">
                <g className="vehicle-tilt">
                    {/* Body, then windows and headlight */}
                    <path fill="#6fa5c6" d="M -30 -6 V -14 Q -30 -18 -26 -19 L -18 -20 Q -12 -30 -7 -30 H 5 Q 10 -30 17 -20 L 26 -17.5 Q 31 -16 31 -11 V -6 Z" />
                    <path fill="#d3e7f3" d="M -13 -20 Q -9 -27 -6 -27 H -2 V -20 Z M 1 -20 V -27 H 5 Q 8 -27 13 -20 Z M 28 -15 h 3 v 3 h -3 Z" />
                </g>
            </g>
            <Wheel x={-17} size={6.5} />
            <Wheel x={18} size={6.5} />
        </g>
    )
}

function Scooter() {
    return (
        <g className="scooter" transform="scale(0.95)">
            <g className="vehicle-bounce">
                <g className="vehicle-tilt" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {/* Scooter: bars, mudguard, body, seat, headlight */}
                    <path stroke="#3f7698" strokeWidth="2.5" d="M 12 -20 L 15 -6.5 M -6 -9 L -15 -6.5 M 12 -23 L 8 -25" />
                    <path stroke="#3f7698" strokeWidth="2" d="M 8 -12 Q 15 -17 22 -11" />
                    <path fill="#4f87aa" d="M -22 -15 Q -14 -19 -3 -17 Q 1 -11 6 -11 L 10 -23 L 14 -22 L 12 -8 Q 4 -5 -6 -6 L -14 -9 Z" />
                    <path stroke="#2f6385" strokeWidth="2.5" d="M -18 -18 Q -9 -21 -1 -18" />
                    <circle cx="14" cy="-19" r="2" fill="#f4fafd" />

                    {/* Rider: leg, shirt, arm, helmet, visor */}
                    <path stroke="#8dbbd8" strokeWidth="4.5" d="M -7 -21 L 3 -19 L 2 -10" />
                    <path stroke="#f4fafd" strokeWidth="8" d="M -7 -24 L -4 -32" />
                    <path stroke="#c3dcec" strokeWidth="3.2" d="M -3 -32 L 1 -26 L 8 -25" />
                    <circle cx="-2" cy="-41" r="5.5" fill="#3f7698" />
                    <path fill="#d3e7f3" d="M -1 -43 H 3.5 V -39.5 H -1 Z" />
                </g>
            </g>
            <Wheel x={-15} size={6.5} />
            <Wheel x={15} size={6.5} />
        </g>
    )
}


/* Bridge. The road is at y = 150 */

// The thin lines hanging from the cables. Each one starts at x y and goes down to the road
const hangingLines: { x: number, y: number }[] = []
for (let step = 1; step < 10; step++) {
    const part = step / 10
    const middleY = 20 + 460 * part * (1 - part)
    const sideY = 20 * (1 - part) * (1 - part) + 240 * part * (1 - part) + 150 * part * part

    hangingLines.push({ x: 430 - 340 * part, y: sideY })
    hangingLines.push({ x: 430 + 340 * part, y: middleY })
    hangingLines.push({ x: 770 + 340 * part, y: sideY })
}

function Bridge() {
    return (
        <g>
            {/* Cables */}
            <g fill="none" stroke="currentColor" strokeWidth="5">
                <path d="M 90 150 Q 260 120 430 20" />
                <path d="M 430 20 Q 600 250 770 20" />
                <path d="M 770 20 Q 940 120 1110 150" />
            </g>

            {/* Hanging lines */}
            {hangingLines.map((line) => {
                return <path key={line.x} stroke="currentColor" strokeWidth="2" d={`M ${line.x} ${line.y} V 150`} />
            })}

            {/* Two towers and the road */}
            <rect x="423" y="14" width="14" height="186" fill="currentColor" />
            <rect x="763" y="14" width="14" height="186" fill="currentColor" />
            <rect x="0" y="150" width="1200" height="9" fill="currentColor" />
        </g>
    )
}


/* The whole background */

function MapBackground() {
    return (
        <div className="background-container" aria-hidden="true">
            {/* Three cogwheels on the right that turn each other, and one alone on the left */}
            <svg className="background-gears" viewBox="0 0 270 240">
                <Gear x={80} y={80} teeth={16} startAngle={0} direction="normal" />
                <Gear x={176} y={80} teeth={8} startAngle={22.5} direction="reverse" />
                <Gear x={176} y={160} teeth={12} startAngle={0} direction="normal" />
            </svg>
            <svg className="background-gear" viewBox="-65 -65 130 130">
                <Gear x={0} y={0} teeth={12} startAngle={0} direction="reverse" />
            </svg>

            {/* Bridge with vehicles. A minus delay means the vehicle is already that far into its drive */}
            <svg className="background-bridge" viewBox="0 0 1200 200">
                <Bridge />
                <g transform="translate(0 150)">
                    <g className="vehicle-drive" style={{ animationDelay: '-5s' }}><Truck /></g>
                    <g className="vehicle-drive" style={{ animationDelay: '-13s' }}><Scooter /></g>
                    <g className="vehicle-drive" style={{ animationDelay: '-21s' }}><Car /></g>
                    <g className="vehicle-drive" style={{ animationDelay: '-29s' }}><Scooter /></g>
                </g>
            </svg>
        </div>
    )
}

export default MapBackground
