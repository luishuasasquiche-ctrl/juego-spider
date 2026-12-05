import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';

// Procedural wood grain texture so we never rely on external image links
function createWoodTexture(baseColor = '#4a2b18', grainColor = '#2b160a') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  // Planks
  for (let i = 0; i < 6; i++) {
    const y = (i / 6) * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,210,160,0.04)';
    ctx.fillRect(0, y, 512, 512 / 6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, y, 512, 3);
  }

  // Wood grain streaks
  ctx.strokeStyle = grainColor;
  for (let i = 0; i < 160; i++) {
    ctx.globalAlpha = 0.08 + Math.random() * 0.16;
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    const y = Math.random() * 512;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 14, 340, y + (Math.random() - 0.5) * 14, 512, y);
    ctx.stroke();
  }

  // Vignette wear
  ctx.globalAlpha = 1;
  const grad = ctx.createRadialGradient(256, 256, 70, 256, 256, 360);
  grad.addColorStop(0, 'rgba(255,190,120,0.06)');
  grad.addColorStop(1, 'rgba(0,0,0,0.48)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Build a creepy-cute 3D Spider mesh with 8 articulated legs & glowing eyes
function createSpiderMesh(accentColor = '#ff2222') {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x16161a,
    roughness: 0.55,
    metalness: 0.15
  });
  const glowEyeMat = new THREE.MeshBasicMaterial({ color: accentColor });

  // Abdomen
  const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), bodyMat);
  abdomen.scale.set(1, 0.85, 1.25);
  abdomen.position.set(0, 0.16, -0.14);
  group.add(abdomen);

  // Red hourglass marking on back
  const markMat = new THREE.MeshBasicMaterial({ color: accentColor });
  const mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), markMat);
  mark.scale.set(0.8, 0.3, 1.4);
  mark.position.set(0, 0.35, -0.14);
  group.add(mark);

  // Cephalothorax (head)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), bodyMat);
  head.position.set(0, 0.14, 0.12);
  group.add(head);

  // 4 glowing spider eyes
  const eyePositions = [
    [-0.06, 0.19, 0.25, 0.032],
    [0.06, 0.19, 0.25, 0.032],
    [-0.11, 0.17, 0.22, 0.02],
    [0.11, 0.17, 0.22, 0.02]
  ];
  eyePositions.forEach(([x, y, z, r]) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), glowEyeMat);
    eye.position.set(x, y, z);
    group.add(eye);
  });

  // 8 articulated legs
  const legs = [];
  for (let side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const legPivot = new THREE.Group();
      const zOff = 0.09 - i * 0.09;
      legPivot.position.set(side * 0.11, 0.14, zOff);

      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.28, 6), bodyMat);
      upper.position.set(side * 0.12, 0.08, 0);
      upper.rotation.z = side * -0.95;
      legPivot.add(upper);

      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, 0.34, 6), bodyMat);
      lower.position.set(side * 0.26, -0.04, 0);
      lower.rotation.z = side * 0.32;
      legPivot.add(lower);

      legPivot.rotation.y = side * (0.45 - i * 0.32);
      group.add(legPivot);
      legs.push({ pivot: legPivot, side, idx: i });
    }
  }

  group.userData.legs = legs;
  return group;
}

// Build a Red Solo Cup mesh (glossy red plastic, ribbed sides, white inner lip)
function createRedCupMesh() {
  const group = new THREE.Group();

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xd91c1c,
    roughness: 0.24,
    metalness: 0.06
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f0e8,
    roughness: 0.35
  });

  // Upside-down cup: wider base on the table (radiusBottom = 0.29), narrower top (radiusTop = 0.21)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.29, 0.62, 24, 1, false), redMat);
  body.position.y = 0.31;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // White rolled lip at the bottom (which sits on table)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.022, 10, 24), whiteMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.02;
  group.add(rim);

  // Subtle Solo cup decorative ribs
  [0.18, 0.32, 0.48].forEach((ry) => {
    const r = 0.29 - (ry / 0.62) * 0.08 + 0.004;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.007, 6, 24), redMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = ry;
    group.add(rib);
  });

  // Subtle glow ring under the cup (hidden by default; lights up on hover or own spider)
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffaa00,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.31, 0.39, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.015;
  group.add(ring);

  // Floating mini spider indicator (shown ONLY on your own hidden spiders during Hiding phase)
  const ownSpiderBadge = createSpiderMesh('#ffdd33');
  ownSpiderBadge.scale.setScalar(0.65);
  ownSpiderBadge.position.set(0, 0.68, 0);
  ownSpiderBadge.visible = false;
  group.add(ownSpiderBadge);

  group.userData = {
    body,
    redMat,
    ring,
    ringMat,
    ownSpiderBadge
  };
  return group;
}

