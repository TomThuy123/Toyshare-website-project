import { HashRouter, Routes, Route } from 'react-router'
import HomePage from './pages/home/tsx/HomePage'
import AboutPage from './pages/about/tsx/AboutPage'
import GamePage from './pages/games/tsx/GamePage'
import QuestionPage from './pages/questions/tsx/QuestionPage'
import BridgeGame from './games/bridge/tsx/BridgeGame'

function App() {
    return (
        <HashRouter>
            <Routes>
                <Route path="/" element={<HomePage/>} />
                <Route path="/about" element={<AboutPage/>} />
                <Route path="/games" element={<GamePage/>} />
                <Route path="/games/bridge" element={<BridgeGame/>} />
                <Route path="/questions" element={<QuestionPage/>} />
            </Routes>
        </HashRouter>
    )
}

export default App