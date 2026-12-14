'use strict';

// PERSONAL LINKS — edit the contact email in index.html (id="email").
// Paste public HTTPS URLs here. Empty values keep the built-in previews and profile links.
const linkedInURL = '';
const projectLinks = {
  jarvis:    { repository: '', live: '' },
  particles: { repository: '', live: '' },
  leadflow:  { repository: '', live: '' },
  matik:     { repository: '', live: '' }
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.querySelector('.menu');
const nav = document.getElementById('navigation');
const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.hash));
const projects = document.getElementById('work');
const dialog = document.querySelector('dialog');
const sample = document.getElementById('sample');
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile navigation and the active section indicator.
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  toggleMenu(open);
  if (open) navLinks[0].focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.topbar')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
window.matchMedia('(max-width: 56rem)').addEventListener('change', () => toggleMenu(false));

let scrollFrame = 0;
function updateSection() {
  scrollFrame = 0;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= Math.max(145, innerHeight * .3)) active = i;
  });
  if (atEnd) active = sections.length - 1;
  navLinks.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function onScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateSection);
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
updateSection();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.replace('waiting', 'arrived');
      reveal.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px 60px' });
  document.querySelectorAll('.reveal').forEach(item => {
    if (item.getBoundingClientRect().top > innerHeight) {
      item.classList.add('waiting');
      reveal.observe(item);
    }
  });
}

// Project layout, links and cursor lighting.
const picker = document.querySelector('.view-picker');
picker.hidden = false;
picker.addEventListener('click', event => {
  const choice = event.target.closest('[data-view]');
  if (!choice) return;
  projects.classList.toggle('is-list', choice.dataset.view === 'list');
  picker.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
  onScroll();
});

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
for (const card of projects.querySelectorAll('.project')) {
  const key = card.dataset.project;
  const title = card.querySelector('h3').textContent;
  const links = projectLinks[key];
  const git = card.querySelector('.links a');
  const preview = card.querySelector('.demo-link');
  if (links.repository) git.href = links.repository;
  git.title = links.repository ? title + ' on GitHub' : 'Naman Waliya’s GitHub profile';
  git.setAttribute('aria-label', git.title);

  if (links.live) {
    const live = document.createElement('a');
    live.className = 'demo-link';
    live.href = links.live;
    live.target = '_blank';
    live.rel = 'noopener noreferrer';
    live.append(preview.querySelector('svg'), 'Live demo');
    live.setAttribute('aria-label', 'Live demo of ' + title);
    preview.replaceWith(live);
  } else if (typeof dialog.showModal === 'function') {
    preview.hidden = false;
    preview.setAttribute('aria-label', 'Preview ' + title);
    preview.addEventListener('click', () => openSample(key, title));
  }

  let spotlightFrame;
  card.addEventListener('pointermove', event => {
    if (!finePointer.matches || reducedMotion.matches || document.body.classList.contains('motion-off')) return;
    cancelAnimationFrame(spotlightFrame);
    spotlightFrame = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--x', event.clientX - rect.left + 'px');
      card.style.setProperty('--y', event.clientY - rect.top + 'px');
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.setProperty('--rx', -y * 7 + 'deg');
      card.style.setProperty('--ry', x * 8 + 'deg');
      card.style.setProperty('--pan', x * 3 + '%');
      card.style.setProperty('--slide', y * 4 + '%');
    });
  });
  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(spotlightFrame);
    for (const name of ['--rx', '--ry', '--pan', '--slide']) card.style.removeProperty(name);
  });
}

// Sample interactions run entirely in the browser, without microphone or camera permissions.
const samples = { jarvis: voiceSample, particles: particleSample, leadflow: leadSample, matik: mathsSample };
let stopSample;
function openSample(key, title) {
  document.getElementById('sample-title').textContent = title;
  sample.replaceChildren(document.getElementById(key + '-demo').content.cloneNode(true));
  dialog.showModal();
  dialog.scrollTop = 0;
  stopSample = samples[key]();
}
dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  stopSample?.();
  sample.replaceChildren();
});

