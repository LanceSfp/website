document.addEventListener('DOMContentLoaded', () => {
    // 1. Create and inject the overlay if it doesn't exist
    let overlay = document.getElementById('page-transition-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'page-transition-overlay';
        document.body.appendChild(overlay);
    }

    // 2. Fade In (Page Enter)
    // Small delay to ensure the browser has rendered the black overlay initially
    requestAnimationFrame(() => {
        // Remove the overlay opacity to reveal the page
        overlay.style.opacity = '0';

        // After transition, we can be sure interaction is enabled (handled by CSS pointer-events: none)
    });

    // 3. Handle Navigation (Page Exit)
    document.addEventListener('click', (e) => {
        // Find closest anchor tag
        const link = e.target.closest('a');

        // Ignore if no link, or if it has target="_blank", or if it's a hash link on the same page
        if (!link || link.target === '_blank' || (link.getAttribute('href') || '').startsWith('#')) {
            return;
        }

        // Get the href
        const href = link.href;

        // Ignore if it's a javascript: link or empty
        if (!href || href.startsWith('javascript:') || href === window.location.href) {
            return;
        }

        // Prevent default navigation
        e.preventDefault();

        // Add class to body to indicate transitioning (optional, for CSS cursors etc)
        document.body.classList.add('is-transitioning');

        // Fade Out (Page Exit)
        overlay.style.opacity = '1';

        // Wait for animation to finish then navigate
        setTimeout(() => {
            window.location.href = href;
        }, 500); // 500ms matches the CSS transition time
    });

    // 4. Handle Browser Back/Forward Cache
    // If the user navigates back to this page from the BFCache, ensure the overlay is removed
    window.addEventListener('pageshow', (e) => {
        if (e.persisted) {
            overlay.style.opacity = '0';
            document.body.classList.remove('is-transitioning');
        }
    });
});
