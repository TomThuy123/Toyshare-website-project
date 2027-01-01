import { Link } from 'react-router'
import '../styles/LevelPage.css'
import Header from '../../../../../shared/tsx/Header'

/* Every box on this page. When a level is finished, give it an address and change ready to true */
const levelList = [
    { number: 1, address: '/games/bridge/1', ready: true },
    { number: 2, address: '', ready: false },
    { number: 3, address: '', ready: false },
    { number: 4, address: '', ready: false },
    { number: 5, address: '', ready: false }
]

function LevelPage() {
    return (
        <div className="level-container">
            <Header/>

            {/* Title section */}
            <div className="title-container">Chọn màn chơi</div>

            {/* Levels section */}
            <div className="levels-container">
                <div className="levels-row">
                    {levelList.map((level) => {
                        return (
                            <div key={level.number} className="levels-item">
                                {/* The line to the level before. The first level has none */}
                                {level.number > 1 && <div className="levels-line"></div>}

                                {level.ready
                                    ? <Link className="levels-box" to={level.address}>Màn {level.number}</Link>
                                    : <div className="levels-soon">
                                        <div>Màn {level.number}</div>
                                        <div>Sắp ra mắt</div>
                                    </div>
                                }
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

export default LevelPage