function choices(onChoose) {
  const buttons = [...sample.querySelectorAll('.choices button')];
  function select(button) {
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    onChoose(button, buttons.indexOf(button));
  }
  buttons.forEach(button => button.addEventListener('click', () => select(button)));
  select(buttons[0]);
}
function voiceSample() {
  choices(button => {
    const chat = sample.querySelector('.chat');
    chat.lang = button.dataset.lang;
    const hindi = chat.lang === 'hi';
    chat.querySelector('.user-line').textContent = hindi ? 'जार्विस, एक घंटे में कितने सेकंड होते हैं?' : 'Jarvis, how many seconds are in an hour?';
    chat.querySelector('.reply').textContent = hindi ? 'एक घंटे में 60 मिनट होते हैं। 60 × 60 यानी 3,600 सेकंड।' : 'An hour has 60 minutes. That’s 60 × 60, or 3,600 seconds.';
  });
}
function leadSample() {
  const prompts = [
    'Ask which part of the sales process takes the most time.',
    'Follow up with a short example that addresses their needs.',
    'Arrange a demo with the person who will manage the account.',
    'Send the onboarding checklist and agree on a start date.'
  ];
  choices((button, index) => {
    sample.querySelector('.suggestion').textContent = prompts[index];
  });
}
function mathsSample() {
  const expression = sample.querySelector('strong');
  const answers = sample.querySelector('.choices');
  const status = sample.querySelector('[role=status]');
  const next = sample.querySelector('.next');
  function puzzle() {
    const a = 3 + Math.floor(Math.random() * 10);
    const b = 2 + Math.floor(Math.random() * 8);
    const c = 1 + Math.floor(Math.random() * 11);
    const correct = a * b + c;
    expression.textContent = a + ' × ' + b + ' + ' + c + ' = ?';
    answers.replaceChildren();
    status.textContent = '';
    next.hidden = true;
    const options = [correct - b, correct + 3, correct + b + 3];
    options.splice(Math.floor(Math.random() * 4), 0, correct);
    for (const option of options) {
      const button = document.createElement('button');
      button.textContent = option;
      button.addEventListener('click', () => {
        if (option !== correct) {
          status.textContent = 'Try again. Multiply first, then add ' + c + '.';
          return;
        }
        status.textContent = 'Correct! ' + a * b + ' + ' + c + ' = ' + correct + '.';
        button.setAttribute('aria-pressed', 'true');
        for (const choice of answers.children) choice.disabled = true;
        next.hidden = false;
        next.focus({ preventScroll: true });
      });
      answers.append(button);
    }
  }
  next.addEventListener('click', () => { puzzle(); answers.firstChild.focus(); });
  puzzle();
}

// Five point clouds with perspective projection, pointer rotation and keyboard controls.
function particleSample() {
  const canvas = sample.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { sin, cos, PI, random, sqrt } = Math;
  let points, frame = 0, angle = 0, dragStart = null, previousTime = 0;
  function cloud(shape) {
    return Array.from({ length: 1700 }, (_, i) => {
      const a = random() * 2 * PI;
      const t = random();
      const r = sqrt(t);
      const z = random() * 2 - 1;
      if (shape === 'Heart') {
        const h = .78 + .22 * r;
        return [h * sin(a) ** 3, -h * (13*cos(a) - 5*cos(2*a) - 2*cos(3*a) - cos(4*a)) / 17, z * .22];
      }
      if (shape === 'Lotus') {
        const petal = i % 10;
        const theta = petal * PI / 5;
        const length = .65 + .33 * sin(a);
        const width = .21 * cos(a) * r;
        return [length*cos(theta) - width*sin(theta), length*sin(theta) + width*cos(theta), .24*cos(a) + z*.04];
      }
      if (shape === 'Galaxy') {
        const spiral = r*5 + i%4 * PI/2 + random()*.46;
        return [r*1.42*cos(spiral), r*.62*sin(spiral) + z*.1, r*.85*sin(spiral)];
      }
      if (shape === 'Fireworks') {
        const theta = i % 44 * PI / 22;
        const radius = .12 + .81*r;
        return [radius*cos(theta) + .035*cos(a), radius*sin(theta) + .3*t - .15, z * .13];
      }
      if (i % 2) {
        const ring = .82 + .56*t;
        return [ring*cos(a), ring*.21*sin(a), ring*sin(a)];
      }
      return [.64*sqrt(1-z*z)*cos(a), .64*z, .64*sqrt(1-z*z)*sin(a)];
    });
  }
  function draw(time = 0) {
    cancelAnimationFrame(frame);
    if (time && previousTime && dragStart === null) angle += Math.min(42, time - previousTime) * .00023;
    previousTime = time;
    const ca = cos(angle), sa = sin(angle);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#d9a6ff';
    for (const [x,y,z] of points) {
      const u = x*ca + z*sa;
      const depth = z*ca - x*sa;
      const scale = 205 / (1 - depth*.16);
      const size = 2.5 + depth;
      ctx.globalAlpha = .64 + depth*.24;
      ctx.fillRect(480 + (u*.95 + y*.31)*scale, 265 + (y*.95 - u*.31)*scale, size, size);
    }
    if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
  }
  choices(button => {
    points = cloud(button.textContent);
    angle = 0;
    draw();
  });
  canvas.addEventListener('pointerdown', event => {
    dragStart = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (dragStart === null) return;
    angle += (event.clientX - dragStart) * .012;
    dragStart = event.clientX;
    draw();
  });
  canvas.addEventListener('lostpointercapture', () => { dragStart = null; });
  canvas.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    angle += event.key === 'ArrowLeft' ? -.15 : .15;
    draw();
  });
  const redraw = () => draw();
  reducedMotion.addEventListener('change', redraw);
  return () => {
    cancelAnimationFrame(frame);
    reducedMotion.removeEventListener('change', redraw);
  };
}

