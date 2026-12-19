import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'ScrollTrigger';
import { Lenis } from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smooth: true,
  smoothTouch: false,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

ScrollTrigger.scrollerProxy(document.body, {
  scrollTop(value) { return arguments.length ? lenis.scrollTo(value, { immediate: true }) : lenis.scroll; },
  getBoundingClientRect() { return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight }; },
  pinType: document.body.style.transform ? 'transform' : 'fixed',
});

lenis.on('scroll', ScrollTrigger.update);
ScrollTrigger.addEventListener('refresh', () => lenis.resize());

const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');
let mouseX = 0, mouseY = 0;
let cursorX = 0, cursorY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function animateCursor() {
  cursorX += (mouseX - cursorX) * 0.3;
  cursorY += (mouseY - cursorY) * 0.3;
  followerX += (mouseX - followerX) * 0.1;
  followerY += (mouseY - followerY) * 0.1;
  
  cursor.style.transform = `translate(${cursorX - 4}px, ${cursorY - 4}px)`;
  cursorFollower.style.transform = `translate(${followerX - 20}px, ${followerY - 20}px)`;
  
  requestAnimationFrame(animateCursor);
}
animateCursor();

const hoverElements = 'a, button, .spec-card, .gallery-slide, .highlight, .stat, .hero-scroll, .btn-submit, .nav-links a';
document.querySelectorAll(hoverElements).forEach(el => {
  el.addEventListener('mouseenter', () => cursorFollower.classList.add('hover'));
  el.addEventListener('mouseleave', () => cursorFollower.classList.remove('hover'));
});

const statValues = document.querySelectorAll('.stat-value[data-target]');
const animateCounters = () => {
  statValues.forEach(el => {
    const target = parseFloat(el.dataset.target);
    const isDecimal = target % 1 !== 0;
    gsap.to({ val: 0 }, {
      val: target,
      duration: 2.5,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.hero-stats', start: 'top 80%', once: true },
      onUpdate: function() { el.textContent = isDecimal ? this.targets()[0].val.toFixed(1) : Math.round(this.targets()[0].val); }
    });
  });
};
animateCounters();

gsap.timeline({ defaults: { ease: 'power3.out' } })
  .from('.hero-badge', { y: 30, opacity: 0, duration: 1 }, 0.2)
  .from('.title-line', { y: 50, opacity: 0, duration: 1, stagger: 0.2 }, 0.3)
  .from('.hero-subtitle', { y: 30, opacity: 0, duration: 1 }, 0.7)
  .from('.stat', { y: 40, opacity: 0, duration: 0.8, stagger: 0.15 }, 1)
  .from('.hero-scroll', { y: 30, opacity: 0, duration: 1 }, 1.6);

gsap.utils.toArray('[data-scroll]').forEach((el, i) => {
  gsap.to(el, {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 85%', once: true, scroller: document.body },
    delay: i * 0.05
  });
});

const heroCanvas = document.getElementById('hero-canvas');
const specsCanvas = document.getElementById('specs-canvas');
const craftCanvas = document.getElementById('craft-canvas');

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
renderer.physicallyCorrectLights = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

heroCanvas.appendChild(renderer.domElement);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1.5, 5);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xfff5e6, 2);
keyLight.position.set(5, 10, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 50;
keyLight.shadow.camera.left = -10;
keyLight.shadow.camera.right = 10;
keyLight.shadow.camera.top = 10;
keyLight.shadow.camera.bottom = -10;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xffd9a5, 0.8);
fillLight.position.set(-5, 5, -5);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xd4a843, 1.5);
rimLight.position.set(0, -5, -10);
scene.add(rimLight);

const accentLight = new THREE.PointLight(0xd4a843, 2, 10);
accentLight.position.set(3, 2, 3);
scene.add(accentLight);

