const wondersData = [
  { name: "Taj Mahal", location: "Agra, India", skyColor: 0xfcb354, fogColor: 0xfde68a, terrainColor: 0xd97706, image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80" },
  { name: "Great Wall of China", location: "Beijing, China", skyColor: 0x38bdf8, fogColor: 0xbae6fd, terrainColor: 0x15803d, image: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=1200&q=80" },
  { name: "Colosseum", location: "Rome, Italy", skyColor: 0xf97316, fogColor: 0xfed7aa, terrainColor: 0xb45309, image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80" },
  { name: "Machu Picchu", location: "Cusco, Peru", skyColor: 0x0284c7, fogColor: 0x7dd3fc, terrainColor: 0x14532d, image: "https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1200&q=80" },
  { name: "Chichen Itza", location: "Yucatan, Mexico", skyColor: 0xf59e0b, fogColor: 0xfef08a, terrainColor: 0x854d0e, image: "https://images.unsplash.com/photo-1518638150340-f706e86654de?auto=format&fit=crop&w=1200&q=80" },
  { name: "Christ the Redeemer", location: "Rio de Janeiro, Brazil", skyColor: 0x0284c7, fogColor: 0xbae6fd, terrainColor: 0x047857, image: "https://images.unsplash.com/photo-1516306580123-e6e52b1b7b5f?auto=format&fit=crop&w=1200&q=80" },
  { name: "Petra", location: "Ma'an, Jordan", skyColor: 0xd97706, fogColor: 0xfde68a, terrainColor: 0x78350f, image: "https://images.unsplash.com/photo-1579606032821-4876cf20a232?auto=format&fit=crop&w=1200&q=80" }
];

let currentIndex = 0;
let autoPilot = true;
let isWindowOpen = true;

const wonderBtns = document.querySelectorAll('.wonder-btn');
const currentHudName = document.getElementById('current-landmark-name');
const prevBtn = document.getElementById('btn-prev-wonder');
const nextBtn = document.getElementById('btn-next-wonder');
const autoBtn = document.getElementById('btn-auto-pilot');

const confirmationModal = document.getElementById('confirmation-modal');
const confirmedEmailDisplay = document.getElementById('confirmed-email-display');
const ticketWonderName = document.getElementById('ticket-wonder-name');
const closeModalBtn = document.getElementById('close-modal-btn');
const slotBookingForm = document.getElementById('slot-booking-form');
const newsletterForm = document.getElementById('newsletter-form');
const headerBookBtn = document.getElementById('header-book-btn');

function updateActiveWonder(index) {
  currentIndex = index;
  const wonder = wondersData[currentIndex];

  wonderBtns.forEach((btn, idx) => {
    btn.classList.toggle('active', idx === currentIndex);
  });

  if (currentHudName) {
    currentHudName.textContent = `${wonder.name}, ${wonder.location}`;
  }

  if (window.changeWonderScene) {
    window.changeWonderScene(wonder);
  }
}

wonderBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = parseInt(btn.getAttribute('data-index'), 10);
    updateActiveWonder(idx);
  });
});

if (prevBtn) {
  prevBtn.addEventListener('click', () => {
    let newIdx = (currentIndex - 1 + wondersData.length) % wondersData.length;
    updateActiveWonder(newIdx);
  });
}

if (nextBtn) {
  nextBtn.addEventListener('click', () => {
    let newIdx = (currentIndex + 1) % wondersData.length;
    updateActiveWonder(newIdx);
  });
}

if (autoBtn) {
  autoBtn.addEventListener('click', () => {
    autoPilot = !autoPilot;
    autoBtn.textContent = autoPilot ? '▶ Auto-Pilot Tour' : '⏸ Pause Tour';
    autoBtn.classList.toggle('btn-primary', autoPilot);
    autoBtn.classList.toggle('btn-outline', !autoPilot);
  });
}

setInterval(() => {
  if (autoPilot) {
    let nextIdx = (currentIndex + 1) % wondersData.length;
    updateActiveWonder(nextIdx);
  }
}, 8000);

async function showBookingConfirmation(email) {
  const currentWonder = wondersData[currentIndex];

  try {
    const response = await fetch('/api/book-slot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email,
        landmark: `${currentWonder.name}, ${currentWonder.location}`
      })
    });
    const data = await response.json();
    if (data.ticket && data.ticket.ticketId) {
      const ticketRow = document.querySelector('.ticket-row:first-child strong');
      if (ticketRow) ticketRow.textContent = `Wanderlust ${data.ticket.ticketId}`;
    }
  } catch (err) {}

  if (confirmedEmailDisplay) confirmedEmailDisplay.textContent = email;
  if (ticketWonderName) ticketWonderName.textContent = `${currentWonder.name} Flight Tour`;
  if (confirmationModal) confirmationModal.classList.remove('hidden');
}

if (slotBookingForm) {
  slotBookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('booking-email-input');
    if (emailInput && emailInput.value) {
      showBookingConfirmation(emailInput.value);
      emailInput.value = '';
    }
  });
}

if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = newsletterForm.querySelector('input[type="email"]');
    if (input && input.value) {
      showBookingConfirmation(input.value);
      input.value = '';
    }
  });
}

if (closeModalBtn) {
  closeModalBtn.addEventListener('click', () => {
    if (confirmationModal) confirmationModal.classList.add('hidden');
  });
}

