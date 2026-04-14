import * as THREE from 'three';

let neonSun, sunGlow;

export function init(scene) {
    neonSun = new THREE.Mesh(
        new THREE.SphereGeometry(1.2, 32, 32),
        new THREE.MeshStandardMaterial({
            color: 0xff44aa,
            emissive: 0xff2288,
            emissiveIntensity: 0.9,
            roughness: 0.2,
            metalness: 0.1,
        })
    );
    neonSun.position.set(-15, 12, -30);
    scene.add(neonSun);

    sunGlow = new THREE.PointLight(0xff44aa, 1.2, 40);
    sunGlow.position.copy(neonSun.position);
    scene.add(sunGlow);
}

export function update(time) {
    neonSun.position.y = 12 + Math.sin(time * 0.5) * 0.5;
    sunGlow.position.y = neonSun.position.y;
    sunGlow.intensity  = 1.0 + Math.sin(time) * 0.3;
}
