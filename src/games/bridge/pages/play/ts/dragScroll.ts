import type { PointerEvent } from 'react'
import { resetScroll } from '../../levels/ts/mapScroll'

/* Pull the scene sideways with the mouse */
export function startDrag(event: PointerEvent<HTMLElement>) {
    const target = event.target as Element

    /* Fingers can already swipe, and dots and beams are for clicking */
    if (event.pointerType !== 'mouse' || event.button !== 0 || target.closest('.drawing-dot, .drawing-beam')) {
        return
    }

    const box = event.currentTarget
    const startMouse = event.clientX
    const startScroll = box.scrollLeft
    resetScroll()

    function drag(event: globalThis.PointerEvent) {
        box.scrollLeft = startScroll - (event.clientX - startMouse)
    }

    function stopDrag() {
        window.removeEventListener('pointermove', drag)
        window.removeEventListener('pointerup', stopDrag)
        window.removeEventListener('pointercancel', stopDrag)
    }

    window.addEventListener('pointermove', drag)
    window.addEventListener('pointerup', stopDrag)
    window.addEventListener('pointercancel', stopDrag)
}
