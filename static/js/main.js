// WebGL Cyberpunk Scene with Three.js
let scene, camera, renderer, geometry, material, mesh;
let particles = [];

// Initialize Three.js scene
function init() {
    const canvas = document.getElementById('webgl-canvas');
    
    // Scene setup
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0f, 0.002);

    // Camera setup
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;
    camera.position.y = 10;
    camera.lookAt(0, 0, 0);

    // Renderer setup
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Create main wireframe geometry
    createCyberpunkStructure();

    // Create particle system
    createParticles();

    // Add ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 2);
    scene.add(ambientLight);

    // Add point lights
    const pointLight1 = new THREE.PointLight(0xff00ff, 2, 100);
    pointLight1.position.set(10, 10, 10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x00ffff, 2, 100);
    pointLight2.position.set(-10, -10, -10);
    scene.add(pointLight2);

    // Event listeners
    window.addEventListener('resize', onWindowResize);
    document.addEventListener('mousemove', onMouseMove);

    // Start animation
    animate();
}

// Create cyberpunk wireframe structure
function createCyberpunkStructure() {
    // Create a complex wireframe sphere
    geometry = new THREE.IcosahedronGeometry(10, 2);
    material = new THREE.MeshBasicMaterial({
        color: 0xff00ff,
        wireframe: true,
        transparent: true,
        opacity: 0.8
    });
    mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Create additional wireframe layers
    const outerGeometry = new THREE.IcosahedronGeometry(15, 1);
    const outerMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        wireframe: true,
        transparent: true,
        opacity: 0.3
    });
    const outerMesh = new THREE.Mesh(outerGeometry, outerMaterial);
    scene.add(outerMesh);

    // Create floating cubes
    for (let i = 0; i < 10; i++) {
        const cubeGeometry = new THREE.BoxGeometry(2, 2, 2);
        const cubeMaterial = new THREE.MeshBasicMaterial({
            color: 0xff00ff,
            wireframe: true,
            transparent: true,
            opacity: 0.6
        });
        const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
        
        cube.position.x = (Math.random() - 0.5) * 50;
        cube.position.y = (Math.random() - 0.5) * 50;
        cube.position.z = (Math.random() - 0.5) * 50;
        
        cube.userData = {
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02
            },
            floatSpeed: Math.random() * 0.02,
            floatOffset: Math.random() * Math.PI * 2
        };
        
        scene.add(cube);
        particles.push(cube);
    }
}

// Create particle system
function createParticles() {
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 1000;
    
    const positions = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 100;
        positions[i + 1] = (Math.random() - 0.5) * 100;
        positions[i + 2] = (Math.random() - 0.5) * 100;
    }
    
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const particleMaterial = new THREE.PointsMaterial({
        color: 0x00ffff,
        size: 0.2,
        transparent: true,
        opacity: 0.8
    });
    
    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleSystem);
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    // Rotate main mesh
    mesh.rotation.x += 0.003;
    mesh.rotation.y += 0.005;

    // Rotate particles
    particles.forEach(particle => {
        particle.rotation.x += particle.userData.rotationSpeed.x;
        particle.rotation.y += particle.userData.rotationSpeed.y;
        particle.position.y += Math.sin(Date.now() * 0.001 + particle.userData.floatOffset) * 0.02;
    });

    // Camera subtle movement
    const time = Date.now() * 0.0005;
    camera.position.x = Math.sin(time) * 5;
    camera.position.z = 30 + Math.cos(time) * 5;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
}

// Handle window resize
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Handle mouse movement
let mouseX = 0;
let mouseY = 0;

function onMouseMove(event) {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
}

// Fetch and display data from API
async function fetchApiData() {
    try {
        const response = await fetch('/api/data');
        const data = await response.json();
        
        // Animate number counting
        animateValue('projects', 0, data.stats.projects, 1500);
        animateValue('tasks', 0, data.stats.tasks, 1500);
        animateValue('velocity', 0, data.stats.velocity, 1500);
        
    } catch (error) {
        console.error('Error fetching API data:', error);
    }
}

// Animate number counting
function animateValue(id, start, end, duration) {
    const element = document.getElementById(id);
    const range = end - start;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(start + range * easeOutQuart);
        
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    init();
    fetchApiData();
});