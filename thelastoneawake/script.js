// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Mobile menu toggle
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        menuToggle.classList.toggle('active');
    });
}

// Random glitch effect on title
function randomGlitch() {
    const glitchTexts = document.querySelectorAll('.glitch-text');
    glitchTexts.forEach(text => {
        setInterval(() => {
            if (Math.random() > 0.7) {
                text.style.animation = 'none';
                setTimeout(() => {
                    text.style.animation = '';
                }, 100);
            }
        }, 2000);
    });
}

// Parallax effect for hero background
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (hero) {
        const heroContent = hero.querySelector('.hero-content');
        if (heroContent) {
            heroContent.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    }
});

// Random flicker effect
function randomFlicker() {
    const flickerElements = document.querySelectorAll('.flicker-text, .flicker-text-small');
    flickerElements.forEach(element => {
        setInterval(() => {
            if (Math.random() > 0.8) {
                element.style.opacity = '0.3';
                setTimeout(() => {
                    element.style.opacity = '';
                }, 100);
            }
        }, 3000);
    });
}

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.feature-card, .gallery-item, .about-text, .about-image');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // Initialize effects
    randomGlitch();
    randomFlicker();
});

// Cursor trail effect (optional horror effect)
let cursorTrail = [];
const maxTrailLength = 10;

document.addEventListener('mousemove', (e) => {
    if (Math.random() > 0.95) { // Only sometimes
        const trail = document.createElement('div');
        trail.className = 'cursor-trail';
        trail.style.left = e.clientX + 'px';
        trail.style.top = e.clientY + 'px';
        trail.style.position = 'fixed';
        trail.style.width = '4px';
        trail.style.height = '4px';
        trail.style.background = 'rgba(139, 0, 0, 0.5)';
        trail.style.borderRadius = '50%';
        trail.style.pointerEvents = 'none';
        trail.style.zIndex = '9999';
        trail.style.boxShadow = '0 0 10px rgba(139, 0, 0, 0.8)';
        document.body.appendChild(trail);

        setTimeout(() => {
            trail.style.opacity = '0';
            trail.style.transition = 'opacity 0.5s ease';
            setTimeout(() => trail.remove(), 500);
        }, 100);
    }
});

// Audio context for ambient sounds (optional)
let audioContext = null;

function initAudio() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
        console.log('Audio context not supported');
    }
}

// Play button click
const playButton = document.querySelector('.play-button');
if (playButton) {
    playButton.addEventListener('click', () => {
        playButton.style.transform = 'scale(1.3)';
        setTimeout(() => {
            playButton.style.transform = '';
        }, 200);
        // Add video play functionality here
    });
}

// Navbar scroll effect
let lastScroll = 0;
const navbar = document.querySelector('.horror-nav');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 2px 30px rgba(139, 0, 0, 0.5)';
    } else {
        navbar.style.boxShadow = '0 2px 20px rgba(139, 0, 0, 0.3)';
    }
    
    lastScroll = currentScroll;
});

// Initialize on load
window.addEventListener('load', () => {
    initAudio();
    
    // Add entrance animation
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        heroContent.style.opacity = '0';
        heroContent.style.transform = 'translateY(50px)';
        setTimeout(() => {
            heroContent.style.transition = 'opacity 1s ease, transform 1s ease';
            heroContent.style.opacity = '1';
            heroContent.style.transform = 'translateY(0)';
        }, 100);
    }
});

// Random screen flash effect (subtle)
setInterval(() => {
    if (Math.random() > 0.98) {
        const flash = document.createElement('div');
        flash.style.position = 'fixed';
        flash.style.top = '0';
        flash.style.left = '0';
        flash.style.width = '100%';
        flash.style.height = '100%';
        flash.style.background = 'rgba(139, 0, 0, 0.1)';
        flash.style.pointerEvents = 'none';
        flash.style.zIndex = '9998';
        document.body.appendChild(flash);
        
        setTimeout(() => {
            flash.style.opacity = '0';
            flash.style.transition = 'opacity 0.2s ease';
            setTimeout(() => flash.remove(), 200);
        }, 50);
    }
}, 5000);

