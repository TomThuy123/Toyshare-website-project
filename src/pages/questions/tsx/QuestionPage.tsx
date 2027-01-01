import '../styles/QuestionPage.css'
import Header from '../../../shared/tsx/Header'
import { useState } from 'react'

function QuestionPage() {
    const [question, setQuestion] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('')

    function sendQuestion() {
        if(question.trim() === '') {
            setMessage('Em hãy nhập câu hỏi trước nhé.')
            return
        }

        if(!email.includes('@')) {
            setMessage('Email này chưa đúng.')
            return
        }

        setMessage('Đã gửi! Cảm ơn em.')
    }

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
                    <textarea 
                        className="questions-text" 
                        placeholder="Câu hỏi của em" 
                        value={question}
                        onChange={(event)=>{setQuestion(event.target.value)}}
                    />
                    <input 
                        className="questions-email" 
                        type="email" 
                        placeholder="Email" 
                        value={email}
                        onChange={(event)=>{setEmail(event.target.value)}}
                    />
                    <div className="questions-send" onClick={sendQuestion}>Gửi câu hỏi</div>
                    <div> {message} </div>
                </div>
            </div>
        </div>
    )
}

export default QuestionPage