// Build an expressive 3D Bean Character sitting at the table (like Spider Roulette video!)
function createBeanCharacter(player) {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(player.color || '#ffd93d'),
    roughness: 0.42,
    metalness: 0.05
  });

  const shirtMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(player.color || '#ffd93d').multiplyScalar(0.45),
    roughness: 0.75
  });

  // Bean capsule torso + head
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 0.78, 12, 20), bodyMat);
  torso.position.y = 0.88;
  torso.castShadow = true;
  group.add(torso);

  // Shirt lower band
  const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.535, 0.54, 0.62, 20), shirtMat);
  shirt.position.y = 0.55;
  group.add(shirt);

  // Face container (for nervous shaking & expressions)
  const faceGroup = new THREE.Group();
  faceGroup.position.set(0, 1.15, 0.45);
  group.add(faceGroup);

  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

  const leftEye = new THREE.Group();
  leftEye.position.set(-0.18, 0.06, 0.05);
  const leWhite = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 14), eyeWhiteMat);
  leWhite.scale.set(1, 1.15, 0.55);
  leftEye.add(leWhite);
  const lePupil = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), pupilMat);
  lePupil.position.set(0, 0, 0.06);
  leftEye.add(lePupil);
  faceGroup.add(leftEye);

  const rightEye = new THREE.Group();
  rightEye.position.set(0.18, 0.06, 0.05);
  const reWhite = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 14), eyeWhiteMat);
  reWhite.scale.set(1, 1.15, 0.55);
  rightEye.add(reWhite);
  const rePupil = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), pupilMat);
  rePupil.position.set(0, 0, 0.06);
  rightEye.add(rePupil);
  faceGroup.add(rightEye);

  // Nervous worried eyebrows
  const browMat = new THREE.MeshBasicMaterial({ color: 0x1b120e });
  const leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.04), browMat);
  leftBrow.position.set(-0.18, 0.22, 0.08);
  leftBrow.rotation.z = 0.25;
  faceGroup.add(leftBrow);

  const rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.04), browMat);
  rightBrow.position.set(0.18, 0.22, 0.08);
  rightBrow.rotation.z = -0.25;
  faceGroup.add(rightBrow);

  // Mouth (scales open when shocked!)
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), browMat);
  mouth.scale.set(1.2, 0.45, 0.5);
  mouth.position.set(0, -0.15, 0.07);
  faceGroup.add(mouth);

  // --- CORPSE / DEAD VISUALS (shown when player dies!) ---
  const deadFaceGroup = new THREE.Group();
  const xMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const xGlowMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

  // Bold 3D "X  X" Dead Eyes
  [-0.18, 0.18].forEach((ex) => {
    const xEye = new THREE.Group();
    xEye.position.set(ex, 0.06, 0.09);
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.03), xGlowMat);
    bar1.rotation.z = Math.PI / 4;
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.03), xGlowMat);
    bar2.rotation.z = -Math.PI / 4;
    const bar1Core = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.024, 0.04), xMat);
    bar1Core.rotation.z = Math.PI / 4;
    const bar2Core = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.024, 0.04), xMat);
    bar2Core.rotation.z = -Math.PI / 4;
    xEye.add(bar1, bar2, bar1Core, bar2Core);
    deadFaceGroup.add(xEye);
  });

  // Flopped pink cartoon dead tongue sticking out!
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 });
  const deadTongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.13, 6, 10), tongueMat);
  deadTongue.position.set(0.07, -0.22, 0.11);
  deadTongue.rotation.z = 0.48;
  deadTongue.rotation.x = 0.35;
  deadFaceGroup.add(deadTongue);
  deadFaceGroup.visible = false;
  faceGroup.add(deadFaceGroup);

  // Hands resting on table edge
  const handGeo = new THREE.SphereGeometry(0.14, 12, 10);
  const leftHand = new THREE.Mesh(handGeo, bodyMat);
  leftHand.scale.set(1.2, 0.7, 1.3);
  leftHand.position.set(-0.46, 0.24, 0.58);
  group.add(leftHand);

  const rightHand = new THREE.Mesh(handGeo, bodyMat);
  rightHand.scale.set(1.2, 0.7, 1.3);
  rightHand.position.set(0.46, 0.24, 0.58);
  group.add(rightHand);

  // Accessories!
  if (player.accessory === 'crown') {
    const crownMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.75, roughness: 0.25 });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.22, 6), crownMat);
    crown.position.y = 1.85;
    group.add(crown);
  } else if (player.accessory === 'horns') {
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xcc1818, roughness: 0.35 });
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36, 10), hornMat);
      horn.position.set(side * 0.28, 1.82, 0.05);
      horn.rotation.z = side * -0.45;
      group.add(horn);
    });
  } else if (player.accessory === 'beanie') {
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x262632, roughness: 0.85 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.51, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
    cap.position.y = 1.35;
    group.add(cap);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), new THREE.MeshStandardMaterial({ color: 0xe63946 }));
    pom.position.y = 1.9;
    group.add(pom);
  } else if (player.accessory === 'glasses') {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.5, roughness: 0.2 });
    const lLens = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.04), frameMat);
    lLens.position.set(-0.18, 0.06, 0.13);
    const rLens = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.04), frameMat);
    rLens.position.set(0.18, 0.06, 0.13);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.04), frameMat);
    bridge.position.set(0, 0.08, 0.13);
    faceGroup.add(lLens, rLens, bridge);
  } else if (player.accessory === 'mummy') {
    const wrapMat = new THREE.MeshStandardMaterial({ color: 0xe8e2d5, roughness: 0.9 });
    for (let i = 0; i < 4; i++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 6, 20), wrapMat);
      band.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.12 : -0.12);
      band.position.y = 0.72 + i * 0.24;
      group.add(band);
    }
  }

  // Protective Shield Bubble
  const shieldMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.24,
    wireframe: true
  });
  const shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 14), shieldMat);
  shieldMesh.position.y = 0.95;
  shieldMesh.visible = false;
  group.add(shieldMesh);

  // Eliminated Corpse Props: Spiderweb Strands + Crawling Spiders + Comic Puddle!
  const corpseProps = new THREE.Group();
  const webMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.92, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 4; i++) {
    const strand = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 6, 20), webMat);
    strand.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.28 : -0.25);
    strand.position.y = 0.55 + i * 0.24;
    corpseProps.add(strand);
  }

  // Tiny 3D spiders crawling on the corpse!
  const corpseSpider1 = createSpiderMesh('#ef4444');
  corpseSpider1.scale.setScalar(0.55);
  corpseSpider1.position.set(0.26, 1.38, 0.34);
  corpseSpider1.rotation.set(0.3, 0.5, 0.15);
  corpseProps.add(corpseSpider1);

  const corpseSpider2 = createSpiderMesh('#ffdd33');
  corpseSpider2.scale.setScalar(0.45);
  corpseSpider2.position.set(-0.3, 0.92, 0.42);
  corpseSpider2.rotation.set(-0.2, -0.7, -0.25);
  corpseProps.add(corpseSpider2);

  // Subtle ghost/rip halo hovering cleanly above the dead character's head
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xfca5a5, transparent: true, opacity: 0.55 });
  const deadHalo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 8, 24), haloMat);
  deadHalo.rotation.x = Math.PI / 2;
  deadHalo.position.set(0, 2.02, 0);
  corpseProps.add(deadHalo);

  corpseProps.visible = false;
  group.add(corpseProps);

  const originalColor = new THREE.Color(player.color || '#ffd93d');
  const corpseColor = originalColor.clone().lerp(new THREE.Color(0x6b7280), 0.65);

  group.userData = {
    playerId: player.id,
    bodyMat,
    originalColor,
    corpseColor,
    leftEye,
    rightEye,
    leftBrow,
    rightBrow,
    deadFaceGroup,
    lePupil,
    rePupil,
    mouth,
    faceGroup,
    shieldMesh,
    corpseProps,
    corpseSpiders: [corpseSpider1, corpseSpider2],
    basePos: new THREE.Vector3(),
    baseRotY: 0,
    shockUntil: 0
  };
  return group;
}

