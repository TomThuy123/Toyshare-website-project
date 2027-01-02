import { IconArrowBackUp, IconPlayerPlay, IconX, IconZoomIn, IconZoomOut } from '@tabler/icons-react'
import '../../styles/parts/BottomBar.css'
import { materials } from '../../../../logic/bridgeLevel'
import type { MaterialName } from '../../../../logic/bridgeLevel'

type BottomBarProps = {
    isBuilding: boolean
    isDriving: boolean
    isFallen: boolean
    canZoom: boolean
    isZoomedOut: boolean
    canUndo: boolean
    canClear: boolean
    chosenMaterial: MaterialName
    onUndo: () => void
    onClear: () => void
    onChooseMaterial: (name: MaterialName) => void
    onZoom: () => void
    onTest: () => void
    onCancel: () => void
    onBuildAgain: () => void
}

/* Same colors as the beams */
const stripeColors = { wood: 'peru', steel: 'steelblue' }
const materialNames: MaterialName[] = ['wood', 'steel']

function BottomBar({
    isBuilding, isDriving, isFallen, canZoom, isZoomedOut, canUndo, canClear, chosenMaterial,
    onUndo, onClear, onChooseMaterial, onZoom, onTest, onCancel, onBuildAgain,
}: BottomBarProps) {
    const zoomName = isZoomedOut ? 'Lại gần' : 'Toàn cảnh'

    return (
        <div className="bottom-container">
            {/* Undo and delete */}
            <div className="bottom-edit">
                <button className="bottom-undo" aria-label="Hoàn tác" title="Hoàn tác" disabled={!isBuilding || !canUndo} onClick={onUndo}>
                    <IconArrowBackUp size={22} />
                </button>
                <button className="bottom-clear" disabled={!isBuilding || !canClear} onClick={onClear}>Xóa hết</button>
            </div>

            {/* Materials */}
            <div className="bottom-materials">
                {materialNames.map((name) => {
                    const isChosen = name === chosenMaterial
                    const material = materials[name]

                    return (
                        <button
                            key={name}
                            className={isChosen ? 'bottom-material-chosen' : 'bottom-material'}
                            aria-pressed={isChosen}
                            disabled={!isBuilding}
                            onClick={() => {onChooseMaterial(name)}}
                        >
                            <span className="bottom-stripe" style={{ background: stripeColors[name] }}></span>
                            {material.name}: {material.price} triệu
                        </button>
                    )
                })}
            </div>

            <div className="bottom-right">
                {/* Zoom */}
                {canZoom && (
                    <button className="bottom-zoom" aria-label={zoomName} title={zoomName} onClick={onZoom}>
                        {isZoomedOut ? <IconZoomIn size={24} /> : <IconZoomOut size={24} />}
                    </button>
                )}

                {/* Test, cancel or fix */}
                {isDriving && <button className="bottom-cancel" onClick={onCancel}><IconX size={20} />Hủy</button>}
                {isFallen && <button className="bottom-again" onClick={onBuildAgain}>Sửa cầu</button>}
                {!isDriving && !isFallen && (
                    <button className="bottom-test" disabled={!isBuilding} onClick={onTest}><IconPlayerPlay size={20} />Thử</button>
                )}
            </div>
        </div>
    )
}

export default BottomBar
