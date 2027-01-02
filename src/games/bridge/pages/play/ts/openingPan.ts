/* In milliseconds */
const waitTime = 500
const panTime = 2000

/* Show the end of a long level, then glide back to the car */
export function startPan(box: HTMLElement) {
    const startTime = performance.now()
    let frame = 0

    function pan() {
        const progress = Math.max(0, Math.min((performance.now() - startTime - waitTime) / panTime, 1))

        /* Starts and ends softly */
        const moved = progress * progress * (3 - 2 * progress)
        box.scrollLeft = (box.scrollWidth - box.clientWidth) * (1 - moved)

        if (progress < 1) {
            frame = requestAnimationFrame(pan)
        } else {
            stopPan()
        }
    }

    function stopPan() {
        cancelAnimationFrame(frame)
        window.removeEventListener('pointerdown', skipPan, true)
        window.removeEventListener('keydown', skipPan, true)
        window.removeEventListener('wheel', stopPan, true)
    }

    /* Go straight to the car */
    function skipPan() {
        stopPan()
        box.scrollLeft = 0
    }

    /* true means before anything else reacts to the click */
    window.addEventListener('pointerdown', skipPan, true)
    window.addEventListener('keydown', skipPan, true)
    window.addEventListener('wheel', stopPan, true)
    pan()

    return stopPan
}
