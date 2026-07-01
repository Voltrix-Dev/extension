function updateDashboard() {
    const now = new Date();
    const hoursNum = now.getHours();
    const hours = String(hoursNum).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const hEl = document.getElementById('h');
    const mEl = document.getElementById('m');
    const sEl = document.getElementById('s');
    if (hEl && mEl && sEl) {
        hEl.textContent = hours;
        mEl.textContent = minutes;
        sEl.textContent = seconds;
    }
    let greetText = "ДОБРО ПОЖАЛОВАТЬ";
    if (hoursNum >= 5 && hoursNum < 12) greetText = "ДОБРОЕ УТРО";
    else if (hoursNum >= 12 && hoursNum < 17) greetText = "ДОБРЫЙ ДЕНЬ";
    else if (hoursNum >= 17 && hoursNum < 24) greetText = "ДОБРЫЙ ВЕЧЕР";
    else greetText = "ДОБРОЙ НОЧИ";
    const greetEl = document.getElementById('greeting');
    if (greetEl && greetEl.getAttribute('data-full-text') !== greetText) {
        greetEl.setAttribute('data-full-text', greetText);
        typeWriter(greetEl, greetText);
    }
}

function typeWriter(element, text) {
    element.textContent = '';
    let i = 0;
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, 60);
        }
    }
    type();
}

function updateWeekDots() {
    const dots = document.querySelectorAll('.week-dots .dot');
    if (dots.length === 0) return;
    let currentDay = new Date().getDay(); 
    let adjustedDay = currentDay === 0 ? 6 : currentDay - 1;
    dots.forEach((dot, index) => {
        if (index === adjustedDay) dot.classList.add('active');
        else dot.classList.remove('active');
    });
}

function initBattery() {
    const bar = document.getElementById('batteryBar');
    if (!bar) return;
    if (navigator.getBattery) {
        navigator.getBattery().then(battery => {
            function updateLevel() {
                bar.style.width = `${battery.level * 100}%`;
                if (battery.charging) bar.classList.add('charging');
                else bar.classList.remove('charging');
            }
            updateLevel();
            battery.addEventListener('levelchange', updateLevel);
            battery.addEventListener('chargingchange', updateLevel);
        });
    } else {
        bar.style.width = '100%';
    }
}

let currentThemeGlobal = 'classic';

function initSettings() {
    const btn = document.getElementById('settingsBtn');
    const menu = document.getElementById('settingsMenu');
    const options = document.querySelectorAll('.theme-option');
    if (!btn || !menu) return;

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['voltrixTheme'], (result) => {
            if (result.voltrixTheme) applyTheme(result.voltrixTheme);
        });
    } else {
        const savedTheme = localStorage.getItem('voltrixTheme');
        if (savedTheme) applyTheme(savedTheme);
    }

    btn.addEventListener('click', (e) => { e.stopPropagation(); menu.classList.toggle('open'); });
    document.addEventListener('click', (e) => { if (!menu.contains(e.target) && e.target !== btn) menu.classList.remove('open'); });
    options.forEach(option => {
        option.addEventListener('click', () => {
            const targetTheme = option.getAttribute('data-theme');
            applyTheme(targetTheme);
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                chrome.storage.local.set({ voltrixTheme: targetTheme });
            } else {
                localStorage.setItem('voltrixTheme', targetTheme);
            }
            menu.classList.remove('open');
        });
    });

    function applyTheme(themeName) {
        document.body.className = ''; 
        document.body.classList.add(`theme-${themeName}`);
        currentThemeGlobal = themeName;
        options.forEach(opt => {
            if (opt.getAttribute('data-theme') === themeName) opt.classList.add('active');
            else opt.classList.remove('active');
        });
    }
}

