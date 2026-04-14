import * as THREE from 'three';

let colorLight, rimLight, fillLight;

export function init(scene) {
    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(5, 12, 8);
    scene.add(mainLight);

    fillLight = new THREE.PointLight(0x667eea, 0.6);
    fillLight.position.set(0, -2, 3);
    scene.add(fillLight);

    rimLight = new THREE.PointLight(0xff9a9e, 0.8);
    rimLight.position.set(-3, 4, -6);
    scene.add(rimLight);

    scene.add(new THREE.AmbientLight(0x5c1f7a, 0.5));

    colorLight = new THREE.PointLight(0xff66aa, 0.5);
    colorLight.position.set(2, 5, 4);
    scene.add(colorLight);
}

export function update(time) {
    colorLight.intensity = 0.5 + Math.sin(time) * 0.15;
    rimLight.intensity   = 0.7 + Math.sin(time * 1.3) * 0.1;
    fillLight.intensity  = 0.6 + Math.cos(time * 0.9) * 0.1;
}
