import * as THREE from 'three';

const GRID_SIZE = 1024;
const CELL_SIZE = 80;
const TEX_SCALE = 0.056; // WORLD-SPEED → TEXTURE-OFFSET MULTIPLIER

let neonGridTexture;

export function init(scene, renderer) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = GRID_SIZE;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF'; // BASE FILL (TEMPORARY WHITE)
    ctx.fillRect(0, 0, GRID_SIZE, GRID_SIZE);

    // HORIZONTAL AND VERTICAL LINES
    for (let i = 0; i <= GRID_SIZE; i += CELL_SIZE) {
        drawLine(ctx, 0, i, GRID_SIZE, i, '#00ffff', 3);
        drawLine(ctx, 0, i, GRID_SIZE, i, '#88ffff', 1);
        drawLine(ctx, i, 0, i, GRID_SIZE, '#830cde', 3);
        drawLine(ctx, i, 0, i, GRID_SIZE, '#764ba2', 1);
    }

    for (let x = 0; x <= GRID_SIZE; x += CELL_SIZE) { // INTERSECTION DOTS
        for (let y = 0; y <= GRID_SIZE; y += CELL_SIZE) {
            drawDot(ctx, x, y, 4, '#ff66ff');
            drawDot(ctx, x, y, 2, '#ffffff');
        }
    }

    for (let i = -GRID_SIZE; i < GRID_SIZE * 2; i += CELL_SIZE * 2) { //   DIAGONAL ACCENT LINES
        drawLine(ctx, i, 0, i + GRID_SIZE, GRID_SIZE, '#830cde', 1);
        drawLine(ctx, 0, i, GRID_SIZE, i + GRID_SIZE, '#830cde', 1);
    }

    neonGridTexture = new THREE.CanvasTexture(canvas);
    neonGridTexture.wrapS = THREE.RepeatWrapping;
    neonGridTexture.wrapT = THREE.RepeatWrapping;
    neonGridTexture.repeat.set(80, 80);
    neonGridTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(2000, 2000),
        new THREE.MeshStandardMaterial({
            map: neonGridTexture,
            roughness: 0.4,
            metalness: 0.7,
            emissive: new THREE.Color(0x331144),
            emissiveIntensity: 0.1,
        })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    scene.add(ground);
}
export function update(heading, speed, dt) { // CALLED EVERY FRAME -> RETURNS dx/dt FOR ODOMETER ACCUMULATION
    const moveX = Math.sin(heading) * speed * dt;
    const moveZ = Math.cos(heading) * speed * dt;
    neonGridTexture.offset.x -= moveX * TEX_SCALE;
    neonGridTexture.offset.y += moveZ * TEX_SCALE;
    return { moveX, moveZ };
}

// ─── HELPERS ──────────────────────────────────────────────────────────
function drawLine(ctx, x1, y1, x2, y2, color, width) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth   = width;
    ctx.strokeStyle = color;
    ctx.stroke();
}

function drawDot(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
}