function createCar() {
  const carGroup = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1a1c,
    metalness: 0.95,
    roughness: 0.15,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    reflectivity: 1,
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4a843,
    metalness: 1,
    roughness: 0.1,
    emissive: 0xd4a843,
    emissiveIntensity: 0.3,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a0a0f,
    metalness: 0,
    roughness: 0,
    transmission: 0.9,
    thickness: 2,
    ior: 1.5,
    side: THREE.DoubleSide,
  });
  const wheelMat = new THREE.MeshPhysicalMaterial({
    color: 0x0d0d0d,
    metalness: 0.8,
    roughness: 0.2,
  });
  const brakeMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4a843,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 0xd4a843,
    emissiveIntensity: 0.2,
  });
  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f0f0f,
    metalness: 0.3,
    roughness: 0.4,
  });

  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.5, 0);
  bodyShape.bezierCurveTo(-2.5, 0.8, -1.5, 1.2, 0, 1.2);
  bodyShape.bezierCurveTo(1.5, 1.2, 2.5, 0.8, 2.5, 0);
  bodyShape.lineTo(2.5, -0.4);
  bodyShape.bezierCurveTo(2.5, -0.6, 2, -0.8, 1.5, -0.8);
  bodyShape.lineTo(-1.5, -0.8);
  bodyShape.bezierCurveTo(-2, -0.8, -2.5, -0.6, -2.5, -0.4);
  bodyShape.closePath();

  const extrudeSettings = { depth: 1.8, bevelEnabled: true, bevelSegments: 4, steps: 2, bevelSize: 0.05, bevelThickness: 0.05 };
  const bodyGeom = new THREE.ExtrudeGeometry(bodyShape, extrudeSettings);
  bodyGeom.center();
  bodyGeom.translate(0, 0.3, 0);
  bodyGeom.scale(1, 1, 2.2);

  const body = new THREE.Mesh(bodyGeom, bodyMat);
  body.castShadow = true;
  body.receiveShadow = true;
  carGroup.add(body);

  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-0.8, 0);
  cabinShape.bezierCurveTo(-0.8, 0.6, -0.4, 0.8, 0, 0.8);
  cabinShape.bezierCurveTo(0.4, 0.8, 0.8, 0.6, 0.8, 0);
  cabinShape.lineTo(0.8, -0.5);
  cabinShape.lineTo(-0.8, -0.5);
  cabinShape.closePath();

  const cabinGeom = new THREE.ExtrudeGeometry(cabinShape, { depth: 1.2, bevelEnabled: true, bevelSegments: 3, steps: 2, bevelSize: 0.03, bevelThickness: 0.03 });
  cabinGeom.center();
  cabinGeom.translate(0, 1.1, -0.1);
  const cabin = new THREE.Mesh(cabinGeom, glassMat);
  cabin.castShadow = true;
  carGroup.add(cabin);

  const splitterGeom = new THREE.BoxGeometry(2.2, 0.08, 2.5);
  const splitter = new THREE.Mesh(splitterGeom, carbonMat);
  splitter.position.set(0, 0.05, 2.5);
  splitter.castShadow = true;
  carGroup.add(splitter);

  const diffuserGeom = new THREE.BoxGeometry(2, 0.15, 1.2);
  const diffuser = new THREE.Mesh(diffuserGeom, carbonMat);
  diffuser.position.set(0, 0.15, -2.8);
  carGroup.add(diffuser);

  const wingGeom = new THREE.BoxGeometry(1.8, 0.04, 0.3);
  const wing = new THREE.Mesh(wingGeom, carbonMat);
  wing.position.set(0, 1.1, -2.2);
  carGroup.add(wing);

  const wingStandGeom = new THREE.BoxGeometry(0.08, 0.4, 0.08);
  const standL = new THREE.Mesh(wingStandGeom, accentMat);
  standL.position.set(-0.7, 0.9, -2.1);
  carGroup.add(standL);
  const standR = new THREE.Mesh(wingStandGeom, accentMat);
  standR.position.set(0.7, 0.9, -2.1);
  carGroup.add(standR);

  const wheelPositions = [
    [-1.15, 0.35, 1.5], [1.15, 0.35, 1.5],
    [-1.15, 0.35, -1.5], [1.15, 0.35, -1.5]
  ];

  wheelPositions.forEach((pos, i) => {
    const wheelGroup = new THREE.Group();
    const wheelGeom = new THREE.CylinderGeometry(0.52, 0.52, 0.28, 32);
    wheelGeom.rotateZ(Math.PI / 2);
    const wheel = new THREE.Mesh(wheelGeom, wheelMat);
    wheel.castShadow = true;
    wheelGroup.add(wheel);

    const rimGeom = new THREE.CylinderGeometry(0.45, 0.45, 0.3, 32);
    rimGeom.rotateZ(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeom, accentMat);
    wheelGroup.add(rim);

    const spokes = new THREE.Group();
    for (let s = 0; s < 5; s++) {
      const spokeGeom = new THREE.BoxGeometry(0.04, 0.35, 0.02);
      const spoke = new THREE.Mesh(spokeGeom, accentMat);
      spoke.position.set(0, 0, 0);
      spoke.rotation.z = (s / 5) * Math.PI * 2;
      spokes.add(spoke);
    }
    spokes.rotation.x = Math.PI / 2;
    wheelGroup.add(spokes);
    wheelGroup.userData.spokes = spokes;

    const brakeGeom = new THREE.CylinderGeometry(0.25, 0.25, 0.32, 32);
    brakeGeom.rotateZ(Math.PI / 2);
    const brake = new THREE.Mesh(brakeGeom, brakeMat);
    wheelGroup.add(brake);

    const caliperGeom = new THREE.BoxGeometry(0.18, 0.25, 0.12);
    const caliper = new THREE.Mesh(caliperGeom, accentMat);
    caliper.position.set(0.38, 0, 0);
    wheelGroup.add(caliper);

    wheelGroup.position.set(...pos);
    carGroup.add(wheelGroup);
    wheelGroup.userData.wheel = wheel;
    carGroup.userData[`wheel${i}`] = wheelGroup;
  });

  const headlightGeom = new THREE.BoxGeometry(0.4, 0.15, 0.1);
  const headlightMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 5,
    transmission: 0.5,
    roughness: 0,
  });
  const headlightL = new THREE.Mesh(headlightGeom, headlightMat);
  headlightL.position.set(-0.9, 0.4, 2.35);
  carGroup.add(headlightL);
  const headlightR = new THREE.Mesh(headlightGeom, headlightMat);
  headlightR.position.set(0.9, 0.4, 2.35);
  carGroup.add(headlightR);

  const taillightGeom = new THREE.BoxGeometry(0.8, 0.1, 0.05);
  const taillightMat = new THREE.MeshPhysicalMaterial({
    color: 0xff0000,
    emissive: 0xff0000,
    emissiveIntensity: 3,
    transmission: 0.3,
  });
  const taillightL = new THREE.Mesh(taillightGeom, taillightMat);
  taillightL.position.set(-0.7, 0.5, -2.65);
  carGroup.add(taillightL);
  const taillightR = new THREE.Mesh(taillightGeom, taillightMat);
  taillightR.position.set(0.7, 0.5, -2.65);
  carGroup.add(taillightR);

  carGroup.userData.wheels = wheelPositions.map((_, i) => carGroup.userData[`wheel${i}`]);
  carGroup.userData.headlights = [headlightL, headlightR];
  carGroup.userData.taillights = [taillightL, taillightR];

  return carGroup;
}

