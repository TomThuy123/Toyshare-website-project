import '../styles/QuestionPage.css'
import Header from '../../../shared/tsx/Header'

function QuestionPage() {
    return (
        <div className="questions">
            <Header />

            <div className="questions-main">
                <div className="questions-common">
                    <div>Câu hỏi thường gặp</div>
                    <div className="questions-item">Câu hỏi 1</div>
                    <div className="questions-item">Câu hỏi 2</div>
                    <div className="questions-item">Câu hỏi 3</div>
                    <div className="questions-item">Câu hỏi 4</div>
                    <div className="questions-item">Câu hỏi 5</div>
                </div>

                <div className="questions-letter">
                    <div>Em có câu hỏi?</div>
                    <div className="questions-text">Câu hỏi của em</div>
                    <div className="questions-email">Email</div>
                    <div className="questions-send">Gửi câu hỏi</div>
                </div>
            </div>
        </div>
    )
}

export default QuestionPage
