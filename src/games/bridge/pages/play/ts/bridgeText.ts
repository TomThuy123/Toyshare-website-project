import { materials } from '../../../logic/bridgeLevel'
import type { MaterialName } from '../../../logic/bridgeLevel'
import type { Phase } from './bridgeTest'

/* What the texts depend on */
type GameState = {
    phase: Phase
    brokenBeam: number
    notEnoughMoney: boolean
    material: MaterialName
    beamCount: number
    heldDots: number
    roadDots: number
    load: number
    vehicleWeight: number
}

export function getLoadText({ heldDots, roadDots, load, vehicleWeight }: GameState) {
    if (heldDots < roadDots) {
        return `Đã đỡ: ${heldDots}/${roadDots} điểm`
    }
    return `Cầu chịu được: ${load} kg / Cần: ${vehicleWeight} kg${load >= vehicleWeight ? ' ✓' : ''}`
}

export function getMessage({ phase, brokenBeam, notEnoughMoney, material, beamCount, heldDots, roadDots, load, vehicleWeight }: GameState) {
    if (phase === 'driving') {
        return 'Xe đang qua cầu...'
    }
    if (phase === 'falling' && brokenBeam === -1) {
        return 'Cầu chưa vững nên bị sập. Thử thêm thanh để tạo thành các hình tam giác nhé!'
    }
    if (phase === 'falling') {
        return 'Cầu sập rồi! Thanh màu đỏ bị gãy trước. Em hãy tìm cách giúp nó nhé!'
    }
    if (phase === 'success') {
        return 'Xe đã qua cầu an toàn!'
    }
    if (notEnoughMoney) {
        return `Không đủ tiền mua thanh ${materials[material].name.toLowerCase()}. Em hãy xóa bớt một thanh nhé!`
    }
    if (beamCount === 0) {
        return 'Nhấn vào hai chấm để nối một thanh. Chấm đỏ là chỗ đường sắp sập.'
    }
    if (heldDots < roadDots) {
        return 'Chấm đỏ sắp sập. Hãy nối thêm thanh để tạo thành các hình tam giác nhé!'
    }
    if (load < vehicleWeight) {
        return 'Thanh có mũi tên đỏ sẽ bị gãy. Hãy nhấn vào thanh đó để xóa rồi thay bằng thép, hoặc thêm thanh để đỡ bớt.'
    }
    return 'Không còn mũi tên đỏ nữa! Nhấn Thử để cho xe qua cầu.'
}