const car = createCar();
scene.add(car);

const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 3000;
const positions = new Float32Array(particlesCount * 3);
const sizes = new Float32Array(particlesCount);
const colors = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount; i++) {
  const radius = 10 + Math.random() * 30;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) - 2;
  positions[i * 3 + 2] = radius * Math.cos(phi);
  sizes[i] = Math.random() * 2 + 0.5;
  const colorChoice = Math.random();
  if (colorChoice < 0.3) { colors[i * 3] = 212/255; colors[i * 3 + 1] = 168/255; colors[i * 3 + 2] = 67/255; }
  else if (colorChoice < 0.6) { colors[i * 3] = 1; colors[i * 3 + 1] = 0.96; colors[i * 3 + 2] = 0.9; }
  else { colors[i * 3] = 0.5; colors[i * 3 + 1] = 0.5; colors[i * 3 + 2] = 0.55; }
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const particlesMaterial = new THREE.PointsMaterial({
  size: 1,
  vertexColors: true,
  transparent: true,
  opacity: 0.6,
  sizeAttenuation: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

const groundGeometry = new THREE.PlaneGeometry(100, 100);
const groundMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x0a0a0b,
  metalness: 0.1,
  roughness: 0.9,
  reflectivity: 0.3,
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.5;
ground.receiveShadow = true;
scene.add(ground);

const gradientTexture = new THREE.CanvasTexture(createGradientTexture());
gradientTexture.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = gradientTexture;

function createGradientTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#1a1a1c');
  gradient.addColorStop(0.3, '#0d0d0d');
  gradient.addColorStop(0.5, '#d4a843');
  gradient.addColorStop(0.7, '#0d0d0d');
  gradient.addColorStop(1, '#050505');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);
  return canvas;
}

