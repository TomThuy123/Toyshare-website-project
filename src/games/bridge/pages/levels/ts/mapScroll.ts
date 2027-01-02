let target = 0
let current = 0
let isMoving = false
let movingMap: HTMLElement | null = null

function move(){
    if (movingMap === null) return
    current = current + (target - current) * 0.12
    if(Math.abs(target - current) > 0.5){
        requestAnimationFrame(move)
        movingMap.scrollLeft = current
    }
    else{
        isMoving = false
    }
}

export function scrollMap(map: HTMLElement, distance: number) {
    movingMap = map

    if(!isMoving){
        isMoving = true
        current = map.scrollLeft
        target = map.scrollLeft
        requestAnimationFrame(move)
    }
    target += distance

    const end = map.scrollWidth - map.clientWidth
    target = Math.max(0, Math.min(target, end))
}

