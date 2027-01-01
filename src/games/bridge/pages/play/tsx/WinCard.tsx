import '../styles/WinCard.css'

/* Everything BridgeGame gives to this card */
type WinCardProps = {
    load: number
    moneyUsed: number
    money: number
    isLastLevel: boolean
    onBuildAgain: () => void
    onNext: () => void
}

function WinCard({ load, moneyUsed, money, isLastLevel, onBuildAgain, onNext }: WinCardProps) {
    return (
        <div className="win-container">
            <div className="win-card">
                <div className="win-title">Qua màn rồi!</div>
                {isLastLevel && <div>Em đã qua hết các màn hiện có!</div>}

                {/* Results */}
                <div>Cầu chịu được: {load} kg</div>
                <div>Đã dùng: {moneyUsed}/{money} triệu</div>

                {/* Buttons */}
                <div className="win-row">
                    <div className="win-again" onClick={onBuildAgain}>Xây tiếp</div>
                    <div className="win-next" onClick={onNext}>{isLastLevel ? 'Chọn màn' : 'Màn tiếp theo'}</div>
                </div>
            </div>
        </div>
    )
}

export default WinCard
