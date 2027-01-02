import { useNavigate } from 'react-router'
import '../styles/LevelPage.css'
import Header from '../../../../../shared/tsx/Header'
import levels from '../../../logic/bridgeLevel'

function LevelPage() {
    const navigate = useNavigate()

    return (
        <div className="level-container">
            <Header/>

            {/* Title section */}
            <div className="title-container">Chọn màn chơi</div>

            {/* Map section */}
            <div className="map-container" onWheel={(event) => {event.currentTarget.scrollLeft += event.deltaY}}>
                <div className="map-area">

                    {/* Manually drawn lines */}
                    <svg className="map-drawing">
                        <path className="map-line" d="M 120 280 H 250 V 160 H 380" />
                        <path className="map-line" d="M 380 160 V 340 H 600" />
                        <path className="map-line" d="M 600 340 H 840 V 210" />
                        <path className="map-line" d="M 840 210 H 950 V 70 H 1060" />
                        <path className="map-line" d="M 1060 70 H 1300 V 250" />
                        <path className="map-line" d="M 1300 250 V 360 H 1520" />
                        <path className="map-line" d="M 1520 360 H 1640 V 190 H 1760" />
                        <path className="map-line" d="M 1760 190 V 80 H 2000" />
                        <path className="map-line" d="M 2000 80 H 2130 V 260 H 2260" />
                    </svg>

                    {/* Nodes. They come after the lines, so they sit on top and hide the line ends */}
                    {levels.map((level, index) => {
                        // index starts counting at 0, but the levels start at 1
                        const levelNumber = index + 1

                        return (
                            <div
                                key={levelNumber}
                                className="map-node"
                                style={{ left: level.nodeCoordinates.x, top: level.nodeCoordinates.y }}
                                onClick={() => {navigate(`/games/bridge/${levelNumber}`)}}
                            >
                                {levelNumber}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

export default LevelPage