// Contact. If clipboard permissions are denied, select the address for manual copying.
if (linkedInURL) {
  const profile = document.getElementById('linkedin-profile');
  profile.href = linkedInURL;
  profile.target = '_blank';
  profile.rel = 'noopener noreferrer';
  profile.removeAttribute('aria-disabled');
  profile.removeAttribute('title');
}
const email = document.getElementById('email');
const copyButton = document.querySelector('.copy');
const feedback = document.getElementById('copy-status');
copyButton.setAttribute('aria-label', 'Copy email address ' + email.textContent.trim());
copyButton.title = 'Copy email address';
copyButton.disabled = false;
let feedbackTimeout;
copyButton.addEventListener('click', async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    copied = true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try { copied = document.execCommand('copy'); } catch { /* Leave the email selected. */ }
    if (copied) selection.removeAllRanges();
  }
  feedback.textContent = copied ? 'Email copied' : 'Address selected. Use Copy on your device.';
  clearTimeout(feedbackTimeout);
  feedbackTimeout = setTimeout(() => { feedback.textContent = ''; }, 3500);
});

/*
 * Orbit — an articulating, procedurally modelled companion.
 * The helmet, visor, ear cups, body and arms share one indexed mesh.
 * No network, model decoder or 3D library is required.
 */
(() => {
  'use strict';

  const TAU = 2 * Math.PI;
  const { sin, cos, abs, sign, pow, hypot } = Math;
  const rounded = (v, e) => sign(v) * pow(abs(v), e);
  const sub = (a, b) => a.map((n, j) => n - b[j]);
  const normal = ([x,y,z], [a,b,c]) => {
    const nx = y*c-z*b, ny = z*a-x*c, nz = x*b-y*a;
    const len = hypot(nx, ny, nz) || 1;
    return [nx/len, ny/len, nz/len];
  };
  const [porcelain, metal, rubber, glass, ice, chrome, logo, graphite, blue] =
    [0,1,2,3,4,5,6,7,8];
  const [torso, helmet, leftArm, rightArm] = [0,1,2,3];

  function model() {
    const vertices = [], indices = [];

    // Sweep a cross-section around an axis. Duplicate seam vertices keep
    // neighbouring materials separate while preserving continuous normals.
    function surface(part, material, rows, shape, segments = 72) {
      const base = vertices.length / 11;
      for (let j=0; j<=rows; j++) {
        const t = j / rows;
        for (let k=0; k<segments; k++) {
          const a = TAU * k / segments;
          const pos = shape(t, a);
          const dt = sub(shape(Math.min(1, t+.0003), a), shape(Math.max(0, t-.0003), a));
          const da = sub(shape(t, a+.0003), shape(t, a-.0003));
          const n = normal(dt, da);
          vertices.push(...pos, ...n, part, material, ...pos);
          if (j === rows) continue;
          const v = base + k + segments*j;
          const w = base + (k+1)%segments + segments*j;
          indices.push(v, v+segments, w, w, v+segments, w+segments);
        }
      }
    }

    function profile(part, material, keys, point, sides) {
      surface(part, material, keys.length - 1, (t, a) => {
        const u = t * (keys.length - 1);
        const from = Math.min(keys.length - 2, Math.floor(u));
        const row = keys[from].map((x,j) => x+(u-from)*(keys[from+1][j]-x));
        return point(row, a);
      }, sides);
    }
    function oval(part, material, center, size, exponent = 1, turn = 0, detail = 32) {
      surface(part, material, detail / 2, (t,a) => {
        const phi = (t-.5)*(Math.PI-.001);
        const r = pow(cos(phi),exponent);
        const x = size[0]*rounded(cos(a),exponent)*r;
        const y = size[1]*rounded(sin(a),exponent)*r;
        return [center[0]+x*cos(turn)-y*sin(turn),center[1]+x*sin(turn)+y*cos(turn),center[2]-size[2]*rounded(sin(phi),exponent)];
      }, detail);
    }
    function cylinder(part, material, center, axis, radius, height, bevel, sides=48) {
      const [x,y,z] = center;
      const keys = [[.0001,height/2]];
      for (const side of [1,-1]) {
        for(let i=0;i<=4;i++){
          const u = Math.PI * (side>0 ? i : 4-i) / 8;
          keys.push([radius-bevel+bevel*sin(u),side*(height/2-bevel+bevel*cos(u))]);
        }
      }
      keys.push([.0001,-height/2]);
      profile(part, material, keys, ([r,h],a) => {
        if (axis==='x') return [x+h,y+r*cos(a),z+r*sin(a)];
        if (axis==='y') return [x+r*cos(a),y+h,z-r*sin(a)];
        return [x+r*cos(a),y+r*sin(a),z+h];
      }, sides);
    }

    // Rounded ceramic helmet, layered gasket and convex smoked glass.
    const shell = ([z,w,h],a) => [w*rounded(cos(a),.71), h*rounded(sin(a),.71), z];
    const cap = (mat, keys) => profile(helmet, mat, keys, shell, 96);
    cap(porcelain, [
      [.937,1.37,.903],[.932,1.393,.931],[.904,1.431,.973],[.857,1.471,1.019],
      [.783,1.514,1.073],[.683,1.561,1.122],[.567,1.597,1.162],
      [.443,1.625,1.196],[.31,1.644,1.22],[.20,1.653,1.233],
      [.151,1.654,1.234],[.135,1.648,1.226],[.131,1.632,1.204]
    ]);
    cap(graphite, [[.156,1.638,1.218],[.064,1.638,1.218]]);
    cap(porcelain, [
      [.113,1.632,1.212],[.108,1.651,1.232],[.087,1.657,1.238],[-.08,1.659,1.239],
      [-.24,1.65,1.226],[-.408,1.626,1.196],[-.57,1.583,1.146],
      [-.73,1.512,1.07],[-.871,1.405,.958],[-.97,1.264,.829],
      [-1.061,1.076,.697],[-1.128,.86,.547],[-1.174,.625,.394],[-1.207,.33,.203],[-1.223,.001,.001]
    ]);
    cap(chrome, [[.98,1.34,.889],[.976,1.374,.911],[.962,1.392,.929],[.943,1.4,.935],[.911,1.399,.932]]);
    cap(rubber, [[1.01,1.325,.877],[1.001,1.359,.895],[.976,1.374,.914],[.95,1.374,.914]]);
    surface(helmet, glass, 36, (t,a) => {
      const v = .001 + 1.485*t;
      const r = pow(sin(v),.85);
      return shell([.969+.36*cos(v),1.355*r,.895*r],a);
    },112);

    // Layered ear assemblies with luminous annuli, bolts and grille slots.
    for(const side of [-1,1]){
      const ear = (mat,x,r,h,b) => cylinder(helmet, mat, [side*x,-.02,-.04],'x',r,h,b);
      ear(rubber,1.605,.603,.225,.085);
      ear(metal,1.702,.568,.145,.055);
      ear(blue,1.78,.523,.066,.019);
      ear(ice,1.795,.51,.05,.012);
      ear(porcelain,1.835,.478,.129,.061);
      ear(chrome,1.9,.368,.057,.026);
      ear(graphite,1.925,.341,.056,.022);
      ear(ice,1.96,.238,.023,.01);
      ear(metal,1.977,.181,.046,.022);
      ear(graphite,1.999,.125,.02,.009);
      for(let k=0;k<3;k++){
        const a=TAU*k/3;
        cylinder(helmet, rubber, [side*1.956,.277*cos(a)-.02,.277*sin(a)-.04],'x',.023,.017,.006,20);
      }
    }

    // Antenna, rear vents and charging panel.
    cylinder(helmet,metal,[.66,1.147,-.12],'y',.162,.136,.038);
    cylinder(helmet,chrome,[.66,1.36,-.12],'y',.044,.457,.018,32);
    cylinder(helmet,graphite,[.66,1.50,-.12],'y',.076,.125,.023,32);
    oval(helmet,metal,[.66,1.624,-.12],[.149,.149,.149]);
    oval(helmet,ice,[.66,1.679,-.12],[.157,.145,.157]);
    for(let k=-3;k<=3;k++){
      oval(helmet,rubber,[.105*k,-.26,-1.191+.002*k*k],[.027,.147,.017],.68,0,20);
    }
    cylinder(helmet, chrome,[0,.13,-1.212],'z',.108,.033,.014,32);
    cylinder(helmet, ice,[0,.13,-1.235],'z',.065,.025,.01,32);

    cylinder(torso,graphite,[0,-.441,0],'y',.54,.335,.07);
    cylinder(torso,ice,[0,-.47,0],'y',.556,.043,.016);
    cylinder(torso,metal,[0,-.56,0],'y',.615,.15,.062);

    const body = ([y,x,z],a) => [x*rounded(cos(a),.88),y,-z*rounded(sin(a),.88)];
    profile(torso,logo,[
      [-.566,.51,.425],[-.59,.685,.56],[-.635,.811,.642],[-.693,.90,.696],
      [-.764,.97,.731],[-.85,1.008,.753],[-.966,1.019,.758],[-1.13,1.01,.744],
      [-1.28,.992,.728],[-1.44,.96,.696],[-1.6,.912,.652],[-1.75,.848,.597],
      [-1.845,.783,.546],[-1.91,.707,.49],[-1.942,.626,.437],[-1.956,.565,.385]
    ],body,80);
    profile(torso,graphite,[[-1.82,.765,.554],[-1.92,.727,.502],[-1.978,.675,.484],[-2.019,.597,.446]],body);
    profile(torso,ice,[[-1.976,.67,.48],[-2.021,.602,.451]],body);
    profile(torso,metal,[[-2.021,.61,.455],[-2.054,.596,.444],[-2.097,.509,.391],[-2.11,.001,.001]],body);
    cylinder(torso, blue,[0,-2.1,0],'y',.365,.04,.019);
    for(const side of [-1,1]){
      const part = side<0 ? leftArm : rightArm;
      cylinder(torso, rubber,[side*.985,-.942,0],'x',.295,.247,.055);
      cylinder(torso, chrome,[side*1.085,-.942,0],'x',.235,.17,.043);
      // Each fin has its own pivot and a rounded, swept outer shell.
      const fin=([y,r,z],a)=>[side*(1.253-.19*(y+.93)) + r*cos(a), y, -z*sin(a)+.05*(y+1)];
      profile(part,porcelain,[
        [-.695,.001,.001],[-.701,.062,.093],[-.722,.118,.158],[-.763,.175,.234],
        [-.821,.216,.277],[-.906,.248,.317],[-1.032,.273,.346],[-1.192,.269,.356],
        [-1.341,.249,.347],[-1.48,.221,.321],[-1.562,.197,.297]
      ], fin,48);
      profile(part,graphite,[[-1.56,.197,.297],[-1.585,.19,.285],[-1.60,.186,.278]],fin,48);
      profile(part,ice,[[-1.588,.19,.285],[-1.629,.177,.264]],fin,48);
      profile(part,metal,[[-1.628,.177,.264],[-1.702,.153,.223],[-1.765,.119,.168],[-1.798,.084,.119],[-1.818,.001,.001]],fin,48);
    }
    return { vertices: new Float32Array(vertices), indices: new Uint32Array(indices) };
  }

  const vert = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=2) in vec2 attributes;
  layout(location=3) in vec3 local;
  uniform float yaw, pitch, look, phase, tilt;
  out vec3 N, V, P;
  flat out int material;
  flat out int joint;

  mat2 rotate(float a){
    return mat2(cos(a),sin(a),-sin(a),cos(a));
  }
  void main(){
    P=local;
    material=int(attributes.y);
    joint=int(attributes.x);
    vec3 p=position, n=normal;
    if(joint==1){
      p.yz = rotate(-.018 + .027*sin(phase)) * p.yz;
      n.yz = rotate(-.018 + .027*sin(phase)) * n.yz;
      p.xz=rotate(-look)*p.xz;
      n.xz=rotate(-look)*n.xz;
      p.xy=rotate(.022+.024*sin(phase*.86))*p.xy;
      n.xy=rotate(.022+.024*sin(phase*.86))*n.xy;
      p.y+=.877;
    }
    if(joint>1){
      float side=joint==2?-1.:1.;
      vec2 pivot=vec2(1.21*side,-.93);
      mat2 flap=rotate(side*(.23+.11*sin(phase*1.42+side)));
      p.xy=pivot+flap*(p.xy-pivot);
      n.xy=flap*n.xy;
    }
    p.xz=rotate(-yaw)*p.xz;
    n.xz=rotate(-yaw)*n.xz;
    p.yz=rotate(pitch)*p.yz;
    n.yz=rotate(pitch)*n.yz;
    p.xy=rotate(tilt)*p.xy;
    n.xy=rotate(tilt)*n.xy;
    N=n;
    V=vec3(0,0,11)-p;
    p.y-=.18;
    float depth=11.-p.z;
    gl_Position=vec4(p.xy*3.85, -p.z*2., depth);
  }`;

  const frag = `#version 300 es
  precision highp float;
  in vec3 N,V,P;
  flat in int material;
  flat in int joint;
  uniform float eyes;
  out vec4 pixel;
  float sat(float x){return clamp(x,0.,1.);}
  float power(float x,float e){return pow(max(x,0.),e);}
  float segment(vec2 p,vec2 a,vec2 b){
    vec2 d=b-a;
    return length(p-a-d*sat(dot(d,p-a)/dot(d,d)));
  }
  // A studio light rig with cool skylight, two rectangular softboxes
  // and a blue rim. Reflections change with the actual surface normal.
  float panel(vec3 r, vec3 dir, vec2 size, float soft){
    vec3 axis=normalize(cross(dir,vec3(0,1,0)));
    vec3 up=cross(axis,dir);
    vec2 xy=abs(vec2(dot(r,axis),dot(r,up)))-size;
    return smoothstep(.05,.5,dot(dir,r))*(1.-smoothstep(-soft,soft,max(xy.x,xy.y)));
  }
  vec3 studio(vec3 r, float blur){
    vec3 top=vec3(.79,.9,1.)*panel(r,normalize(vec3(-.69,1.,.28)),vec2(.56,.133),blur);
    vec3 strip=vec3(.31,.73,1.)*panel(r,normalize(vec3(1.,.22,.12)),vec2(.052,.56),blur);
    vec3 rim=vec3(.23,.91,1.)*panel(r,normalize(vec3(.15,.52,-1.)),vec2(.75,.127),blur);
    vec3 left=vec3(.5,.72,1.)*panel(r,normalize(vec3(-1.,.23,-.34)),vec2(.081,.5),blur);
    return top+strip+rim+left;
  }
  void main(){
    vec3 n=normalize(N),v=normalize(V);
    vec3 r=reflect(-v,n);
    float edge=1.-sat(dot(n,v));
    float f=pow(edge,3.);
    vec3 blue=vec3(.035,.39,1.);
    vec3 cyan=vec3(.13,.84,1.);
    vec3 key=normalize(vec3(-.58,1.,.62));
    float lambert=sat(dot(n,key)*.72+.28);
    float rim=power(dot(n,normalize(vec3(.9,.55,-.53))),2.7);
    float low=power(dot(n,normalize(vec3(-.5,-.68,-.38))),3.);
    float back=power(dot(n,normalize(vec3(-.96,.24,-.48))),3.);
    float bottom=power(dot(n,normalize(vec3(.1,-1.,0.))),4.);
    float ao=1.;
    if(joint==0){
      ao *= 1.-.7*smoothstep(-1.08,-.53,P.y);
      ao *= .78+.22*smoothstep(0.,.4,abs(P.x)-.8+abs(P.y+.9));
    }
    if(joint==1){
      ao *= .45+.55*smoothstep(.49,.84,length(P.yz));
      ao *= .58+.42*smoothstep(-1.26,-1.03,P.y);
    }
    if(joint>1) ao *= .66+.34*smoothstep(1.06,1.41,abs(P.x));
    vec3 col;
    if(material==0 || material==6){
      // White ceramic. A broad diffuse layer under a clear coat.
      col=vec3(.145,.207,.315)+vec3(.808,.753,.694)*lambert;
      col+=.17*blue*(.52-.52*n.y)+.21*cyan*bottom;
      col+=vec3(.044,.052,.11)*sat(n.z);
      col*=ao;
      col+=studio(r,.098)*(.189+.42*f);
      col+=vec3(.71,.89,1.)*power(dot(r,key),22.)*.18;
      col+=vec3(.84,.98,1.)*power(dot(r,key),235.)*.4;
      col+=vec3(.24,.66,1.)*rim*1.52+cyan*back*.95;
      col+=f*vec3(.24,.46,.69)+low*vec3(.13,.42,1.);
      if(joint==1 && P.z>.33 && P.z<.94){
        vec2 side=vec2(P.z-.638,P.y+.64);
        side.x+=side.y*.25;
        float line=length(vec2(max(abs(side.x)-.06,0.),side.y));
        col=mix(col,vec3(.024,.066,.15),1.-smoothstep(.027,.037,line));
        col+=vec3(.17,.8,.98)*(1.-smoothstep(.006,.015,line));
      }
      if(material==6 && P.z>0.){
        // Engraved NW monogram, following the curved chest plate.
        vec2 pt=(P.xy+vec2(0.,1.241))*3.65;
        vec2 a=vec2(-.91,-.42),b=vec2(-.64,.42),c=vec2(-.194,-.42);
        vec2 d=vec2(.06,.42),e=vec2(.361,-.42),g=vec2(.88,.42);
        float logo=min(min(segment(pt,a,b),segment(pt,b,c)),min(segment(pt,c,d),min(segment(pt,d,e),segment(pt,e,g))));
        col=mix(col,vec3(.023,.063,.12)+.12*lambert,1.-smoothstep(.054,.089,logo));
        float dotLight=length((P.xy+vec2(0,1.636))*vec2(1.,3.7));
        col=mix(col,vec3(.02,.105,.16),1.-smoothstep(.16,.187,dotLight));
        col+=vec3(.13,.88,1.32)*(1.-smoothstep(.094,.14,dotLight));
      }
    }else if(material==3){
      // The convex visor has a dark lower edge and a reflected blue horizon.
      col=vec3(.004,.012,.03)+vec3(.01,.022,.04)*lambert;
      col+=studio(r,.028)*(.235+.55*edge);
      col+=.095*power(r.y,3.)*vec3(.69,.88,1.);
      col+=vec3(.09,.35,.83)*power(-r.y,9.)*.24;
      col+=vec3(.25,.73,1.)*(.66*f+.35*rim+.42*back);
      vec2 q=vec2(abs(P.x)-.498,P.y-.016);
      float radius=.114;
      float eye=length(q*vec2(1.,1./eyes)-vec2(0.,clamp(q.y/eyes,-.174,.174)))-radius;
      vec3 light=vec3(.03,.82,1.0);
      float core=1.-smoothstep(-.012,.008,eye);
      col+=vec3(.04,.58,1.)*(.54*exp(-max(eye,0.)*8.)+.18*exp(-max(eye,0.)*2.6));
      col=mix(col,light+vec3(.45,.22,.16)*sat(-eye*10.),core);
      col+=.019*vec3(.01,.65,.81)*max(sin(P.x*221.),0.)*max(sin(P.y*221.),0.);
    }else if(material==4 || material==8){
      col=material==4?vec3(.13,.91,1.)+vec3(.36,.09,.0)*lambert:vec3(.017,.293,1.);
      col+=vec3(.14,.35,.45)*f;
    }else{
      float reflectivity=material==5?.9:material==1?.47:material==7?.25:.075;
      vec3 tint=vec3(.12,.175,.26);
      col=tint*(.17+.9*lambert)*ao;
      col+=reflectivity*(.15+.46*sat(r.y)+.19*sat(-r.y)) * vec3(.59,.76,1.);
      col+=reflectivity*studio(r,material==5?.023:.068);
      col+=vec3(.18,.71,1.)*(.6*f+.86*rim+.76*back+.31*bottom);
    }
    // Compress intense highlights, keeping the edge lighting visible.
    vec3 hot=max(vec3(0),col-.82);
    col=min(vec3(.82),col)+.18*(1.-exp(-hot*5.56));
    pixel=vec4(col,1.);
  }`;

  // Browser renderer
  function webGLRenderer(canvas) {
    const gl = canvas.getContext('webgl2', { antialias:true, alpha:true, powerPreference:'low-power' });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const {vertices,indices}=model();
    const upload=(type,data)=>{
      gl.bindBuffer(type,gl.createBuffer());
      gl.bufferData(type,data,gl.STATIC_DRAW);
    };
    upload(gl.ARRAY_BUFFER,vertices);
    upload(gl.ELEMENT_ARRAY_BUFFER,indices);
    [[3,0],[3,3],[2,6],[3,8]].forEach(([size,offset],index)=>{
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,size,gl.FLOAT,false,44,offset*4);
    });
    const uniforms={};
    for (const key of ['yaw','pitch','look','phase','tilt','eyes']) uniforms[key]=gl.getUniformLocation(program,key);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);
    let scale = Math.min(window.devicePixelRatio || 1,1.8);
    function resize() {
      const width=Math.min(1050,Math.max(300,Math.round(canvas.clientWidth*scale)));
      if (canvas.width!==width) {
        canvas.width=canvas.height=width;
        gl.viewport(0,0,width,width);
      }
    }
    resize();
    return {
      resize,
      simplify() {
        if (scale>.82) { scale=.81; resize(); }
      },
      draw(pose) {
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        for (const key in uniforms) gl.uniform1f(uniforms[key],pose[key]);
        gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);
        if (!canvas.classList.contains('ready')) {
          canvas.classList.add('ready');
          actor.classList.add('rendered');
        }
      }
    };
  }

  const hero=document.getElementById('about');
  const stage=hero.querySelector('.stage');
  const actor=stage.querySelector('.actor');
  const canvas=document.getElementById('robot');
  const toggle=document.getElementById('motion');
  const spinButton=document.getElementById('spin');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const touch=window.matchMedia('(pointer:coarse)');
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  const shortest=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
  const start=-.34;
  let renderer=null;
  let frame=0, last=0, time=0, paused=motion.matches, visible=true;
  let aimX=0, aimY=0, x=0, y=0, scroll=0;
  let manual=0, target=0, down=null, holdUntil=0, speed=0;
  let slowFrames=0, sheet=null, spinBegin=0, spinFrom=0;
  let scrollStart=0, scrollDistance=1;
  function metrics() {
    const stacked = window.matchMedia('(max-width: 47rem)').matches;
    scrollStart = stacked ? Math.max(0, stage.offsetTop - 120) : 0;
    scrollDistance = Math.max(1, hero.offsetHeight - scrollStart);
  }
  metrics();
  if ('ResizeObserver' in window) new ResizeObserver(metrics).observe(hero);
  const pose={yaw:start, pitch:0, look:-.13, phase:0, tilt:.135, eyes:1};
  const status=document.getElementById('motion-status');

  // Touch and keyboard rotation also work without WebGL. Load the separate
  // 64-angle turntable on the first relevant interaction.
  function fallback() {
    if (renderer || sheet) return;
    sheet = new Image();
    sheet.onload=()=>{
      const atlas=stage.querySelector('.atlas');
      atlas.style.backgroundImage='url("'+sheet.src+'")';
      schedule();
    };
    sheet.src='assets/turntable.webp';
  }
  function draw() {
    if (renderer) {
      renderer.draw(pose);
      return;
    }
    const atlas=stage.querySelector('.atlas');
    const index=(Math.round((pose.yaw-start)/TAU*64)%64+64)%64;
    if (!sheet?.naturalWidth || !index) {
      atlas.hidden=true;
      actor.classList.remove('turning');
      return;
    }
    atlas.style.backgroundPosition=(index%8/7*100)+'% '+(Math.floor(index/8)/7*100)+'%';
    atlas.hidden=false;
    actor.classList.add('turning');
  }

  function schedule() {
    if (!frame && visible && !document.hidden) frame=requestAnimationFrame(update);
  }
  function update(now) {
    frame=0;
    const elapsed=last?now-last:16;
    last=now;
    const dt=Math.min(elapsed,50)*.001;
    const glide=1-Math.exp(-dt*10);
    if (elapsed>33 && elapsed<200) {
      if (++slowFrames===18) renderer?.simplify();
    } else slowFrames=Math.max(0,slowFrames-1);

    if (!paused) {
      time+=dt;
      x+=(aimX-x)*glide;
      y+=(aimY-y)*glide;
      const fraction=clamp((window.scrollY-scrollStart)/scrollDistance,0,1);
      if (!renderer && !sheet && fraction>.025) fallback();
      scroll+=(fraction-scroll)*glide;
      if (spinBegin) {
        const u=clamp((now-spinBegin)/1150,0,1);
        manual=target=spinFrom+TAU*u*u*(3-2*u);
        if (u===1) spinBegin=0;
      } else if (!down && now>holdUntil) {
        // Take the shortest route to the resting pose after a full turn.
        target-=shortest(target)*(1-Math.exp(-dt*3.8));
      }
    } else { x=0; y=0; scroll=0; }
    if (!down && abs(speed)>.001) {
      target+=speed*dt;
      speed*=Math.exp(-dt*6.6);
    }
    const instant = paused || down;
    manual+=(target-manual)*(instant?1:1-Math.exp(-dt*12));
    const idle=paused?0:1;
    const gaze=renderer ? .16*x+.071*sin(time*.83)*idle : .255*x;
    const wave=sin(time*1.52);
    const blink=Math.abs((time+1.35)%5.15-2.575);
    pose.yaw=start+manual+gaze+2.25*scroll*scroll;
    pose.pitch=.12*y+.034*wave*idle-.19*scroll;
    pose.look=-.13+.32*x+.083*sin(.94*time)*idle;
    pose.tilt=.135+.043*wave*idle-.052*x-.18*scroll;
    pose.phase=time*1.3;
    pose.eyes=paused ? 1 : Math.min(1,.055+blink*9.8);
    actor.style.transform='translate3d('+(x*10)+'px,'+(-wave*9*idle+y*6-scroll*49)+'px,0) scale('+(1-.105*scroll)+')';
    stage.style.setProperty('--drift-x', (x*16).toFixed(2)+'px');
    stage.style.setProperty('--drift-y', (y*13).toFixed(2)+'px');
    stage.style.setProperty('--sway', (x*14).toFixed(2)+'deg');
    stage.style.setProperty('--lift', (-scroll*93).toFixed(2)+'px');
    draw();
    if (!paused || abs(manual-target)>.001 || abs(speed)>.001) schedule();
  }

  function setPaused(value) {
    paused=value;
    document.body.classList.toggle('motion-off', paused);
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.title=paused?'Play animation':'Pause animation';
    toggle.setAttribute('aria-label',toggle.title);
    if (paused) { speed=0; spinBegin=0; target=manual; }
    last=0;
    schedule();
  }
  function turn(angle) {
    fallback();
    speed=0;
    spinBegin=0;
    target+=angle;
    holdUntil=performance.now()+3000;
    schedule();
  }
  toggle.addEventListener('click',()=>{setPaused(!paused);status.textContent=paused?'Motion paused':'Motion playing';});
  spinButton.addEventListener('click',()=>{
    if (paused) turn(Math.PI/4);
    else {
      fallback();
      spinFrom=manual;
      spinBegin=performance.now();
      holdUntil=0;
      speed=0;
      schedule();
    }
  });
  actor.addEventListener('keydown',event=>{
    const key=event.key;
    if (!['ArrowLeft','ArrowRight','Home'].includes(key)) return;
    event.preventDefault();
    turn(key==='Home' ? -shortest(target) : (key==='ArrowRight'?1:-1)*Math.PI/8);
  });
  hero.addEventListener('pointermove',event=>{
    if (touch.matches || down || paused) return;
    if (!renderer && !sheet) fallback();
    const bounds=actor.getBoundingClientRect();
    aimX=clamp((event.clientX-bounds.left)/bounds.width*2-1,-1,1);
    aimY=clamp((event.clientY-bounds.top)/bounds.height*2-1,-1,1);
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{aimX=0;aimY=0;});
  actor.addEventListener('pointerdown',event=>{
    if (event.button!==0 || !event.isPrimary) return;
    actor.setPointerCapture(event.pointerId);
    spinBegin=0;
    down={x:event.clientX,time:event.timeStamp};
    target=manual;
    speed=0;
    actor.classList.add('grabbing');
    fallback();
  });
  actor.addEventListener('pointermove',event=>{
    if (!down || !event.isPrimary) return;
    const delta=(event.clientX-down.x)*TAU/(actor.clientWidth*.95);
    const elapsed=Math.max(10,event.timeStamp-down.time);
    speed=paused?0:clamp(delta*1000/elapsed,-5,5);
    target+=delta;
    down={x:event.clientX,time:event.timeStamp};
    schedule();
  });
  actor.addEventListener('lostpointercapture',()=>{
    down=null;
    holdUntil=performance.now()+3300;
    actor.classList.remove('grabbing');
    schedule();
  });

  function begin() {
    try { renderer=webGLRenderer(canvas); } catch { renderer=null; }
    stage.dataset.mode=renderer?'webgl':'turntable';
    stage.querySelector('.stage-controls').hidden=false;
    setPaused(paused);
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    renderer=null;
    canvas.classList.remove('ready');
    actor.classList.remove('rendered');
    stage.dataset.mode='turntable';
    schedule();
  });
  canvas.addEventListener('webglcontextrestored',begin);
  motion.addEventListener('change',()=>setPaused(motion.matches));
  window.addEventListener('resize',()=>{metrics();renderer?.resize();schedule();});
  document.addEventListener('visibilitychange',()=>{last=0;schedule();});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      stage.classList.toggle('resting',!visible);
      if (visible) {last=0;schedule();}
    }).observe(hero);
  }
  begin();
})();
