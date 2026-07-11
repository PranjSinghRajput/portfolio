/* ==========================================================================
   Obsidian Cyber Portfolio - Interactive Logic Script
   Client: Pranjali Singh
   Features: Responsive Canvas Particles, Custom LERP Cursor, 3D Card Tilt, 
             Typing Engine, Retro Dev Terminal, Project Filter, Scroll Reveal
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. Dark/Light Theme Handler
    // ==========================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const sunIcon = themeToggleBtn.querySelector('.sun-icon');
    const moonIcon = themeToggleBtn.querySelector('.moon-icon');
    
    // Check saved theme or default to dark
    const currentTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcons(currentTheme);

    themeToggleBtn.addEventListener('click', () => {
        const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        updateThemeIcons(theme);
    });

    function updateThemeIcons(theme) {
        if (theme === 'light') {
            sunIcon.style.display = 'none';
            moonIcon.style.display = 'block';
        } else {
            sunIcon.style.display = 'block';
            moonIcon.style.display = 'none';
        }
    }

    // ==========================================
    // 2. Mobile Responsive Navigation
    // ==========================================
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    mobileToggle.addEventListener('click', () => {
        mobileMenu.classList.toggle('active');
        mobileToggle.classList.toggle('active');
        
        // Animated hamburger morphing
        const spans = mobileToggle.querySelectorAll('span');
        if (mobileMenu.classList.contains('active')) {
            spans[0].style.transform = 'rotate(45deg) translate(6px, 5px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(6px, -5px)';
        } else {
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            mobileToggle.classList.remove('active');
            const spans = mobileToggle.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        });
    });

    // ==========================================
    // 3. Custom LERP Cursor System
    // ==========================================
    const cursorDot = document.getElementById('cursor-dot');
    const cursorCircle = document.getElementById('cursor-circle');
    
    let mouseX = 0, mouseY = 0; // Target coordinates
    let circleX = 0, circleY = 0; // Current ring coordinates (lagging behind)
    const lerpFactor = 0.12; // Lower = more lag/smoothness

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Dot follows cursor immediately
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    });

    // LERP Loop for Ring
    function updateCursorRing() {
        circleX += (mouseX - circleX) * lerpFactor;
        circleY += (mouseY - circleY) * lerpFactor;
        
        cursorCircle.style.left = `${circleX}px`;
        cursorCircle.style.top = `${circleY}px`;
        
        requestAnimationFrame(updateCursorRing);
    }
    updateCursorRing();

    // Hover Morph Events
    const hoverElements = document.querySelectorAll('a, button, input, textarea, [data-tilt], .filter-btn');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorCircle.style.width = '55px';
            cursorCircle.style.height = '55px';
            cursorCircle.style.borderColor = 'var(--cyan)';
            cursorCircle.style.backgroundColor = 'rgba(0, 242, 254, 0.05)';
            cursorDot.style.backgroundColor = 'var(--purple)';
        });
        el.addEventListener('mouseleave', () => {
            cursorCircle.style.width = '32px';
            cursorCircle.style.height = '32px';
            cursorCircle.style.borderColor = 'var(--purple)';
            cursorCircle.style.backgroundColor = 'transparent';
            cursorDot.style.backgroundColor = 'var(--cyan)';
        });
    });

    // ==========================================
    // 4. Interactive Connected Canvas Particles
    // ==========================================
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    const maxParticles = window.innerWidth < 768 ? 40 : 80;
    const connectionDist = 120;
    let mouseRadius = 150;
    let canvasMouse = { x: null, y: null };

    window.addEventListener('mousemove', (e) => {
        canvasMouse.x = e.clientX;
        canvasMouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        canvasMouse.x = null;
        canvasMouse.y = null;
    });

    window.addEventListener('resize', () => {
        resizeCanvas();
    });

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();

    // Particle Object
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.8;
            this.vy = (Math.random() - 0.5) * 0.8;
            this.size = Math.random() * 2 + 1;
            this.baseSize = this.size;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Boundary Checks
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

            // Interactive Gravity to mouse
            if (canvasMouse.x !== null) {
                let dx = canvasMouse.x - this.x;
                let dy = canvasMouse.y - this.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouseRadius) {
                    // Pull vector
                    let force = (mouseRadius - dist) / mouseRadius;
                    this.x -= dx * force * 0.03;
                    this.y -= dy * force * 0.03;
                    this.size = this.baseSize * (1 + force * 1.5);
                } else {
                    this.size = this.baseSize;
                }
            }
        }

        draw() {
            // Get theme details dynamically
            const themeColor = document.documentElement.getAttribute('data-theme') === 'light' ? '124, 58, 237' : '0, 242, 254';
            ctx.fillStyle = `rgba(${themeColor}, ${this.size > this.baseSize ? 0.8 : 0.4})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Initialize System
    function initParticles() {
        particles = [];
        for (let i = 0; i < maxParticles; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();

    // Click wave explosion
    window.addEventListener('click', (e) => {
        if (e.target.tagName === 'CANVAS' || e.target === document.body || e.target.classList.contains('hero-section')) {
            // Generate temporary fast particles
            for (let i = 0; i < 8; i++) {
                const tempP = new Particle();
                tempP.x = e.clientX;
                tempP.y = e.clientY;
                tempP.vx = (Math.random() - 0.5) * 5;
                tempP.vy = (Math.random() - 0.5) * 5;
                particles.push(tempP);
                
                // Cap particles to prevent lag
                if (particles.length > maxParticles + 15) {
                    particles.shift();
                }
            }
        }
    });

    // Drawing Animation Loop
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Loop connections
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            for (let j = i + 1; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectionDist) {
                    let opacity = (1 - (dist / connectionDist)) * 0.15;
                    const lineTheme = document.documentElement.getAttribute('data-theme') === 'light' ? '124, 58, 237' : '0, 242, 254';
                    ctx.strokeStyle = `rgba(${lineTheme}, ${opacity})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ==========================================
    // 5. Typing Animation Hero Subtitle
    // ==========================================
    const typingSpan = document.getElementById('typing-text');
    const professions = [
        "Full-Stack Web Engineer",
        "MERN Stack Developer",
        "Native Android Creator",
        "SEO Audit System Developer"
    ];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function typeWriter() {
        const currentWord = professions[wordIndex];
        
        if (isDeleting) {
            charIndex--;
            typingSpeed = 50; // Deletes faster
        } else {
            charIndex++;
            typingSpeed = 100;
        }

        typingSpan.textContent = currentWord.substring(0, charIndex);

        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typingSpeed = 2000; // Delay before deleting
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % professions.length;
            typingSpeed = 500; // Short gap before typing next word
        }

        setTimeout(typeWriter, typingSpeed);
    }
    setTimeout(typeWriter, 1000);

    // ==========================================
    // 6. 3D Card Tilt Engine
    // ==========================================
    const tiltCards = document.querySelectorAll('[data-tilt]');
    
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x cursor coordinate within element
            const y = e.clientY - rect.top;  // y cursor coordinate within element
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate tilt degrees (range: -15deg to 15deg)
            const rotateX = -((y - centerY) / centerY) * 12;
            const rotateY = ((x - centerX) / centerX) * 12;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
            card.style.transition = 'transform 0.5s ease';
        });
        
        card.addEventListener('mouseenter', () => {
            card.style.transition = 'none'; // Instant response during hover
        });
    });

    // ==========================================
    // 7. Dynamic Project Filters
    // ==========================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active states
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterValue = btn.getAttribute('data-filter');
            
            projectCards.forEach(card => {
                // Remove existing reveal animations to trigger fresh
                card.classList.remove('reveal-active');
                
                if (filterValue === 'all') {
                    card.classList.remove('hide');
                    setTimeout(() => card.classList.add('reveal-active'), 50);
                } else if (card.classList.contains(filterValue)) {
                    card.classList.remove('hide');
                    setTimeout(() => card.classList.add('reveal-active'), 50);
                } else {
                    card.classList.add('hide');
                }
            });
        });
    });

    // ==========================================
    // 8. Simulated Retro Command Terminal
    // ==========================================
    const terminalInput = document.getElementById('terminal-input');
    const terminalOutput = document.getElementById('terminal-output');
    const terminalBody = document.getElementById('terminal-body');

    const terminalCommands = {
        help: () => `Available console commands:<br>
          - <span class="cmd-text">skills</span>     : Lists core technological parameters.<br>
          - <span class="cmd-text">projects</span>   : Output metadata about Pranjali's active platforms.<br>
          - <span class="cmd-text">contact</span>    : Print direct secure link interfaces.<br>
          - <span class="cmd-text">about</span>      : Extract brief developer dossier.<br>
          - <span class="cmd-text">clear</span>      : Clear stdout terminal buffer.`,
        
        about: () => `Dossier: Pranjali Singh<br>
          Role      : Full-Stack Web & Android Developer Intern<br>
          Education : BCA Final Year (TU, Nepal)<br>
          Location  : Banke, Nepal<br>
          Status    : Actively evaluating software challenges.`,

        skills: () => `Core System Capabilities:<br>
          [MERN Stack]    : React.js (80%), Node/Express (75%), MongoDB (70%)<br>
          [Systems/DB]    : PHP MVC (85%), MySQL Development (85%), Python (50%)<br>
          [Mobile App]    : Android SDK / Native Java (85%)<br>
          [Engines]       : WordPress (80%), SEO Technical Auditing`,

        projects: () => `Project Registry Database:<br>
          1. <span class="cmd-text">JaggaHub</span>          : Real estate search portal, deployed at jaggahub.com.<br>
          2. <span class="cmd-text">LocalRank</span>         : SEO automated directory auditor [In Dev].<br>
          3. <span class="cmd-text">Find My Tasker</span>     : Professional matching booking CRUD.<br>
          4. <span class="cmd-text">Complaint Tracker</span> : Civic ticket resolution dashboard.<br>
          5. <span class="cmd-text">BMI Calculator</span>    : Native Android database tracker.`,

        contact: () => `Contact Gateways:<br>
          - Secure Email : <a href="mailto:pranjalinpj1708@gmail.com" class="cmd-text">pranjalinpj1708@gmail.com</a><br>
          - Telephone    : <a href="tel:+9779826548758" class="cmd-text">+977 9826548758</a><br>
          - Headquarters : Nepalgunj, Nepal`
    };

    terminalInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const inputVal = terminalInput.value.trim().toLowerCase();
            terminalInput.value = '';

            // Output command prompt entered
            const userLine = document.createElement('div');
            userLine.innerHTML = `<span class="terminal-prompt">guest@pranjali-singh:~$</span> ${inputVal}`;
            terminalOutput.appendChild(userLine);

            const responseLine = document.createElement('div');
            responseLine.style.margin = '5px 0 15px 0';

            if (inputVal === 'clear') {
                terminalOutput.innerHTML = '';
                return;
            }

            if (terminalCommands[inputVal]) {
                responseLine.innerHTML = terminalCommands[inputVal]();
            } else if (inputVal === '') {
                responseLine.innerHTML = '';
            } else {
                responseLine.innerHTML = `Command not recognized: <span style="color:#ef4444">'${inputVal}'</span>. Type <span class="cmd-text">help</span> to view available database hooks.`;
            }

            terminalOutput.appendChild(responseLine);
            
            // Auto scroll terminal
            terminalBody.scrollTop = terminalBody.scrollHeight;
        }
    });

    // Keep focus inside console if user clicks terminal body
    terminalBody.addEventListener('click', () => {
        terminalInput.focus();
    });

    // ==========================================
    // 9. Intersection Observer Scroll Reveal
    // ==========================================
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                // Unobserve once active to prevent recalculations
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15, // Trigger when 15% of element is in viewport
        rootMargin: '0px 0px -50px 0px' // Slightly negative bottom margin for better delay
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // ==========================================
    // 10. Futuristic Contact Form Dispatches
    // ==========================================
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('form-name').value;
        const email = document.getElementById('form-email').value;
        const message = document.getElementById('form-message').value;

        // Visual simulation of cyber packets sending
        formFeedback.className = 'form-feedback';
        formFeedback.innerHTML = `<span style="color:var(--cyan)">[INITIALIZING]</span> Establishing secure handshake with contact nodes...`;
        
        setTimeout(() => {
            formFeedback.innerHTML = `<span style="color:var(--cyan)">[TRANSMITTING]</span> Packaging email payload for pranjalinpj1708@gmail.com...`;
        }, 1000);

        setTimeout(() => {
            formFeedback.className = 'form-feedback success';
            formFeedback.innerHTML = `<span style="color:#10b981">[SUCCESS]</span> Packets verified. Message dispatched successfully. Thank you, ${name}!`;
            contactForm.reset();
        }, 2200);
    });
});