if (headerBookBtn) {
  headerBookBtn.addEventListener('click', () => {
    const bookingInput = document.getElementById('booking-email-input');
    if (bookingInput) {
      bookingInput.focus();
      bookingInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

const windowShade = document.getElementById('window-shade');
const windowToggleBtn = document.getElementById('window-toggle-btn');
const windowToggleText = document.getElementById('window-toggle-text');
const shadeOpenBtn = document.getElementById('shade-open-btn');
const shadeHalfBtn = document.getElementById('shade-half-btn');
const shadeCloseBtn = document.getElementById('shade-close-btn');

function setShadePosition(heightPercent, activeBtn) {
  if (windowShade) {
    windowShade.style.height = `${heightPercent}%`;
  }
  isWindowOpen = heightPercent < 80;

  if (windowToggleText) {
    windowToggleText.textContent = isWindowOpen ? 'Close Window' : 'Open Window';
  }

  [shadeOpenBtn, shadeHalfBtn, shadeCloseBtn].forEach(btn => {
    if (btn) btn.classList.remove('active');
  });
  if (activeBtn) activeBtn.classList.add('active');
}

if (windowToggleBtn) {
  windowToggleBtn.addEventListener('click', () => {
    if (isWindowOpen) {
      setShadePosition(95, shadeCloseBtn);
    } else {
      setShadePosition(0, shadeOpenBtn);
    }
  });
}

if (shadeOpenBtn) shadeOpenBtn.addEventListener('click', () => setShadePosition(0, shadeOpenBtn));
if (shadeHalfBtn) shadeHalfBtn.addEventListener('click', () => setShadePosition(50, shadeHalfBtn));
if (shadeCloseBtn) shadeCloseBtn.addEventListener('click', () => setShadePosition(95, shadeCloseBtn));

function init3DFlightWindow() {
  const canvas = document.getElementById('flight-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const container = canvas.parentElement;
  let width = container.clientWidth;
  let height = container.clientHeight;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(wondersData[0].skyColor);
  scene.fog = new THREE.FogExp2(wondersData[0].fogColor, 0.07);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(0, 1.2, 5);

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xffedd5, 1.5);
  sunLight.position.set(12, 18, 10);
  scene.add(sunLight);

  const textureLoader = new THREE.TextureLoader();

  const landmarkGroup = new THREE.Group();
  scene.add(landmarkGroup);

  const planeGeo = new THREE.PlaneGeometry(16, 10);
  const planeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const landmarkPlane = new THREE.Mesh(planeGeo, planeMat);
  landmarkPlane.position.set(0, 0.2, -2.5);
  landmarkGroup.add(landmarkPlane);

  const terrainGeo = new THREE.PlaneGeometry(30, 30, 48, 48);
  const terrainMat = new THREE.MeshStandardMaterial({
    color: wondersData[0].terrainColor,
    roughness: 0.8,
    metalness: 0.1
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.rotation.x = -Math.PI / 2.3;
  terrainMesh.position.set(0, -3.8, 0);
  scene.add(terrainMesh);

  const cloudsGroup = new THREE.Group();
  scene.add(cloudsGroup);

  for (let i = 0; i < 22; i++) {
    const cloudGeo = new THREE.SphereGeometry(0.5 + Math.random() * 0.9, 16, 16);
    const cloudMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.7,
      shininess: 10
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.position.set(
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 2 - 1.2,
      (Math.random() - 0.5) * 5
    );
    cloudsGroup.add(cloudMesh);
  }

  function loadLandmarkTexture(imageUrl) {
    textureLoader.load(imageUrl, (tex) => {
      planeMat.map = tex;
      planeMat.needsUpdate = true;
    });
  }

  loadLandmarkTexture(wondersData[0].image);

  let targetBankAngle = 0;

  window.changeWonderScene = function (wonder) {
    loadLandmarkTexture(wonder.image);
    terrainMat.color.setHex(wonder.terrainColor);
    scene.background.setHex(wonder.skyColor);
    scene.fog.color.setHex(wonder.fogColor);
    targetBankAngle = (Math.random() - 0.5) * 0.2;
  };

  let flightTime = 0;
  let currentBankAngle = 0;

  function animate() {
    requestAnimationFrame(animate);
    flightTime += 0.01;

    cloudsGroup.children.forEach((cloud) => {
      cloud.position.x -= 0.025;
      if (cloud.position.x < -9) {
        cloud.position.x = 9;
      }
    });

    currentBankAngle += (targetBankAngle - currentBankAngle) * 0.05;
    targetBankAngle *= 0.98;

    landmarkGroup.rotation.z = currentBankAngle;
    landmarkGroup.position.y = Math.sin(flightTime * 1.5) * 0.08;

    camera.position.x = Math.sin(flightTime * 0.4) * 0.15;
    camera.position.y = 1.2 + Math.cos(flightTime * 0.3) * 0.05;
    camera.lookAt(0, 0, -2);

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    width = container.clientWidth;
    height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  init3DFlightWindow();
});
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  init3DFlightWindow();
}

const filterButtons = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.cards-grid .card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    const filter = button.getAttribute('data-filter');

    cards.forEach(card => {
      if (filter === 'all' || card.getAttribute('data-category') === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});
