import '../styles/LevelCard.css'
import { useNavigate } from 'react-router'
import { resetScroll } from '../ts/mapScroll';
import levels from '../../../logic/bridgeLevel'

/* x and y are the middle of the node that was clicked */
type LevelCardProps = {
    levelNumber: number
    x: number
    y: number
}

function LevelCard({ levelNumber, x, y }: LevelCardProps) {
    const navigate = useNavigate();
    // Low nodes get the card above them, high nodes get it below, so it always fits on the map
    const isAbove = y > 200

    // Lists start counting at 0, but the levels start at 1
    const level = levels[levelNumber - 1]

    return (
        <div
            className="card-container"
            role="group"
            aria-label={`Màn ${levelNumber}`}
            style={{ left: x, top: isAbove ? y - 203 : y + 73 }}
            // Do auto scroll when card appears
            ref={(card) => {
                if (card === null) return
                resetScroll()
                card?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })}
            }
        >
            {/* The small arrow that points at the node */}
            <div className="card-arrow" style={{ top: isAbove ? 121 : -9 }}></div>

            {/* Title and stars. The stars are only a placeholder for now */}
            <div className="card-top">
                <div className="card-title">Màn {levelNumber}</div>
                <div className="card-stars">★★★</div>
            </div>

            {/* Level info */}
            <div className="card-info">{level.vehicle.name}: {level.vehicle.weight} kg</div>
            <div className="card-info">Ngân sách: {level.money} triệu</div>

            <div 
                className="card-play"
                onClick={()=>{navigate(`/games/bridge/${levelNumber}`)}}
            >
                    Chơi
            </div>
        </div>
    )
}

export default LevelCard
