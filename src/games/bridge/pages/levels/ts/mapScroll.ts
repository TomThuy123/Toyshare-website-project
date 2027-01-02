// How quickly the map closes the gap. Smaller = a longer, softer slowdown
const glideSpeed = 4

let target = 0
let current = 0
let lastTime = 0
let isMoving = false
let movingMap: HTMLElement | null = null

// Runs every frame while the map is moving. The browser gives it the time, in milliseconds
function move(time: number){
    if (movingMap === null) return

    // Time since the last frame, so the glide takes equally long on slow and fast screens
    const seconds = Math.max(0, time - lastTime) / 1000
    lastTime = time

    current = current + (target - current) * (1 - Math.exp(-glideSpeed * seconds))
    if(Math.abs(target - current) > 0.5){
        requestAnimationFrame(move)
        movingMap.scrollLeft = current
    }
    else{
        isMoving = false
    }
}

export function resetScroll(){
    target = current
}

export function scrollMap(map: HTMLElement, distance: number) {
    movingMap = map

    if(!isMoving){
        isMoving = true
        lastTime = performance.now()
        current = map.scrollLeft
        target = map.scrollLeft
        requestAnimationFrame(move)
    }
    target += distance * 1.6    

    const end = map.scrollWidth - map.clientWidth
    target = Math.max(0, Math.min(target, end))
}

