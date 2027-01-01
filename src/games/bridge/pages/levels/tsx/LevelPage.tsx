import { useNavigate } from 'react-router'
import '../styles/LevelPage.css'
import Header from '../../../../../shared/tsx/Header'

const levelList = [
    { number: 1, address: '/games/bridge/1', ready: true },
    { number: 2, address: '/games/bridge/2', ready: true },
    { number: 3, address: '/games/bridge/3', ready: true },
    { number: 4, address: '', ready: false },
    { number: 5, address: '', ready: false }
]

function LevelPage() {
    const navigate = useNavigate();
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
                                    ? <div className="levels-box" onClick={()=>{navigate(level.address)}}>Màn {level.number}</div> 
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
