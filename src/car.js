// ─── car.js ──────────────────────────────────────────────────────────
export const SPEED     = 0.18;
export const TURN_RATE = 0.022;

const SPRING_DAMP = 0.72; // SUSPENSION SPRING CONTANTS.  DAMP < 1 = ENERGY LOSS PER FRAME. LOWER = BOUNCIER, HIGHER = SLUGGISH

// ─── STATE  ───────────────────────────────────────────────────────────
let heading          = 0;
let odometer         = 0;
let bodyOffsetY      = 0; // PIXELS - POSITIVE = CAR SINKS DOWN
let bodyVelY         = 0;
let spriteOffsetX    = 0;
let targetOffsetX    = 0;
let currentFrame     = 1;

const keys = { left: false, right: false };

// ─── PUBLIC  API ──────────────────────────────────────────────────────
export function init() {
    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft')  keys.left  = true;
        if (e.key === 'ArrowRight') keys.right = true;
    });
    window.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowLeft')  keys.left  = false;
        if (e.key === 'ArrowRight') keys.right = false;
    });
}

export function update(dt) { // CALL ONCE PER FRAME - RETURNS A SNAPSHOT OTHER MODULES CAN READ
    if (keys.left) { // STEERING
        heading      += TURN_RATE * dt;
        currentFrame  = 0;
        targetOffsetX = -100;
    } else if (keys.right) {
        heading      -= TURN_RATE * dt;
        currentFrame  = 2;
        targetOffsetX = 100;
    } else {
        currentFrame  = 1;
        targetOffsetX = 0;
    }

    spriteOffsetX += (targetOffsetX - spriteOffsetX) * 0.08;  // SMOOTH LATERAL SPRITE DRIFT

    bodyVelY    *= SPRING_DAMP; // SUSPENSTION SPRING - bodyVelY IS DRIVEN EXTERNALLY VIA applyBump() WHEN TERRAIN IS FLAT IT DECAYS TO 0
    bodyOffsetY += bodyVelY +5;
    bodyOffsetY *= SPRING_DAMP;

    return {
        heading,
        currentFrame,
        spriteOffsetX,
        bodyOffsetY,
        odometer,
    };
}

export function addOdometer(delta) { // ADD TO THE ODOMETER FROM OUTSIDE (ground.js PROVIDES THE DELTA)
    odometer += delta;
}

export function applyBump(force) {  // KICK TE SUSPENSION - CALL THIS FROM TERRAIN / COLISSION CODE LATER - POSITIVE FORCE = UPWARD HIT (CAR BOUNCES UP THEN FALLS BACK) 
    bodyVelY -= force;
}

export function getHeading()  { return heading;  }
export function getOdometer() { return odometer; }
