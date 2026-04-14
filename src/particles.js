import * as THREE from 'three';

let particles, sparkles;

export function init(scene) {
    particles = makePoints(scene, {
        count: 800, spreadXZ: 300, spreadZ: 180, spreadY: 12,
        color: 0xff77cc, size: 0.08, opacity: 0.2,
    });
    sparkles = makePoints(scene, {
        count: 400, spreadXZ: 350, spreadZ: 200, spreadY: 8,
        color: 0x44ffff, size: 0.02, opacity: 0.6,
    });
}

export function update(time, dt) {
    particles.rotation.y += 0.002 * dt;
    sparkles.rotation.x   = Math.sin(time * 0.5) * 0.1;
    sparkles.rotation.z  += 0.001 * dt;
}

function makePoints(scene, { count, spreadXZ, spreadZ, spreadY, color, size, opacity }) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        pos[i * 3]     = (Math.random() - 0.5) * spreadXZ;
        pos[i * 3 + 1] = Math.random() * spreadY;
        pos[i * 3 + 2] = (Math.random() - 0.5) * spreadZ;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
        color, size, transparent: true, opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    return points;
}
