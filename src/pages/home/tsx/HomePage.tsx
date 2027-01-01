import '../styles/HomePage.css'
import { useNavigate } from 'react-router'
import Header from '../../../shared/tsx/Header'

function HomePage() {
    const navigate = useNavigate();
    return (
        <div className="home">
            <Header />

            <div className="home-main">
                <div 
                    className="home-button" 
                    onClick = {() => {navigate('/games')}}>
                    Vào trò chơi
                </div>
            </div>
        </div>
    )
}

export default HomePage
