import { IconCoin, IconHome, IconMotorbike, IconTriangle } from '@tabler/icons-react'
import '../../styles/parts/TopBar.css'

type TopBarProps = {
    levelName: string
    loadText: string
    vehicleName: string
    vehicleWeight: number
    moneyLeft: number
    money: number
    message: string
    onHome: () => void
}

function TopBar({ levelName, loadText, vehicleName, vehicleWeight, moneyLeft, money, message, onHome }: TopBarProps) {
    return (
        <div className="top-container">
            <div className="top-row">
                {/* Home button and level name */}
                <div className="top-left">
                    <button className="top-home" aria-label="Chọn màn" onClick={onHome}>
                        <IconHome size={24} />
                    </button>
                    <div className="top-name">{levelName}</div>
                </div>

                {/* Bridge and vehicle info */}
                <div className="top-info">
                    <div className="top-load">
                        <IconTriangle size={20} color="#ba7517" />
                        {loadText}
                    </div>
                    <div className="top-vehicle">
                        <IconMotorbike size={20} color="#d85a30" />
                        {vehicleName}: {vehicleWeight} kg
                    </div>
                </div>

                {/* Money */}
                <div className="top-money">
                    <IconCoin size={20} color="#3b6d11" />
                    Còn lại:
                    <span className="top-money-number">{moneyLeft}/{money} triệu</span>
                </div>
            </div>

            {/* Message */}
            <div className="top-message">{message}</div>
        </div>
    )
}

export default TopBar
