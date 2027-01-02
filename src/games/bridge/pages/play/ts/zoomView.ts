import { resetScroll } from '../../levels/ts/mapScroll'

/* A little longer than the zoom in BridgeDrawing.css, in milliseconds */
const zoomTime = 500

let frame = 0

/* The middle of the view, from 0 (start of the level) to 1 (end) */
export function getPlace(box: HTMLElement) {
    return (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth
}

/* Keep a place in the middle while the scene changes size */
export function keepPlace(box: HTMLElement, place: number) {
    resetScroll()
    cancelAnimationFrame(frame)
    const startTime = performance.now()

    function keep() {
        box.scrollLeft = place * box.scrollWidth - box.clientWidth / 2
        if (performance.now() - startTime < zoomTime) {
            frame = requestAnimationFrame(keep)
        }
    }
    keep()
}
