/* The cogwheel behind a level's number: one circle, and six bars across it that stick out as twelve teeth */
function LevelWheel({ isChosen }: { isChosen: boolean }) {
    return (
        <svg
            className="map-wheel"
            viewBox="-58 -58 116 116"
            fill={isChosen ? '#1f5382' : '#2f74ad'}
            style={{ transform: isChosen ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
            <circle r="46" />
            {[0, 30, 60, 90, 120, 150].map((angle) => {
                return <rect key={angle} x="-7" y="-55" width="14" height="110" rx="3" transform={`rotate(${angle})`} />
            })}
        </svg>
    )
}

export default LevelWheel
