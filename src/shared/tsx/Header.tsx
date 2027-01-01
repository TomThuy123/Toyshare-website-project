import { useNavigate } from 'react-router'
import '../styles/Header.css'

function Header() {
    const navigate = useNavigate()

    return (
        <header className="header">
            <div className="header-title">Toyshare</div>

            <nav className="header-links">
                <div className="header-link" onClick={() => {navigate('/')}}>Trang chủ</div>
                <div className="header-link" onClick={() => {navigate('/about')}}>Về chúng tôi</div>
                <div className="header-link" onClick={() => {navigate('/games')}}>Trò chơi</div>
                <div className="header-link" onClick={() => {navigate('/questions')}}>Hỏi đáp</div>
            </nav>
        </header>
    )
}

export default Header
