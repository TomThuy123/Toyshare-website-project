import '../styles/LevelCard.css'
import { useNavigate } from 'react-router'
import { resetScroll } from '../ts/mapScroll';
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
