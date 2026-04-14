// ─── main.js ─────────────────────────────────────────────────────────
import { init as initScene, scene, camera, renderer } from './scene.js';
import { init as initGround,    update as updateGround    } from './ground.js';
import { init as initLighting,  update as updateLighting  } from './lighting.js';
import { init as initParticles, update as updateParticles } from './particles.js';
import { init as initSun,       update as updateSun       } from './sun.js';
import { init as initCar,  update as updateCar,
         addOdometer, SPEED                               } from './car.js';
import { init as initSprite, draw as drawSprite           } from './sprite.js';

// ─── BOOTSTRAP ────────────────────────────────────────────────────────
initScene();                    // RENDERER + CAMERA FIRST
initGround(scene, renderer);
initLighting(scene);
initParticles(scene);
initSun(scene);
initCar();
initSprite(startLoop);          // LOOP STARTS ONCE SPRITE IS READY

// ─── LOOP ─────────────────────────────────────────────────────────────
let lastTime = performance.now();

function startLoop() {
    function animate() {
        requestAnimationFrame(animate);

        const now  = performance.now();
        const dt   = (now - lastTime) / 16.67; // NORMALISED TO 60 FPS = 1.0
        lastTime   = now;
        const time = now * 0.003;              // SLOW TIME VALUE FOR PULSING

        // ── UPDATE ──────────────────────────────────────────────────
        const carState = updateCar(dt);

        // MOVE GROUND; GET BACK THE WORLD-SPACE DELTA FOR THE ODOMETER
        const { moveX, moveZ } = updateGround(carState.heading, SPEED, dt);
        addOdometer(Math.sqrt(moveX * moveX + moveZ * moveZ));

        camera.rotation.y = carState.heading;

        updateLighting(time);
        updateParticles(time, dt);
        updateSun(time);

        // ── RENDER ──────────────────────────────────────────────────
        renderer.render(scene, camera);         // 3D WORLD
        drawSprite({ ...carState });            // 2D OVERLAY (wheels + body)
    }

    animate();
}
