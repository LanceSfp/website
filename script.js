// Smooth scroll behavior enhancement
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80; // Account for fixed navbar
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Navbar scroll effect
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 4px 6px -1px rgb(0 0 0 / 0.5), 0 2px 4px -2px rgb(0 0 0 / 0.4)';
    } else {
        navbar.style.boxShadow = 'none';
    }
    
    lastScroll = currentScroll;
});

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

// Observe project cards only (not hero-content)
document.querySelectorAll('.project-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});

// Ensure hero-content stays centered after any layout changes
const heroContent = document.querySelector('.hero-content');
if (heroContent) {
    // Lock the centering using absolute positioning
    heroContent.style.position = 'absolute';
    heroContent.style.top = '50%';
    heroContent.style.left = '50%';
    heroContent.style.transform = 'translate(-50%, -50%) translateZ(0)';
    heroContent.style.margin = '0';
    
    // Watch for any style changes that might affect centering
    const styleObserver = new MutationObserver(() => {
        // Ensure transform stays correct
        if (!heroContent.style.transform.includes('translate(-50%, -50%)')) {
            heroContent.style.transform = 'translate(-50%, -50%) translateZ(0)';
        }
        // Ensure position stays absolute
        if (heroContent.style.position !== 'absolute') {
            heroContent.style.position = 'absolute';
        }
        // Ensure top and left stay at 50%
        if (heroContent.style.top !== '50%') {
            heroContent.style.top = '50%';
        }
        if (heroContent.style.left !== '50%') {
            heroContent.style.left = '50%';
        }
    });
    
    styleObserver.observe(heroContent, {
        attributes: true,
        attributeFilter: ['style']
    });
    
    // Also watch for class changes that might affect positioning
    const classObserver = new MutationObserver(() => {
        heroContent.style.position = 'absolute';
        heroContent.style.top = '50%';
        heroContent.style.left = '50%';
        heroContent.style.transform = 'translate(-50%, -50%) translateZ(0)';
    });
    
    classObserver.observe(heroContent, {
        attributes: true,
        attributeFilter: ['class']
    });
}


