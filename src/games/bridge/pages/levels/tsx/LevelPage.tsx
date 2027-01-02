import { useState } from 'react'
import '../styles/LevelPage.css'
import Header from '../../../../../shared/tsx/Header'
import LevelCard from './LevelCard'
import LevelWheel from './LevelWheel'
import MapBackground from './MapBackground'
import levels from '../../../logic/bridgeLevel'
import {scrollMap} from '../ts/mapScroll'

function LevelPage() {
    // The number of the level that was clicked. 0 means none, so no card is shown
    const [chosenLevel, setChosenLevel] = useState(0)
 
    return (
        <div className="level-container">
            <MapBackground/>
            <Header/>

            {/* Title section */}
            <div className="title-container">Chọn màn chơi</div>

            {/* Map section */}
            <div className="map-container" 
                onWheel={(event) => {
                    // Ease of scroll
                    scrollMap(event.currentTarget, event.deltaY)
                }}>
                <div className="map-area">

                    {/* Manually drawn lines. Clicking an empty spot closes the card */}
                    <svg className="map-drawing" onClick={() => {setChosenLevel(0)}}>
                        <path className="map-line" d="M 120 280 H 220 Q 250 280 250 250 V 190 Q 250 160 280 160 H 380" />
                        <path className="map-line" d="M 380 160 V 310 Q 380 340 410 340 H 600" />
                        <path className="map-line" d="M 600 340 H 810 Q 840 340 840 310 V 210" />
                        <path className="map-line" d="M 840 210 H 920 Q 950 210 950 180 V 100 Q 950 70 980 70 H 1060" />
                        <path className="map-line" d="M 1060 70 H 1270 Q 1300 70 1300 100 V 250" />
                        <path className="map-line" d="M 1300 250 V 330 Q 1300 360 1330 360 H 1520" />
                        <path className="map-line" d="M 1520 360 H 1610 Q 1640 360 1640 330 V 220 Q 1640 190 1670 190 H 1760" />
                        <path className="map-line" d="M 1760 190 V 110 Q 1760 80 1790 80 H 2000" />
                        <path className="map-line" d="M 2000 80 H 2100 Q 2130 80 2130 110 V 230 Q 2130 260 2160 260 H 2260" />
                    </svg>

                    {/* Nodes. They come after the lines, so they sit on top and hide the line ends */}
                    {levels.map((level, index) => {
                        // index starts counting at 0, but the levels start at 1
                        const levelNumber = index + 1
                        const isChosen = chosenLevel === levelNumber

                        return (
                            <div
                                key={levelNumber}
                                className="map-node"
                                style={{ left: level.nodeCoordinates.x, top: level.nodeCoordinates.y }}
                                onClick={() => {setChosenLevel(isChosen ? 0 : levelNumber)}}
                            >
                                <LevelWheel isChosen={isChosen} />
                                <div className="map-number">{levelNumber}</div>
                            </div>
                        )
                    })}

                    {/* Check if a level is chosen and pop up the card */}
                    {chosenLevel > 0 && (
                        <LevelCard
                            key={chosenLevel}
                            levelNumber={chosenLevel}
                            x={levels[chosenLevel - 1].nodeCoordinates.x}
                            y={levels[chosenLevel - 1].nodeCoordinates.y}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}

export default LevelPage
