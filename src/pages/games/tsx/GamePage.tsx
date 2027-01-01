import { useState } from 'react'
import { useNavigate } from 'react-router'
import '../styles/GamePage.css'
import Header from '../../../shared/tsx/Header'
import gameList from '../../../games/gameList'

function GamePage() {
    const navigate = useNavigate()

    /* The position of the chosen game in the list. 0 is the first game */
    const [selected, setSelected] = useState(0)
    const game = gameList[selected]

    function nextGame() {
        /* After the last game, go back to the first */
        if (selected === gameList.length - 1) {
            setSelected(0)
        } else {
            setSelected(selected + 1)
        }
    }

    function previousGame() {
        /* Before the first game, go to the last */
        if (selected === 0) {
            setSelected(gameList.length - 1)
        } else {
            setSelected(selected - 1)
        }
    }

    return (
        <div className="games-container" style={{ background: game.color }}>
            <Header/>

            {/* Category section */}
            <div className="category-container">
                <div className="category-row">
                    <div className="category-box">Tất cả</div>
                    <div className="category-box">Kỹ năng</div>
                    <div className="category-box">Nghề nghiệp</div>
                </div>
                <div className="category-all">Xem tất cả</div>
            </div>

            {/* Selected game section */}
            <div className="selected-container">
                <div className="selected-picture">Hình trò chơi</div>
                <div className="selected-name">{game.name}</div>
                <div>{game.job}</div>

                {game.ready
                    ? <div className="selected-play" onClick={() => {navigate(game.address)}}>Chơi ngay</div>
                    : <div className="selected-soon">Sắp ra mắt</div>
                }
            </div>

            {/* Dial section */}
            <div className="dial-container">
                <div className="dial-arrow" onClick={previousGame}>←</div>
                <div className="dial-half">La bàn</div>
                <div className="dial-arrow" onClick={nextGame}>→</div>
            </div>
        </div>
    )
}

export default GamePage
