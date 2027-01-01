import '../styles/QuestionPage.css'
import Header from '../../../shared/tsx/Header'
import { useState } from 'react'

function QuestionPage() {
    const scriptAddress = 'https://script.google.com/macros/s/AKfycbx75wdBf4Su2LQjms6MMxkEQMjPqLhTwD-8qZqrBKqNq-XuqNJlOF_nibAEkqPgM1ca/exec'
    const [question, setQuestion] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('')

    async function sendQuestion() {
        /* Stop if a question is already being sent */
        if(message === 'Đang gửi...') {
            return
        }

        /* Check if its not an empty message */
        if(question.trim() === '') {
            setMessage('Em hãy nhập câu hỏi trước nhé.')
            return
        }

        /* Check if its not a valid email */
        if(!email.includes('@')) {
            setMessage('Email này chưa đúng.')
            return
        }

        /* Placeholder message */
        setMessage('Đang gửi...')

        /* Attempt to send message */
        try {
            const response = await fetch(scriptAddress, {
                method: 'POST',
                body: JSON.stringify({ question: question, email: email })
            })
            const result = await response.text()

            if (result === 'OK') {
                setMessage('Đã gửi! Cảm ơn em.')
                setQuestion('')
                setEmail('')
            } else {
                setMessage('Chưa gửi được. Em kiểm tra lại nhé.')
            }
        } catch {
            setMessage('Chưa gửi được. Em thử lại sau nhé.')
        }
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
                    <div>Em có câu hỏi gì?</div>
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
                    <div>Email chỉ dùng để trả lời em.</div>
                    <div> {message} </div>
                </div>
            </div>
        </div>
    )
}

export default QuestionPage
