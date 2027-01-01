import '../styles/AboutPage.css'
import Header from '../../../shared/tsx/Header'

function AboutPage() {
    return (
        <div className="about-container">
            <Header />

            {/* Intro section */}
            <div className="intro-container">
                <div className="intro-title">Về chúng tôi</div>
                <div>Giới thiệu ngắn</div>
            </div>
            
            {/* Story section */}
            <div className="story-container">
                <div className="story-row">
                    <div className="story-picture">Hình 1</div>
                    <div className="story-text">Câu chuyện</div>
                </div>

                <div className="story-row">
                    <div className="story-text">Sứ mệnh</div>
                    <div className="story-picture">Hình 2</div>
                </div>

                <div className="story-row">
                    <div className="story-picture">Hình 3</div>
                    <div className="story-text">Tầm nhìn</div>
                </div>
            </div>

            {/* Values section */}
            <div className="values-container">
                <div className="values-title">Giá trị</div>
                <div className="values-row">
                    <div className="values-box">Giá trị 1</div>
                    <div className="values-box">Giá trị 2</div>
                    <div className="values-box">Giá trị 3</div>
                    <div className="values-box">Giá trị 4</div>
                </div>
            </div>

            {/* Contributor section */}
            <div className="contributors-container">
                <div className="contributors-title">Nhóm thực hiện</div>
                <div className="contributors-row">
                    <div className="contributors-box">Thành viên 1</div>
                    <div className="contributors-box">Thành viên 2</div>
                    <div className="contributors-box">Thành viên 3</div>
                </div>
            </div>
        </div>
    )
}

export default AboutPage
