import { resetScroll } from '../../levels/ts/mapScroll'

/* Bigger catches up faster */
const followSpeed = 5

let current = 0
let lastTime = 0
let isFollowing = false

/* Start from where the student is looking */
export function startFollow(box: HTMLElement) {
    resetScroll()
    current = box.scrollLeft
    lastTime = performance.now()
    isFollowing = true
}

export function stopFollow() {
    isFollowing = false
}

/* Move the view a little closer to the car */
export function followCar(box: HTMLElement, carPlace: number) {
    if (!isFollowing) return

    const time = performance.now()
    const seconds = (time - lastTime) / 1000
    lastTime = time

    /* Keep the car in the middle, but stay inside the scene */
    const end = box.scrollWidth - box.clientWidth
    const target = Math.max(0, Math.min(carPlace - box.clientWidth / 2, end))

    current = current + (target - current) * (1 - Math.exp(-followSpeed * seconds))
    box.scrollLeft = current
}