let scrollProgress = 0;
let targetRotation = 0;

lenis.on('scroll', (e) => {
  scrollProgress = e.scroll / (lenis.limit || 1);
  targetRotation = scrollProgress * Math.PI * 4;
});

const scrollIndicator = document.querySelector('.hero-scroll-indicator');
lenis.on('scroll', (e) => {
  if (e.scroll > 100) scrollIndicator.style.opacity = '0';
  else scrollIndicator.style.opacity = 1 - e.scroll / 100;
});

const heroScrollBtn = document.querySelector('.hero-scroll');
heroScrollBtn.addEventListener('click', (e) => {
  e.preventDefault();
  lenis.scrollTo('#specs', { duration: 1.5 });
});

function animate() {
  requestAnimationFrame(animate);

  car.rotation.y += (targetRotation - car.rotation.y) * 0.05;
  
  car.userData.wheels.forEach((wheelGroup, i) => {
    if (wheelGroup) {
      wheelGroup.userData.wheel.rotation.x += 0.02;
      if (wheelGroup.userData.spokes) wheelGroup.userData.spokes.rotation.x += 0.02;
    }
  });

  const time = performance.now() * 0.001;
  car.position.y = Math.sin(time * 0.8) * 0.03;
  accentLight.position.x = Math.sin(time * 0.5) * 3;
  accentLight.position.z = Math.cos(time * 0.5) * 3;
  rimLight.intensity = 1 + Math.sin(time * 2) * 0.2;

  particles.rotation.y += 0.0001;
  particles.rotation.x += 0.00005;

  const positions = particles.geometry.attributes.position.array;
  for (let i = 0; i < particlesCount; i++) {
    positions[i * 3 + 1] += Math.sin(time + i * 0.1) * 0.001;
  }
  particles.geometry.attributes.position.needsUpdate = true;

  camera.lookAt(0, 0.5, 0);
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  ScrollTrigger.refresh();
});

const specCards = document.querySelectorAll('.spec-card');
specCards.forEach((card, i) => {
  ScrollTrigger.create({
    trigger: card,
    start: 'top 85%',
    scroller: document.body,
    once: true,
    onEnter: () => {
      gsap.to(card, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: i * 0.1 });
      const fill = card.querySelector('.spec-fill');
      if (fill) gsap.to(fill, { width: fill.style.getPropertyValue('--width') || '100%', duration: 1.5, ease: 'power3.out', delay: i * 0.1 + 0.3 });
    }
  });
});

const highlights = document.querySelectorAll('.highlight');
highlights.forEach((h, i) => {
  ScrollTrigger.create({
    trigger: h,
    start: 'top 90%',
    scroller: document.body,
    once: true,
    onEnter: () => gsap.to(h, { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out', delay: i * 0.15 }),
  });
});

const gallerySlides = document.querySelectorAll('.gallery-slide');
gallerySlides.forEach((slide, i) => {
  const speed = parseFloat(slide.dataset.speed) || 1;
  gsap.to(slide, {
    yPercent: -50 * speed,
    ease: 'none',
    scrollTrigger: { trigger: '#gallery', start: 'top bottom', end: 'bottom top', scrub: 1, scroller: document.body }
  });
});

const contactForm = document.querySelector('.contact-form');
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = contactForm.querySelector('.btn-submit');
  const originalText = btn.innerHTML;
  btn.innerHTML = '<span>Submitted</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
  btn.style.background = '#22c55e';
  setTimeout(() => {
    btn.innerHTML = originalText;
    btn.style.background = '';
    contactForm.reset();
  }, 3000);
});

const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
navToggle?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  navToggle.classList.toggle('active');
});

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.getAttribute('href');
    if (target.startsWith('#')) lenis.scrollTo(target, { duration: 1.5 });
    navLinks.classList.remove('open');
    navToggle.classList.remove('active');
  });
});

console.log('%c AURUM AURELION ', 'background: linear-gradient(90deg, #d4a843, #f0d9a5); color: #0a0a0b; font-size: 16px; font-weight: 700; padding: 8px 16px; border-radius: 4px;');
console.log('%c Handcrafted excellence. Only 99 units worldwide.', 'color: #a1a1aa; font-size: 12px;');