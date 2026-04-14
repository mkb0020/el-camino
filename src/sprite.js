// ─── sprite.js ───────────────────────────────────────────────────────
const FRAME_WIDTH  = 741;
const FRAME_HEIGHT = 250;
const SCALE        = 0.8;
const OFFSET_FIX   = 120; // MOVES SPRITE TO CENTER OF SCREEN

// ── SPOKES FOR FRAMES 0 AND 2 ───────────────────────────────────────
const SPOKE_COLOR = 'rgba(255, 200, 100, 0.6)';
const SPOKE_WIDTH = 2;
const SPOKE_COUNT = 5;
const SPIN_RATE   = -35; // ODOMETER MULTIPLIER; NEGATIVE = FORWARD ROLL

// ── TREAD STRIPE STYLE (REAR VIEW — FRAME 1) ─────────────────────────
const TREAD_COLOR     = 'rgba(255, 255, 255, 0.27)';
const TREAD_BAND_H    = 6;   
const TREAD_GAP       = 13;  
const TREAD_SPEED     = 80;  

// ── PER-FRAME WHEEL DEFINITIONS ───────────────────────────────────────
// sx, sy : WHEEL CENTRE IN PIXELS FROM THE FRAMES LEFT EDGE            
// r      : WHEEL RADIUS IN PIXELS (AT SCALE=1)
// type   : 'SPOKES' OR 'TREAD'         
// rx, ry : ELLIPSE RADIİ FOR TREAD CLIP (RX = HALF-WIDTH, RY = HALF HEIGHT)
//
const FRAME_WHEELS = {
    0: [ // LEFT TURN
        { sx: 58,  sy: 200, r: 26, type: 'spokes' }, 
        { sx: 218, sy: 204, r: 18, type: 'spokes' }, 
    ],
    1: [ // STRAIGHT
        { sx: 110, sy: 228, rx: 18, ry: 20, type: 'tread' }, 
        { sx: 320, sy: 228, rx: 18, ry: 20, type: 'tread' }, 
    ],
    2: [ //RIGHT TURN
        { sx: 683, sy: 200, r: 26, type: 'spokes' }, 
        { sx: 523, sy: 204, r: 18, type: 'spokes' }, 
    ],
};

//  MODULE STATE
let spriteCanvas, ctx, sprite, ready = false;

export function init(onReady) {
    spriteCanvas = document.getElementById('spriteCanvas');
    ctx = spriteCanvas.getContext('2d');
    resize();

    sprite     = new Image();
    sprite.src = 'assets/elCamino.png';

    const start = () => { if (!ready) { ready = true; onReady?.(); } };
    sprite.onload = start;
    setTimeout(start, 800); 

    window.addEventListener('resize', resize);
}

function resize() {
    spriteCanvas.width  = window.innerWidth;
    spriteCanvas.height = window.innerHeight;
}

export function draw({ currentFrame, spriteOffsetX, bodyOffsetY, odometer }) {
    ctx.clearRect(0, 0, spriteCanvas.width, spriteCanvas.height);
    if (!ready) return;

    const drawW = FRAME_WIDTH  * SCALE;
    const drawH = FRAME_HEIGHT * SCALE;

    const baseX   = (spriteCanvas.width / 2) - (drawW / 2) + OFFSET_FIX + spriteOffsetX; // WHEEL LAYER STAYS GROUNDED - NO bodyOffsetY
    const groundY = spriteCanvas.height - drawH - 20;
    const bodyY   = groundY + bodyOffsetY; // BODY BOUNCES ON TOP OF GROUNDED POSITION

    drawWheels(currentFrame, baseX, groundY, odometer); // WHEELS FIRST - BODY WILL COVER OVERLAP NATURALLY

  
    ctx.globalCompositeOperation = 'screen'; // BODY ON TOP - SCREEN BLEND MAKES PURE BLACK PIXELS INVISIVLE
    ctx.drawImage(
        sprite,
        currentFrame * FRAME_WIDTH, 0,  // SOURCE
        FRAME_WIDTH, FRAME_HEIGHT,
        baseX, bodyY,                    // DISTINATION (BOUNCES)
        drawW, drawH
    );
    ctx.globalCompositeOperation = 'source-over'; // RESET FOR WHEEL DRAWS NEXT FRAME
}

// ─── WHEEL RENDERING 
function drawWheels(frameIdx, x, y, odometer) {
    const wheels     = FRAME_WHEELS[frameIdx] ?? [];
    const wheelAngle = odometer * SPIN_RATE;

    wheels.forEach((w) => {
        const wx = x + w.sx * SCALE;
        const wy = y + w.sy * SCALE;

        ctx.save();
        ctx.translate(wx, wy);

        if (w.type === 'spokes') {
            drawSpokes(w.r * SCALE, wheelAngle);
        } else if (w.type === 'tread') {
            drawTread(w.rx * SCALE, w.ry * SCALE, odometer);
        }

        ctx.restore();
    });
}

function drawSpokes(r, angle) { // SPOKES
    ctx.rotate(angle);
    ctx.strokeStyle = SPOKE_COLOR;
    ctx.lineWidth   = SPOKE_WIDTH;
    for (let i = 0; i < SPOKE_COUNT; i++) {
        const a = (i / SPOKE_COUNT) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
    }
    ctx.beginPath(); // HUB DOT
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
}


function drawTread(rx, ry, odometer) { // TIRE TREAD FOR FRAME 1 - CLIPPED TO AN OVAL
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    const bandH = TREAD_BAND_H * SCALE;
    const gap   = TREAD_GAP * SCALE;
    const cycle = bandH + gap;

    const scroll = (odometer * TREAD_SPEED * SCALE) % cycle; // SCROLL OFFSET: WRAPS WITHIN ONE CYCLE SO BANDS LOOP SEAMLESSLY

    const numBands = Math.ceil((ry * 2) / cycle) + 2; // DRAW ENOUGH BANDS TO ALWAYS FILL THE CLIPPED AREA
    for (let i = 0; i < numBands; i++) {
        const bandY = -ry - bandH + scroll + i * cycle;
        ctx.fillStyle = TREAD_COLOR;
        ctx.fillRect(-rx, bandY, rx * 2, bandH);
    }

}
