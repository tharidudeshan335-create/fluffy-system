// ===== Loading Screen =====
window.onload = function() {
    setTimeout(() => {
        startLoading();
    }, 1000);
}

function startLoading() {
    let progress = 0;
    const progressBar = document.getElementById('progress-bar');
    const loadingScreen = document.getElementById('loading-screen');
    const loadingText = document.getElementById('loading-text');
    const interval = setInterval(() => {
        if (progress < 100) {
            progress += Math.floor(Math.random() * 3) + 1;
            if (progress > 100) progress = 100;
            progressBar.style.width = `${progress}%`;
            loadingText.innerHTML = `Loading... ${progress}%`;
        } else {
            clearInterval(interval);
            // Hide the loading screen after a short delay
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 700);
        }
    }, 60);
}

// ===== Combined Fireworks + Heart Animation =====
const canvas = document.getElementById("animationCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Update canvas size on window resize
window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

const neonColors = ['#ff00ff', '#00ffff', '#39ff14', '#ffff00', '#ff6600'];
let particles = [];

function createFirework() {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height / 2;
    const count = 50;
    const angleIncrement = (Math.PI * 2) / count;
    const color = neonColors[Math.floor(Math.random() * neonColors.length)];
    for (let i = 0; i < count; i++) {
        const angle = i * angleIncrement;
        const speed = Math.random() * 5 + 2;
        particles.push({
            x,
            y,
            dx: Math.cos(angle) * speed,
            dy: Math.sin(angle) * speed,
            alpha: 1,
            color
        });
    }
}

const heartParticles = [];
const v = 32;
const hPath = [];
const M = Math;
// Calculate the heart shape path
for (let i = 0; i < 6.3; i += 0.2) {
    hPath.push([
        canvas.width / 2 + 180 * M.pow(M.sin(i), 3),
        canvas.height / 2 + 10 * (-(15 * M.cos(i) - 5 * M.cos(2 * i) - 2 * M.cos(3 * i) - M.cos(4 * i)))
    ]);
}

// Initialize heart particles
for (let i = 0; i < v; i++) {
    const f = [];
    const x = M.random() * canvas.width;
    const y = M.random() * canvas.height;
    const H = i / v * 80 + 280;
    const S = M.random() * 40 + 60;
    const B = M.random() * 60 + 20;
    for (let k = 0; k < v; k++) {
        f[k] = {
            x,
            y,
            X: 0,
            Y: 0,
            R: (1 - k / v) + 1,
            S: M.random() + 1,
            q: ~~(M.random() * v),
            D: i % 2 * 2 - 1,
            F: M.random() * 0.2 + 0.7,
            f: `hsla(${~~H},${~~S}%,${~~B}%,.1)`
        };
    }
    heartParticles.push(f);
}

function renderParticle(p) {
    ctx.fillStyle = p.color || p.f;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.R || 2, 0, Math.PI * 2);
    ctx.fill();
}

// Main animation loop
function loop() {
    // Clear canvas with a slight fade effect
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Update and render firework particles
    particles.forEach((p, i) => {
        p.x += p.dx;
        p.y += p.dy;
        p.alpha -= 0.02;
        renderParticle(p);
        ctx.globalAlpha = p.alpha;
        if (p.alpha <= 0) particles.splice(i, 1);
    });
    ctx.globalAlpha = 1;

    // Update and render heart particles
    for (let i = 0; i < v; i++) {
        const f = heartParticles[i];
        const u = f[0];
        const q = hPath[u.q];
        const D = u.x - q[0];
        const E = u.y - q[1];
        const G = M.sqrt(D * D + E * E);

        // Move particle towards the next point on the heart path
        if (G < 10) {
            if (M.random() > 0.95) u.q = ~~(M.random() * v);
            else {
                if (M.random() > 0.99) u.D *= -1;
                u.q += u.D;
                u.q %= v;
                if (u.q < 0) u.q += v;
            }
        }
        u.X += -D / G * u.S;
        u.Y += -E / G * u.S;

        // Apply friction and move
        u.x += u.X;
        u.y += u.Y;
        renderParticle(u);
        u.X *= u.F;
        u.Y *= u.F;

        // Link particles to follow the leader particle (u)
        for (let k = 0; k < v - 1; k++) {
            const T = f[k],
                N = f[k + 1];
            N.x -= (N.x - T.x) * 0.7;
            N.y -= (N.y - T.y) * 0.7;
            renderParticle(N);
        }
    }
    requestAnimationFrame(loop);
}

// Start firework creation and the main animation loop
setInterval(createFirework, 1000);
loop();
