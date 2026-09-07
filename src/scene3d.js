import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const SPACING = 1.6;
const BASE_HEIGHT = 0.4;
const MAX_HEIGHT = 8;

const COLOR_IDLE_SORTED = new THREE.Color(0x35ff8f);
const COLOR_COMPARE = new THREE.Color(0xffd23f);
const COLOR_SWAP = new THREE.Color(0xff3f6f);

export class SortScene {
  constructor(container) {
    this.container = container;
    this.items = [];
    this.compareIdx = null;
    this.swapIdx = null;
    this.settledFrom = Infinity;
    this._offset = 0;
    this._running = true;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x05050a, 0.045);

    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    this.camera.position.set(0, 6, 16);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.6;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 40;
    this.controls.maxPolarAngle = Math.PI / 2.05;
    this.controls.target.set(0, 1, 0);

    this._setupLights();
    this._setupFloorAndStars();

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.9, 0.5, 0.15);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this._resizeObserver = new ResizeObserver(() => this.resize());
    this._resizeObserver.observe(container);
    this.resize();

    this._animate = this._animate.bind(this);
    requestAnimationFrame(this._animate);
  }

  _setupLights() {
    this.scene.add(new THREE.AmbientLight(0x8090ff, 0.35));

    const key = new THREE.SpotLight(0x66e0ff, 4, 60, Math.PI / 5, 0.4, 1.2);
    key.position.set(10, 18, 10);
    this.scene.add(key);

    const rim = new THREE.PointLight(0xff2fd0, 3, 40, 2);
    rim.position.set(-12, 6, -8);
    this.scene.add(rim);

    const fill = new THREE.PointLight(0x2f6bff, 2, 40, 2);
    fill.position.set(12, 4, -10);
    this.scene.add(fill);
  }

  _setupFloorAndStars() {
    const grid = new THREE.GridHelper(80, 80, 0x2b6bff, 0x101425);
    grid.position.y = -0.01;
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    this.scene.add(grid);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshStandardMaterial({ color: 0x05060c, roughness: 0.9, metalness: 0.1 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    this.scene.add(floor);

    const starCount = 800;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 200;
      positions[i * 3 + 1] = Math.random() * 60 + 5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.6 });
    this.stars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.stars);
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  setValues(values) {
    this._clearItems();
    const n = values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const offset = ((n - 1) * SPACING) / 2;
    this._offset = offset;

    values.forEach((value, idx) => {
      const norm = (value - min) / range;
      const height = BASE_HEIGHT + norm * MAX_HEIGHT;
      const group = this._createBar(value, height, norm);
      const x = idx * SPACING - offset;
      group.position.set(x, height / 2, 0);
      this.scene.add(group);
      this.items.push({ value, group, slot: idx, x });
    });

    this.settledFrom = Infinity;
    this.compareIdx = null;
    this.swapIdx = null;
  }

  _createBar(value, height, norm) {
    const hue = 0.62 - norm * 0.55;
    const color = new THREE.Color().setHSL(hue, 0.85, 0.55);

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, height, 1),
      new THREE.MeshPhysicalMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.35,
        metalness: 0.3,
        roughness: 0.25,
        clearcoat: 0.6,
      })
    );

    const group = new THREE.Group();
    group.add(mesh);

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 40px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(value), 64, 32);
    const tex = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
    );
    sprite.scale.set(1.4, 0.7, 1);
    sprite.position.set(0, height / 2 + 0.6, 0);
    group.add(sprite);

    group.userData.mesh = mesh;
    group.userData.baseColor = color;
    return group;
  }

  _clearItems() {
    this.items.forEach((it) => {
      this.scene.remove(it.group);
      it.group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
    });
    this.items = [];
  }

  applyStep(step) {
    this.compareIdx = null;
    this.swapIdx = null;

    if (step.type === 'compare') {
      this.compareIdx = [step.i, step.j];
    } else if (step.type === 'swap') {
      this.swapIdx = [step.i, step.j];
      const a = this.items[step.i];
      const b = this.items[step.j];
      this.items[step.i] = b;
      this.items[step.j] = a;
      this.items[step.i].slot = step.i;
      this.items[step.j].slot = step.j;
      this.items[step.i].x = step.i * SPACING - this._offset;
      this.items[step.j].x = step.j * SPACING - this._offset;
    } else if (step.type === 'settle') {
      this.settledFrom = Math.min(this.settledFrom, step.settledIndex);
    } else if (step.type === 'done') {
      this.settledFrom = 0;
    }
    this._updateColors();
  }

  _updateColors() {
    this.items.forEach((it, idx) => {
      const mesh = it.group.userData.mesh;
      const base = it.group.userData.baseColor;
      let target = base;
      let intensity = 0.35;

      if (idx >= this.settledFrom) {
        target = COLOR_IDLE_SORTED;
        intensity = 0.55;
      }
      if (this.compareIdx && this.compareIdx.includes(idx)) {
        target = COLOR_COMPARE;
        intensity = 1.1;
      }
      if (this.swapIdx && this.swapIdx.includes(idx)) {
        target = COLOR_SWAP;
        intensity = 1.3;
      }
      mesh.material.color.copy(target);
      mesh.material.emissive.copy(target);
      mesh.material.emissiveIntensity = intensity;
    });
  }

  _animate() {
    if (!this._running) return;
    requestAnimationFrame(this._animate);
    this.items.forEach((it) => {
      it.group.position.x += (it.x - it.group.position.x) * 0.14;
    });
    if (this.stars) this.stars.rotation.y += 0.0002;
    this.controls.update();
    this.composer.render();
  }

  dispose() {
    this._running = false;
    this._resizeObserver.disconnect();
    this.controls.dispose();
    this._clearItems();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