export class SpiderTableScene {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks; // { onCupHover, onCupClick, onCharacterPositions }

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0505);
    this.scene.fog = new THREE.FogExp2(0x0d0405, 0.068);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 60);
    this.camera.position.set(0, 5.2, 6.4);
    this.camera.lookAt(0, 0.5, -0.3);

    this.targetCamPos = new THREE.Vector3(0, 4.9, 5.9);
    this.targetCamLook = new THREE.Vector3(0, 0.35, -0.35);
    this.currentCamLook = new THREE.Vector3(0, 0.35, -0.35);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-99, -99);

    this.cupMeshes = [];
    this.cupGridMeta = { rows: 5, cols: 6 };
    this.cupAnimations = new Map(); // index -> { type, startTime, duration, ... }
    this.characterMeshes = new Map(); // playerId -> mesh
    this.activeSpiders = []; // jumping spiders
    this.particles = []; // sparkle/dust bursts

    this.localHoveredCup = -1;
    this.remoteHover = { playerId: null, cupIndex: -1, color: '#ffaa00' };
    this.roomState = null;
    this.peekedCups = new Map(); // cupIndex -> { hasSpider, expiresAt }
    this.betrayedCup = null; // { index, expiresAt }
    this.swapFirstCup = -1;
    this.cameraShake = 0;
    this.clock = new THREE.Clock();
    this.disposed = false;

    this.buildEnvironment();
    this.bindEvents();
    this.animate();
  }

  buildEnvironment() {
    // Ambient dark horror base
    this.ambientLight = new THREE.AmbientLight(0x3a1c1c, 0.85);
    this.scene.add(this.ambientLight);

    // Overhead swinging pendant lamp + spotlight
    this.lampGroup = new THREE.Group();
    this.lampGroup.position.set(0, 7.2, 0);
    this.scene.add(this.lampGroup);

    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 2.2, 8),
      new THREE.MeshBasicMaterial({ color: 0x151515 })
    );
    cord.position.y = -1.1;
    this.lampGroup.add(cord);

    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 0.38, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x1f1916, side: THREE.DoubleSide, roughness: 0.7 })
    );
    shade.position.y = -2.25;
    this.lampGroup.add(shade);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffdf99 })
    );
    bulb.position.y = -2.38;
    this.lampGroup.add(bulb);
    this.bulbMesh = bulb;

    this.spotLight = new THREE.SpotLight(0xffd299, 58, 22, Math.PI * 0.36, 0.55, 1.35);
    this.spotLight.position.set(0, -2.4, 0);
    this.spotLight.target.position.set(0, -7.2, 0);
    this.spotLight.castShadow = true;
    this.spotLight.shadow.mapSize.width = 1024;
    this.spotLight.shadow.mapSize.height = 1024;
    this.spotLight.shadow.bias = -0.0005;
    this.lampGroup.add(this.spotLight);
    this.lampGroup.add(this.spotLight.target);

    // Narrow cursor Flashlight for APAGÓN TOTAL (Blackout) card!
    this.flashlight = new THREE.SpotLight(0xfff1c9, 0, 14, Math.PI * 0.13, 0.7, 1.4);
    this.flashlight.position.set(0, 4.5, 4.2);
    this.flashlight.target.position.set(0, 0, 0);
    this.scene.add(this.flashlight);
    this.scene.add(this.flashlight.target);

    // Spooky red cabin rim lights
    this.leftRedLight = new THREE.PointLight(0xcc1a1a, 14, 14);
    this.leftRedLight.position.set(-5.8, 2.6, -2.5);
    this.scene.add(this.leftRedLight);

    this.rightRedLight = new THREE.PointLight(0xb81d24, 14, 14);
    this.rightRedLight.position.set(5.8, 2.6, -2.5);
    this.scene.add(this.rightRedLight);

    // Subtle front fill
    this.frontFillLight = new THREE.PointLight(0xffb570, 8, 12);
    this.frontFillLight.position.set(0, 2.8, 4.5);
    this.scene.add(this.frontFillLight);

    // Wooden Table
    const woodTex = createWoodTexture('#59331c', '#2b1408');
    const tableMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.72,
      metalness: 0.05
    });

    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.34, 4.8), tableMat);
    tableTop.position.set(0, -0.17, 0);
    tableTop.receiveShadow = true;
    this.scene.add(tableTop);

    // Table edge trim
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x2a1409, roughness: 0.8 });
    const apron = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.45, 4.4), trimMat);
    apron.position.set(0, -0.55, 0);
    this.scene.add(apron);

    // Cabin back & side walls
    const wallTex = createWoodTexture('#2b1111', '#140505');
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), wallMat);
    backWall.position.set(0, 3.2, -6.5);
    this.scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-8.5, 3.2, -1);
    this.scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(8.5, 3.2, -1);
    this.scene.add(rightWall);

    // Floating dust motes under spotlight
    const dustCount = 90;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 8;
      dustPositions[i * 3 + 1] = Math.random() * 5.2;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xffd7a6,
      size: 0.045,
      transparent: true,
      opacity: 0.45
    });
    this.dustPoints = new THREE.Points(dustGeo, dustMat);
    this.scene.add(this.dustPoints);
  }

  getCupPosition(index, rows, cols) {
    const r = Math.floor(index / cols);
    const c = index % cols;
    const spacingX = cols === 6 ? 0.86 : 0.98;
    const spacingZ = rows === 5 ? 0.78 : 0.88;
    const x = (c - (cols - 1) / 2) * spacingX;
    const z = (r - (rows - 1) / 2) * spacingZ;
    return new THREE.Vector3(x, 0, z);
  }

  rebuildCups(rows, cols, animateDrop = false) {
    // Clear existing cups
    for (const c of this.cupMeshes) {
      this.scene.remove(c);
    }
    this.cupMeshes = [];
    this.cupAnimations.clear();
    this.cupGridMeta = { rows, cols };

    const total = rows * cols;
    const now = performance.now();

    for (let i = 0; i < total; i++) {
      const cup = createRedCupMesh();
      const pos = this.getCupPosition(i, rows, cols);
      cup.position.copy(pos);
      cup.userData.cupIndex = i;
      cup.userData.basePos = pos.clone();

      if (animateDrop) {
        cup.position.y = 5.5 + Math.random() * 1.5;
        cup.visible = false;
        const delay = i * 55;
        this.cupAnimations.set(i, {
          type: 'drop',
          startTime: now + delay,
          duration: 360,
          soundPlayed: false
        });
      }

      this.scene.add(cup);
      this.cupMeshes.push(cup);
    }
  }

  syncCharacters(players, yourId) {
    const opponents = players.filter((p) => p.id !== yourId);

    // Remove characters no longer in room
    const validIds = new Set(opponents.map((p) => p.id));
    for (const [id, mesh] of this.characterMeshes.entries()) {
      if (!validIds.has(id)) {
        this.scene.remove(mesh);
        this.characterMeshes.delete(id);
      }
    }

    // Seat arrangements in a cozy semicircle behind the table so all friends' faces are visible!
    const seatLayouts = {
      1: [{ pos: [0, -0.22, -3.15], rotY: 0 }],
      2: [
        { pos: [-1.75, -0.22, -2.95], rotY: 0.42 },
        { pos: [1.75, -0.22, -2.95], rotY: -0.42 }
      ],
      3: [
        { pos: [-2.45, -0.22, -2.45], rotY: 0.65 },
        { pos: [0, -0.22, -3.2], rotY: 0 },
        { pos: [2.45, -0.22, -2.45], rotY: -0.65 }
      ],
      4: [
        { pos: [-2.9, -0.22, -1.95], rotY: 0.85 },
        { pos: [-1.15, -0.22, -3.15], rotY: 0.25 },
        { pos: [1.15, -0.22, -3.15], rotY: -0.25 },
        { pos: [2.9, -0.22, -1.95], rotY: -0.85 }
      ],
      5: [
        { pos: [-3.15, -0.22, -1.45], rotY: 0.98 },
        { pos: [-1.85, -0.22, -2.95], rotY: 0.48 },
        { pos: [0, -0.22, -3.3], rotY: 0 },
        { pos: [1.85, -0.22, -2.95], rotY: -0.48 },
        { pos: [3.15, -0.22, -1.45], rotY: -0.98 }
      ]
    };

    const seats = seatLayouts[Math.min(5, Math.max(1, opponents.length))] || seatLayouts[3];

    opponents.forEach((p, idx) => {
      let mesh = this.characterMeshes.get(p.id);
      if (!mesh) {
        mesh = createBeanCharacter(p);
        this.scene.add(mesh);
        this.characterMeshes.set(p.id, mesh);
      }

      const seat = seats[idx % seats.length];
      const ud = mesh.userData;
      ud.basePos.set(seat.pos[0], seat.pos[1], seat.pos[2]);
      ud.baseRotY = seat.rotY;
      ud.shieldMesh.visible = Boolean(p.shield && p.alive);

      if (!p.alive) {
        // Slumped Dead Corpse Pose BACKWARD & SIDEWAYS behind the table so it NEVER blocks any cups!
        ud.bodyMat.color.copy(ud.corpseColor);
        ud.leftEye.visible = false;
        ud.rightEye.visible = false;
        ud.leftBrow.visible = false;
        ud.rightBrow.visible = false;
        ud.deadFaceGroup.visible = true;
        ud.corpseProps.visible = true;
        ud.mouth.scale.set(1.4, 1.2, 0.6);

        mesh.position.set(seat.pos[0], seat.pos[1] - 0.24, seat.pos[2] - 0.48);
        mesh.rotation.set(-0.48, seat.rotY, idx % 2 === 0 ? 0.56 : -0.56);
      } else {
        ud.bodyMat.color.copy(ud.originalColor);
        ud.leftEye.visible = true;
        ud.rightEye.visible = true;
        ud.leftBrow.visible = true;
        ud.rightBrow.visible = true;
        ud.deadFaceGroup.visible = false;
        ud.corpseProps.visible = false;

        mesh.position.set(seat.pos[0], seat.pos[1], seat.pos[2]);
        mesh.rotation.set(0, seat.rotY, 0);
      }
    });
  }

  updateRoomState(state) {
    const prevPhase = this.roomState?.phase;
    const prevTotal = this.cupMeshes.length;
    this.roomState = state;

    const { rows, cols, total } = state.grid;
    if (prevTotal !== total || (state.phase === 'intro' && prevPhase !== 'intro')) {
      this.rebuildCups(rows, cols, state.phase === 'intro');
    }

    this.syncCharacters(state.players, state.yourId);

    // Update camera target based on phase!
    const isPortrait = window.innerHeight > window.innerWidth;
    if (state.phase === 'hiding') {
      // Overhead top-down view matching "HIDE YOUR SPIDERS" in the video!
      this.targetCamPos.set(0, isPortrait ? 8.6 : 6.9, 1.35);
      this.targetCamLook.set(0, 0, 0.05);
    } else if (state.phase === 'intro') {
      this.targetCamPos.set(0, isPortrait ? 5.6 : 4.3, isPortrait ? 7.4 : 5.9);
      this.targetCamLook.set(0, 0.75, -1.2);
    } else {
      // Seated at table perspective — see both friends' faces AND all 30 red cups!
      this.targetCamPos.set(0, isPortrait ? 6.2 : 4.9, isPortrait ? 7.6 : 5.75);
      this.targetCamLook.set(0, 0.32, -0.55);
    }

    // Update cups visibility & own-spider indicators
    state.cups.forEach((cupData, idx) => {
      const mesh = this.cupMeshes[idx];
      if (!mesh) return;
      const anim = this.cupAnimations.get(idx);

      if (cupData.opened && (!anim || (anim.type !== 'safe_vanish' && anim.type !== 'spider_pop'))) {
        mesh.visible = false;
      } else if (!cupData.opened && !anim) {
        mesh.visible = true;
      }

      mesh.userData.ownSpiderBadge.visible = Boolean(cupData.isOwnSpider && !cupData.opened);
    });
  }

  triggerCupDropIntro(rows, cols) {
    this.rebuildCups(rows, cols, true);
  }

  setRemoteHover(playerId, cupIndex, color = '#ffaa00') {
    this.remoteHover = { playerId, cupIndex, color };
  }

  setSwapFirstCup(cupIndex) {
    this.swapFirstCup = cupIndex;
  }

  markPeekedCup(cupIndex, hasSpider) {
    this.peekedCups.set(cupIndex, { hasSpider, expiresAt: performance.now() + 9000 });
  }

  triggerBetrayalReveal(cupIndex) {
    this.betrayedCup = { index: cupIndex, expiresAt: performance.now() + 3400 };
  }

  triggerTornadoSwaps(pairs = []) {
    pairs.forEach(([a, b]) => this.triggerSwapAnimation(a, b));
  }

  triggerCupLift(cupIndex) {
    const mesh = this.cupMeshes[cupIndex];
    if (!mesh) return;
    soundEngine.playLiftSuspense();
    this.cupAnimations.set(cupIndex, {
      type: 'lifting',
      startTime: performance.now(),
      duration: 820
    });
  }

  triggerMultiCupLift(cupIndices = []) {
    if (!cupIndices || cupIndices.length === 0) return;
    soundEngine.playLiftSuspense();
    const now = performance.now();
    cupIndices.forEach((idx) => {
      if (this.cupMeshes[idx]) {
        this.cupAnimations.set(idx, {
          type: 'lifting',
          startTime: now,
          duration: 850
        });
      }
    });
  }

  getPatternHighlightSet(anchorIndex) {
    const set = new Set();
    if (anchorIndex < 0) return set;
    const stage = this.roomState?.turnStage;
    const pattern = stage === 'pick_pattern' ? this.roomState.pickPattern : stage === 'card_minesweeper' ? 'full_row' : null;
    if (!pattern) return set;

    const { rows, cols } = this.cupGridMeta;
    const r = Math.floor(anchorIndex / cols);
    const c = anchorIndex % cols;

    if (pattern === 'full_row') {
      for (let col = 0; col < cols; col++) {
        set.add(r * cols + col);
      }
    } else if (pattern === 'square_4') {
      const startRow = Math.min(r, Math.max(0, rows - 2));
      const startCol = Math.min(c, Math.max(0, cols - 2));
      set.add(startRow * cols + startCol);
      set.add(startRow * cols + (startCol + 1));
      set.add((startRow + 1) * cols + startCol);
      set.add((startRow + 1) * cols + (startCol + 1));
    }
    return set;
  }

  triggerFakeSafe(cupIndex) {
    const mesh = this.cupMeshes[cupIndex];
    if (!mesh) return;
    // Vanishes just like an empty cup so the player relaxes... before the spider ambushes!
    this.cupAnimations.set(cupIndex, {
      type: 'safe_vanish',
      startTime: performance.now(),
      duration: 460
    });
  }

  triggerCupReveal(payload) {
    const { cupIndex, hasSpider, ownerColor, blockedByShield, delayedAmbush } = payload;
    const mesh = cupIndex >= 0 ? this.cupMeshes[cupIndex] : null;
    if (!mesh && cupIndex >= 0) return;

    const now = performance.now();
    if (hasSpider) {
      this.cameraShake = blockedByShield ? 0.16 : delayedAmbush ? 0.72 : 0.48;
      if (mesh && !delayedAmbush) {
        this.cupAnimations.set(cupIndex, {
          type: 'spider_pop',
          startTime: now,
          duration: 600
        });
      }

      // Spawn leaping 3D spider (from cup OR dropping from the ceiling on Direct Bite!)
      const spider = createSpiderMesh(ownerColor || '#ff2222');
      if (mesh) {
        spider.position.copy(mesh.userData.basePos);
        spider.position.y = 0.08;
      } else {
        spider.position.set(0, 3.2, -0.6);
      }
      spider.scale.setScalar(delayedAmbush ? 1.85 : 1.45);
      this.scene.add(spider);

      const targetPos = this.camera.position.clone().lerp(spider.position, delayedAmbush ? 0.16 : 0.24);
      this.activeSpiders.push({
        mesh: spider,
        startPos: spider.position.clone(),
        targetPos,
        startTime: now,
        duration: blockedByShield ? 900 : 1950
      });

      for (const charMesh of this.characterMeshes.values()) {
        charMesh.userData.shockUntil = now + 2400;
      }
    } else if (mesh) {
      this.cupAnimations.set(cupIndex, {
        type: 'safe_vanish',
        startTime: now,
        duration: 480
      });
      this.spawnParticles(mesh.userData.basePos, 0xffe082, 12);
    }
  }

  triggerRadarDestroy(cupIndex) {
    const mesh = this.cupMeshes[cupIndex];
    if (!mesh) return;
    this.cupAnimations.set(cupIndex, {
      type: 'safe_vanish',
      startTime: performance.now(),
      duration: 550
    });
    this.spawnParticles(mesh.userData.basePos, 0x4ade80, 18);
  }

  triggerSwapAnimation(cupA, cupB) {
    const meshA = this.cupMeshes[cupA];
    const meshB = this.cupMeshes[cupB];
    if (!meshA || !meshB) return;

    const now = performance.now();
    const posA = meshA.userData.basePos.clone();
    const posB = meshB.userData.basePos.clone();

    // Animate visual swap (then snap back cleanly since server swapped logical contents)
    this.cupAnimations.set(cupA, {
      type: 'swap',
      from: posA,
      to: posB,
      arcSign: 1,
      startTime: now,
      duration: 680
    });
    this.cupAnimations.set(cupB, {
      type: 'swap',
      from: posB,
      to: posA,
      arcSign: -1,
      startTime: now,
      duration: 680
    });
    soundEngine.playPowerup();
  }

  spawnParticles(origin, colorHex, count = 10) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), mat);
      p.position.copy(origin).add(new THREE.Vector3(0, 0.25, 0));
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 2.5,
        1.5 + Math.random() * 2.2,
        (Math.random() - 0.5) * 2.5
      );
      this.scene.add(p);
      this.particles.push({ mesh: p, vel, born: performance.now(), life: 650 });
    }
  }

  getCupIndexFromPointer(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const visibleBodies = [];
    for (const cup of this.cupMeshes) {
      if (cup.visible && cup.userData.body) {
        cup.userData.body.userData.cupIndex = cup.userData.cupIndex;
        visibleBodies.push(cup.userData.body);
      }
    }

    const hits = this.raycaster.intersectObjects(visibleBodies, false);
    if (hits.length > 0) {
      return hits[0].object.userData.cupIndex;
    }
    return -1;
  }

  bindEvents() {
    this._onResize = () => {
      if (!this.container || this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    this._onPointerMove = (e) => {
      const idx = this.getCupIndexFromPointer(e.clientX, e.clientY);
      if (idx !== this.localHoveredCup) {
        this.localHoveredCup = idx;
        this.renderer.domElement.style.cursor = idx !== -1 ? 'pointer' : 'default';
        if (idx !== -1) soundEngine.playHover();
        if (this.callbacks.onCupHover) this.callbacks.onCupHover(idx);
      }
    };

    this._onClick = (e) => {
      const idx = this.getCupIndexFromPointer(e.clientX, e.clientY);
      if (idx !== -1 && this.callbacks.onCupClick) {
        this.callbacks.onCupClick(idx);
      }
    };

    window.addEventListener('resize', this._onResize);
    this.renderer.domElement.addEventListener('pointermove', this._onPointerMove);
    this.renderer.domElement.addEventListener('click', this._onClick);
  }

  animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();
    const now = performance.now();

    // Swinging overhead pendant lamp & APAGÓN TOTAL (Blackout) lighting!
    const isBlackout = Boolean(this.roomState?.blackoutActive);
    if (this.lampGroup) {
      this.lampGroup.rotation.z = Math.sin(elapsed * 0.9) * 0.045;
      this.lampGroup.rotation.x = Math.cos(elapsed * 0.65) * 0.025;
      if (isBlackout) {
        this.spotLight.intensity = 0;
        this.ambientLight.intensity = 0.04;
        this.leftRedLight.intensity = 0.6;
        this.rightRedLight.intensity = 0.6;
        this.frontFillLight.intensity = 0;
        if (this.bulbMesh) this.bulbMesh.material.color.setHex(0x18181b);
      } else {
        this.spotLight.intensity = 56 + Math.sin(elapsed * 13) * 1.4 + (Math.random() < 0.015 ? -8 : 0);
        this.ambientLight.intensity = 0.85;
        this.leftRedLight.intensity = 14;
        this.rightRedLight.intensity = 14;
        this.frontFillLight.intensity = 8;
        if (this.bulbMesh) this.bulbMesh.material.color.setHex(0xffdf99);
      }
    }

    // Floating dust drift
    if (this.dustPoints) {
      this.dustPoints.rotation.y = elapsed * 0.04;
    }

    // Smooth camera lerp + jumpscare shake
    this.camera.position.lerp(this.targetCamPos, 1 - Math.exp(-4.2 * dt));
    this.currentCamLook.lerp(this.targetCamLook, 1 - Math.exp(-5.0 * dt));

    if (this.cameraShake > 0.004) {
      const sx = (Math.random() - 0.5) * this.cameraShake;
      const sy = (Math.random() - 0.5) * this.cameraShake;
      this.camera.position.x += sx;
      this.camera.position.y += sy;
      this.cameraShake *= Math.pow(0.08, dt);
    } else {
      this.cameraShake = 0;
    }
    this.camera.lookAt(this.currentCamLook);

    // Focus target for character eye tracking AND Blackout Flashlight!
    const focusCupIdx =
      this.remoteHover.cupIndex !== -1 ? this.remoteHover.cupIndex : this.localHoveredCup;
    const focusPos =
      focusCupIdx >= 0 && this.cupMeshes[focusCupIdx]
        ? this.cupMeshes[focusCupIdx].position
        : new THREE.Vector3(0, 0.2, 0);

    if (this.flashlight) {
      if (isBlackout) {
        this.flashlight.intensity = 34;
        this.flashlight.target.position.lerp(focusPos, 1 - Math.exp(-14 * dt));
      } else {
        this.flashlight.intensity = 0;
      }
    }

    const betrayedActive = this.betrayedCup && this.betrayedCup.expiresAt > now;
    if (this.betrayedCup && !betrayedActive) this.betrayedCup = null;

    // Compute multi-cup pattern preview set if active (FILA DE 4 or CUADRADO 2x2!)
    const activePatternAnchor =
      this.remoteHover.cupIndex !== -1 ? this.remoteHover.cupIndex : this.localHoveredCup;
    const patternSet = this.getPatternHighlightSet(activePatternAnchor);

    // Animate Cups
    this.cupMeshes.forEach((cup, idx) => {
      const anim = this.cupAnimations.get(idx);
      const base = cup.userData.basePos;
      const inPattern = patternSet.has(idx);
      const isHovered = inPattern || idx === this.localHoveredCup || idx === this.remoteHover.cupIndex;
      const isOwn = cup.userData.ownSpiderBadge.visible;
      const isSwapSelected = idx === this.swapFirstCup;
      const peek = this.peekedCups.get(idx);
      const peekActive = peek && peek.expiresAt > now;
      if (peek && !peekActive) this.peekedCups.delete(idx);

      if (anim) {
        const t = (now - anim.startTime) / anim.duration;
        if (anim.type === 'drop') {
          if (t < 0) {
            cup.visible = false;
          } else if (t < 1) {
            cup.visible = true;
            // Bounce drop
            const ease = t < 0.78 ? (t / 0.78) * (t / 0.78) : 1 - Math.sin(((t - 0.78) / 0.22) * Math.PI) * 0.08;
            cup.position.set(base.x, (1 - ease) * 4.8, base.z);
            if (t >= 0.75 && !anim.soundPlayed) {
              anim.soundPlayed = true;
              soundEngine.playCupDrop(idx % 6);
            }
          } else {
            cup.visible = true;
            cup.position.copy(base);
            this.cupAnimations.delete(idx);
          }
        } else if (anim.type === 'lifting') {
          const p = Math.min(1, Math.max(0, t));
          cup.position.set(
            base.x + (Math.random() - 0.5) * 0.025 * p,
            base.y + p * 0.55,
            base.z
          );
          cup.rotation.x = -p * 0.45;
          cup.rotation.z = Math.sin(now * 0.05) * 0.06 * p;
        } else if (anim.type === 'safe_vanish') {
          if (t >= 1) {
            cup.visible = false;
            cup.rotation.set(0, 0, 0);
            cup.scale.setScalar(1);
            this.cupAnimations.delete(idx);
          } else {
            cup.position.y = base.y + 0.55 + t * 1.4;
            cup.rotation.x = -0.45 - t * 2.2;
            cup.scale.setScalar(Math.max(0.01, 1 - t));
          }
        } else if (anim.type === 'spider_pop') {
          if (t >= 1) {
            cup.visible = false;
            cup.rotation.set(0, 0, 0);
            this.cupAnimations.delete(idx);
          } else {
            // Cup flies violently away!
            cup.position.set(base.x + t * 1.6, base.y + 0.6 + t * 3.5, base.z - t * 2.2);
            cup.rotation.set(t * 7, t * 5, t * 4);
          }
        } else if (anim.type === 'swap') {
          if (t >= 1) {
            cup.position.copy(base);
            this.cupAnimations.delete(idx);
          } else {
            const smooth = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            cup.position.lerpVectors(anim.from, anim.to, smooth);
            cup.position.y = Math.sin(smooth * Math.PI) * 0.95;
            cup.position.z += Math.sin(smooth * Math.PI) * 0.25 * anim.arcSign;
          }
        }
      } else if (cup.visible) {
        // Gentle hover lift & glow
        const targetY = isHovered || isSwapSelected ? 0.19 : 0;
        cup.position.y += (targetY - cup.position.y) * Math.min(1, dt * 14);
        cup.rotation.x += ((isHovered ? -0.14 : 0) - cup.rotation.x) * Math.min(1, dt * 12);
        cup.rotation.z *= 0.85;

        // Color feedback (blocked for rival chooser, betrayed beacon, swap/move selected, peeked, hover, own spider)
        const cupMeta = this.roomState?.cups?.[idx];
        const isBlocked = Boolean(cupMeta?.blockedForChooser);
        const isBetrayed = betrayedActive && this.betrayedCup.index === idx;
        const isMinesweeperHover = inPattern && this.roomState?.turnStage === 'card_minesweeper';

        if (isBlocked) {
          cup.userData.redMat.color.setHex(0x3f3f46);
          cup.userData.ringMat.color.setHex(0x71717a);
          cup.userData.ringMat.opacity = 0.45;
        } else if (isBetrayed) {
          const pulse = 0.65 + Math.sin(elapsed * 16) * 0.35;
          cup.userData.redMat.color.setHex(0xfacc15);
          cup.userData.ringMat.color.setHex(0xef4444);
          cup.userData.ringMat.opacity = pulse;
        } else if (isSwapSelected) {
          cup.userData.redMat.color.setHex(0x38bdf8);
          cup.userData.ringMat.color.setHex(0x38bdf8);
          cup.userData.ringMat.opacity = 0.85;
        } else if (peekActive) {
          const pCol = peek.hasSpider ? 0xff2255 : 0x22c55e;
          cup.userData.redMat.color.setHex(peek.hasSpider ? 0xaa1133 : 0x15803d);
          cup.userData.ringMat.color.setHex(pCol);
          cup.userData.ringMat.opacity = 0.9;
        } else if (isMinesweeperHover) {
          cup.userData.redMat.color.setHex(0x22c55e);
          cup.userData.ringMat.color.setHex(0x4ade80);
          cup.userData.ringMat.opacity = 0.85;
        } else if (isHovered) {
          cup.userData.redMat.color.setHex(0xff7b1c);
          cup.userData.ringMat.color.set(
            idx === this.remoteHover.cupIndex ? this.remoteHover.color : '#ffd93d'
          );
          cup.userData.ringMat.opacity = 0.85;
        } else if (isOwn) {
          cup.userData.redMat.color.setHex(0xf59e0b);
          cup.userData.ringMat.color.setHex(0xffd93d);
          cup.userData.ringMat.opacity = 0.55 + Math.sin(elapsed * 5) * 0.2;
        } else {
          cup.userData.redMat.color.setHex(0xd91c1c);
          cup.userData.ringMat.opacity = 0;
        }

        // Spin mini spider indicator above own spider cup
        if (isOwn) {
          cup.userData.ownSpiderBadge.rotation.y = elapsed * 2.2;
          cup.userData.ownSpiderBadge.position.y = 0.72 + Math.sin(elapsed * 4) * 0.05;
        }
      }
    });

    // Animate Bean Characters (breathing, eye tracking, shock, AND crawling spiders on dead corpses!)
    const screenPositions = {};
    for (const [id, charMesh] of this.characterMeshes.entries()) {
      const ud = charMesh.userData;
      const isDead = ud.corpseProps.visible;

      if (isDead) {
        // Wiggle tiny spiders crawling over the dead corpse!
        ud.corpseSpiders.forEach((sp, sIdx) => {
          sp.rotation.y = Math.sin(elapsed * 2.4 + sIdx * 3) * 0.45;
          sp.userData.legs?.forEach((leg) => {
            leg.pivot.rotation.z = Math.sin(now * 0.025 + leg.idx * 1.3 + sIdx) * 0.3 * leg.side;
          });
        });
      } else {
        const isTurn = this.roomState?.currentTurnPlayerId === id;
        const speed = isTurn ? 5.5 : 2.1;
        charMesh.position.y = ud.basePos.y + Math.sin(elapsed * speed + id.length) * (isTurn ? 0.05 : 0.025);

        // Eye tracking toward focused cup
        const localTarget = charMesh.worldToLocal(focusPos.clone());
        const lookX = THREE.MathUtils.clamp(localTarget.x * 0.025, -0.04, 0.04);
        const lookY = THREE.MathUtils.clamp((localTarget.y - 1.1) * 0.015, -0.035, 0.025);
        ud.lePupil.position.x = lookX;
        ud.lePupil.position.y = lookY;
        ud.rePupil.position.x = lookX;
        ud.rePupil.position.y = lookY;

        // Shocked face animation on jumpscare!
        if (ud.shockUntil > now) {
          ud.mouth.scale.set(1.5, 1.85, 0.8);
          ud.faceGroup.position.x = (Math.random() - 0.5) * 0.05;
        } else {
          ud.mouth.scale.set(1.2, isTurn ? 0.75 : 0.45, 0.5);
          ud.faceGroup.position.x = 0;
        }

        if (ud.shieldMesh.visible) {
          ud.shieldMesh.rotation.y = elapsed * 0.9;
        }
      }

      // Project character head to 2D screen coords for speech/emote bubbles!
      const headWorld = charMesh.position.clone().add(new THREE.Vector3(0, 2.15, 0));
      headWorld.project(this.camera);
      if (headWorld.z < 1) {
        screenPositions[id] = {
          x: (headWorld.x * 0.5 + 0.5) * this.renderer.domElement.clientWidth,
          y: (-headWorld.y * 0.5 + 0.5) * this.renderer.domElement.clientHeight
        };
      }
    }

    if (this.callbacks.onCharacterPositions) {
      this.callbacks.onCharacterPositions(screenPositions);
    }

    // Animate Leaping Spiders!
    for (let i = this.activeSpiders.length - 1; i >= 0; i--) {
      const sp = this.activeSpiders[i];
      const t = (now - sp.startTime) / sp.duration;
      if (t >= 1) {
        this.scene.remove(sp.mesh);
        this.activeSpiders.splice(i, 1);
        continue;
      }

      // Fast lunge at start, then hold menacingly near camera while twitching legs!
      const lungeT = Math.min(1, t * 4.5);
      const easeOut = 1 - Math.pow(1 - lungeT, 3);
      sp.mesh.position.lerpVectors(sp.startPos, sp.targetPos, easeOut);
      sp.mesh.position.y += Math.sin(easeOut * Math.PI) * 1.1;
      sp.mesh.lookAt(this.camera.position);

      // Frantic leg wiggling!
      sp.mesh.userData.legs.forEach((leg) => {
        leg.pivot.rotation.z = Math.sin(now * 0.055 + leg.idx * 1.4) * 0.45 * leg.side;
      });
    }

    // Animate Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      const t = (now - p.born) / p.life;
      if (t >= 1) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 6.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.scale.setScalar(1 - t);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    this.renderer.domElement.removeEventListener('pointermove', this._onPointerMove);
    this.renderer.domElement.removeEventListener('click', this._onClick);
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