function initInteractions() {
    const container = document.getElementById('mainContainer');
    const clock = document.getElementById('clock');
    if (!container || !clock) return;

    container.addEventListener('click', (e) => {
        // 1. Создаем эффект волны (ряби)
        const ripple = document.createElement('div');
        ripple.classList.add('ripple');
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        ripple.style.left = `${x}px`; ripple.style.top = `${y}px`;
        container.appendChild(ripple);
        setTimeout(() => { ripple.remove(); }, 800);

        // 2. Эффект яркой неоновой вспышки часов на 150 миллисекунд
        const oldShadow = clock.style.textShadow;
        if (currentThemeGlobal === 'classic') {
            clock.style.textShadow = '0 0 50px #c084fc, 0 0 100px #a78bfa, 0 0 150px #8b5cf6';
        } else if (currentThemeGlobal === 'sea') {
            clock.style.textShadow = '0 0 50px #0ea5e9, 0 0 100px #38bdf8, 0 0 150px #0284c7';
        } else {
            clock.style.textShadow = '0 4px 20px rgba(37, 99, 235, 0.4)';
        }
        clock.style.transform = 'scale(1.02)';
        setTimeout(() => { 
            clock.style.textShadow = oldShadow; 
            clock.style.transform = 'scale(1)';
        }, 150);

        // 3. Футуристичный аудио-клик без использования файлов
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, audioCtx.currentTime); // Высокий футуристичный тон
            osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.08); // Быстрое падение частоты
            
            gain.gain.setValueAtTime(0.04, audioCtx.currentTime); // Тихий, комфортный звук
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
            
            osc.start();
            osc.stop(audioCtx.currentTime + 0.08);
        } catch(err) { console.log('Audio error:', err); }
    });
}


function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    const currentMonth = new Date().getMonth();
    function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor(x, y, isSeasonal = false) {
            this.x = x; this.y = y; this.isSeasonal = isSeasonal; this.size = Math.random() * 2 + 1; this.color = this.getParticleColor();
            if (isSeasonal) { this.speedX = Math.random() * 0.5 - 0.25; this.speedY = Math.random() * 1 + 0.5; this.alpha = Math.random() * 0.5 + 0.2; }
            else { this.speedX = Math.random() * 1 - 0.5; this.speedY = Math.random() * 1 - 0.5; this.alpha = 1; }
        }
        getParticleColor() {
            if (currentThemeGlobal === 'classic') return `rgba(167, 139, 250, `;
            if (currentThemeGlobal === 'sea') return `rgba(14, 165, 233, `;
            return `rgba(71, 85, 105, `;
        }
        update() {
            this.x += this.speedX; this.y += this.speedY;
            if (this.isSeasonal) { if (this.y > canvas.height) this.alpha = 0; }
            else { this.alpha -= 0.015; }
        }
        draw() {
            if (this.alpha <= 0) return;
            ctx.save(); ctx.globalAlpha = this.alpha; ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color + this.alpha + ')';
            if (currentThemeGlobal !== 'liquid' && !this.isSeasonal) { ctx.shadowBlur = 6; ctx.shadowColor = this.color + '1)'; }
            ctx.fill(); ctx.restore();
        }
    }

    window.addEventListener('mousemove', (e) => { for (let i = 0; i < 2; i++) particlesArray.push(new Particle(e.clientX, e.clientY, false)); });
    
    function generateSeasonalParticles() {
        const winterMonths = Array.of(11, 0, 1); 
        const autumnMonths = Array.of(8, 9, 10);
        const isWinter = winterMonths.includes(currentMonth); 
        const isAutumn = autumnMonths.includes(currentMonth);
        if ((isWinter || isAutumn) && particlesArray.length < 60) { 
            if (Math.random() < 0.1) particlesArray.push(new Particle(Math.random() * canvas.width, -10, true)); 
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height); generateSeasonalParticles();
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update(); particlesArray[i].draw();
            if (particlesArray[i].alpha <= 0) { particlesArray.splice(i, 1); i--; }
        }
        requestAnimationFrame(animate);
    }
    animate();
}

document.addEventListener('DOMContentLoaded', () => { 
    updateDashboard(); 
    setInterval(updateDashboard, 1000); 
    initSettings(); 
    updateWeekDots(); 
    initBattery(); 
    initInteractions(); 
    initParticles(); 
});
