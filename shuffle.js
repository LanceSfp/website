// Shuffle Animation - Vanilla JavaScript version
(function() {
  'use strict';

  // Simple SplitText implementation for vanilla JS
  class SimpleSplitText {
    constructor(element, options = {}) {
      this.element = element;
      this.type = options.type || 'chars';
      this.chars = [];
      this.words = [];
      this.lines = [];
      
      if (this.type === 'chars') {
        this.splitIntoChars();
      }
    }

    splitIntoChars() {
      const text = this.element.textContent;
      const words = text.split(/\s+/);
      this.chars = [];
      this.words = [];
      
      // Get computed styles to preserve gradient
      const computedStyle = window.getComputedStyle(this.element);
      const gradientBackground = computedStyle.backgroundImage || '';
      const hasGradient = gradientBackground.includes('gradient') || this.element.classList.contains('gradient-text');

      words.forEach((word, wordIndex) => {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'shuffle-word';
        wordSpan.style.whiteSpace = 'nowrap';
        wordSpan.style.display = 'inline-block';
        
        const chars = word.split('');
        chars.forEach((char, charIndex) => {
          const charSpan = document.createElement('span');
          charSpan.className = 'shuffle-char gradient-text';
          charSpan.textContent = char;
          charSpan.style.display = 'inline-block';
          charSpan.style.verticalAlign = 'baseline';
          // Preserve gradient styling
          if (hasGradient) {
            charSpan.classList.add('gradient-text');
          }
          wordSpan.appendChild(charSpan);
          this.chars.push(charSpan);
        });

        this.words.push(wordSpan);
        if (wordIndex < words.length - 1) {
          const space = document.createElement('span');
          space.textContent = ' ';
          space.className = 'shuffle-char';
          space.style.display = 'inline-block';
          space.style.width = '0.25em';
          wordSpan.appendChild(space);
          this.chars.push(space);
        }
      });

      // Clear and rebuild
      this.element.innerHTML = '';
      this.words.forEach(word => this.element.appendChild(word));
    }

    revert() {
      if (this.element && this.chars.length > 0) {
        const text = this.chars.map(char => char.textContent).join('');
        this.element.textContent = text;
        this.chars = [];
        this.words = [];
      }
    }
  }

  function initShuffle(element, options = {}) {
    const defaults = {
      shuffleDirection: 'right',
      duration: 0.35,
      maxDelay: 0,
      ease: 'power3.out',
      threshold: 0.1,
      rootMargin: '-100px',
      shuffleTimes: 1,
      animationMode: 'evenodd',
      loop: false,
      loopDelay: 0,
      stagger: 0.03,
      scrambleCharset: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()',
      colorFrom: null,
      colorTo: null,
      triggerOnce: true,
      respectReducedMotion: true,
      triggerOnHover: true,
      onShuffleComplete: null
    };

    const opts = { ...defaults, ...options };

    if (!element || !gsap) {
      console.warn('Shuffle: Element or GSAP not available');
      return null;
    }

    if (opts.respectReducedMotion && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      opts.onShuffleComplete?.();
      return null;
    }

    let splitRef = null;
    let wrappersRef = [];
    let tlRef = null;
    let playingRef = false;
    let hoverHandlerRef = null;

    const scrollTriggerStart = (() => {
      const startPct = (1 - opts.threshold) * 100;
      const mm = /^(-?\d+(?:\.\d+)?)(px|em|rem|%)?$/.exec(opts.rootMargin || '');
      const mv = mm ? parseFloat(mm[1]) : 0;
      const mu = mm ? mm[2] || 'px' : 'px';
      const sign = mv === 0 ? '' : mv < 0 ? `-=${Math.abs(mv)}${mu}` : `+=${mv}${mu}`;
      return `top ${startPct}%${sign}`;
    })();

    const removeHover = () => {
      if (hoverHandlerRef && element) {
        element.removeEventListener('mouseenter', hoverHandlerRef);
        hoverHandlerRef = null;
      }
    };

    const teardown = () => {
      if (tlRef) {
        tlRef.kill();
        tlRef = null;
      }
      if (wrappersRef.length) {
        wrappersRef.forEach(wrap => {
          const inner = wrap.firstElementChild;
          const orig = inner?.querySelector('[data-orig="1"]');
          if (orig && wrap.parentNode) {
            wrap.parentNode.replaceChild(orig, wrap);
          }
        });
        wrappersRef = [];
      }
      try {
        splitRef?.revert();
      } catch (e) {
        // noop
      }
      splitRef = null;
      playingRef = false;
    };

    const build = () => {
      teardown();

      splitRef = new SimpleSplitText(element, {
        type: 'chars',
        charsClass: 'shuffle-char',
        wordsClass: 'shuffle-word'
      });

      const chars = splitRef.chars || [];
      console.log('Shuffle: Built', chars.length, 'characters');
      wrappersRef = [];

      const rolls = Math.max(1, Math.floor(opts.shuffleTimes));
      const rand = set => set.charAt(Math.floor(Math.random() * set.length)) || '';

      chars.forEach(ch => {
        const parent = ch.parentElement;
        if (!parent) return;

        const w = ch.getBoundingClientRect().width;
        if (!w) return;

        const wrap = document.createElement('span');
        Object.assign(wrap.style, {
          display: 'inline-block',
          overflow: 'hidden',
          width: w + 'px',
          verticalAlign: 'baseline',
          position: 'relative'
        });

        const inner = document.createElement('span');
        Object.assign(inner.style, {
          display: 'inline-block',
          whiteSpace: 'nowrap',
          willChange: 'transform',
          visibility: 'visible',
          opacity: '1'
        });

        parent.insertBefore(wrap, ch);
        wrap.appendChild(inner);

        const firstOrig = ch.cloneNode(true);
        // Preserve gradient class
        if (ch.classList.contains('gradient-text')) {
          firstOrig.classList.add('gradient-text');
        }
        Object.assign(firstOrig.style, {
          display: 'inline-block',
          width: w + 'px',
          textAlign: 'center',
          verticalAlign: 'baseline',
          visibility: 'visible',
          opacity: '1'
        });

        ch.setAttribute('data-orig', '1');
        // Ensure gradient class is on the character
        if (ch.parentElement?.classList.contains('gradient-text') || element.classList.contains('gradient-text')) {
          ch.classList.add('gradient-text');
        }
        Object.assign(ch.style, {
          display: 'inline-block',
          width: w + 'px',
          textAlign: 'center',
          verticalAlign: 'baseline',
          visibility: 'visible',
          opacity: '1'
        });

        inner.appendChild(firstOrig);
          for (let k = 0; k < rolls; k++) {
            const c = ch.cloneNode(true);
            if (opts.scrambleCharset) {
              c.textContent = rand(opts.scrambleCharset);
            }
            // Preserve gradient class
            if (ch.classList.contains('gradient-text')) {
              c.classList.add('gradient-text');
            }
            Object.assign(c.style, {
              display: 'inline-block',
              width: w + 'px',
              textAlign: 'center',
              verticalAlign: 'baseline'
            });
            inner.appendChild(c);
          }
        inner.appendChild(ch);

        const steps = rolls + 1;
        let startX = 0;
        let finalX = -steps * w;
        if (opts.shuffleDirection === 'right') {
          const firstCopy = inner.firstElementChild;
          const real = inner.lastElementChild;
          if (real) inner.insertBefore(real, inner.firstChild);
          if (firstCopy) inner.appendChild(firstCopy);
          startX = -steps * w;
          finalX = 0;
        }

        gsap.set(inner, { x: startX, force3D: true });
        if (opts.colorFrom) inner.style.color = opts.colorFrom;

        inner.setAttribute('data-final-x', String(finalX));
        inner.setAttribute('data-start-x', String(startX));

        wrappersRef.push(wrap);
      });
    };

    const inners = () => wrappersRef.map(w => w.firstElementChild).filter(Boolean);

    const randomizeScrambles = () => {
      if (!opts.scrambleCharset) return;
      wrappersRef.forEach(w => {
        const strip = w.firstElementChild;
        if (!strip) return;
        const kids = Array.from(strip.children);
        for (let i = 1; i < kids.length - 1; i++) {
          kids[i].textContent = opts.scrambleCharset.charAt(
            Math.floor(Math.random() * opts.scrambleCharset.length)
          );
        }
      });
    };

    const cleanupToStill = () => {
      // Don't cleanup - keep structure for hover re-trigger
      // Just ensure the final character is visible
      wrappersRef.forEach(w => {
        const strip = w.firstElementChild;
        if (!strip) return;
        const real = strip.querySelector('[data-orig="1"]');
        if (!real) return;
        // Ensure gradient is applied
        if (!real.classList.contains('gradient-text')) {
          real.classList.add('gradient-text');
        }
        // Ensure it's visible
        real.style.visibility = 'visible';
        real.style.opacity = '1';
      });
    };

    const play = () => {
      const strips = inners();
      if (!strips.length) {
        console.warn('Shuffle: No strips found, cannot play animation');
        return;
      }

      console.log('Shuffle: Starting animation with', strips.length, 'strips');
      playingRef = true;

      const tl = gsap.timeline({
        smoothChildTiming: true,
        repeat: opts.loop ? -1 : 0,
        repeatDelay: opts.loop ? opts.loopDelay : 0,
        onRepeat: () => {
          if (opts.scrambleCharset) randomizeScrambles();
          gsap.set(strips, {
            x: (i, t) => parseFloat(t.getAttribute('data-start-x') || '0')
          });
          opts.onShuffleComplete?.();
        },
        onComplete: () => {
          playingRef = false;
          if (!opts.loop) {
            // Ensure final characters are visible with gradient
            strips.forEach(strip => {
              const real = strip.querySelector('[data-orig="1"]');
              if (real) {
                if (!real.classList.contains('gradient-text')) {
                  real.classList.add('gradient-text');
                }
                real.style.visibility = 'visible';
                real.style.opacity = '1';
              }
            });
            cleanupToStill();
            if (opts.colorTo) {
              gsap.set(strips, { color: opts.colorTo });
            }
            opts.onShuffleComplete?.();
            // Re-arm hover after animation completes
            setTimeout(() => {
              armHover();
            }, 200);
          }
        }
      });

      const addTween = (targets, at) => {
        tl.to(
          targets,
          {
            x: (i, t) => parseFloat(t.getAttribute('data-final-x') || '0'),
            duration: opts.duration,
            ease: opts.ease,
            force3D: true,
            stagger: opts.animationMode === 'evenodd' ? opts.stagger : 0
          },
          at
        );
        if (opts.colorFrom && opts.colorTo) {
          tl.to(targets, { color: opts.colorTo, duration: opts.duration, ease: opts.ease }, at);
        }
      };

      if (opts.animationMode === 'evenodd') {
        const odd = strips.filter((_, i) => i % 2 === 1);
        const even = strips.filter((_, i) => i % 2 === 0);
        const oddTotal = opts.duration + Math.max(0, odd.length - 1) * opts.stagger;
        const evenStart = odd.length ? oddTotal * 0.7 : 0;
        if (odd.length) addTween(odd, 0);
        if (even.length) addTween(even, evenStart);
      } else {
        strips.forEach(strip => {
          const d = Math.random() * opts.maxDelay;
          tl.to(
            strip,
            {
              x: parseFloat(strip.getAttribute('data-final-x') || '0'),
              duration: opts.duration,
              ease: opts.ease,
              force3D: true
            },
            d
          );
          if (opts.colorFrom && opts.colorTo) {
            tl.fromTo(
              strip,
              { color: opts.colorFrom },
              { color: opts.colorTo, duration: opts.duration, ease: opts.ease },
              d
            );
          }
        });
      }

      tlRef = tl;
    };

    const armHover = () => {
      if (!opts.triggerOnHover || !element) return;
      removeHover();
      const handler = () => {
        if (playingRef) {
          return; // Don't trigger if already playing
        }
        // Small delay to prevent rapid re-triggering
        setTimeout(() => {
          if (!playingRef && element) {
            build();
            if (opts.scrambleCharset) randomizeScrambles();
            play();
          }
        }, 50);
      };
      hoverHandlerRef = handler;
      element.addEventListener('mouseenter', handler, { passive: true });
    };

    const create = () => {
      build();
      if (opts.scrambleCharset) randomizeScrambles();
      play();
      armHover();
    };

    // Register ScrollTrigger and trigger immediately if element is visible
    gsap.registerPlugin(ScrollTrigger);
    
    // Check if element is already in view and trigger immediately
    const rect = element.getBoundingClientRect();
    const isInView = rect.top < window.innerHeight && rect.bottom > 0;
    
    if (isInView) {
      // Element is visible, trigger immediately without waiting
      requestAnimationFrame(() => {
        create();
      });
      return () => {
        removeHover();
        teardown();
      };
    } else {
      // Set up ScrollTrigger for when it comes into view
      const st = ScrollTrigger.create({
        trigger: element,
        start: scrollTriggerStart,
        once: opts.triggerOnce,
        onEnter: create
      });

      return () => {
        st.kill();
        removeHover();
        teardown();
      };
    }
  }

  // Auto-initialize when DOM is ready
  function initShuffleOnLoad() {
    if (typeof gsap === 'undefined') {
      setTimeout(initShuffleOnLoad, 100);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const welcomeText = document.querySelector('.hero-title .gradient-text');
    if (welcomeText) {
      // Trigger animation immediately - don't wait for fonts
      const triggerAnimation = () => {
        // Check if element is visible
        const textRect = welcomeText.getBoundingClientRect();
        const isVisible = textRect.top < window.innerHeight && textRect.bottom > 0;
        
        if (isVisible) {
          // Element is already visible, trigger immediately
          console.log('Welcome text is visible, triggering shuffle animation...');
          window.Shuffle.init(welcomeText, {
            shuffleDirection: 'right',
            duration: 0.4,
            stagger: 0.03,
            shuffleTimes: 2,
            animationMode: 'evenodd',
            triggerOnce: false,
            triggerOnHover: true,
            threshold: 0.99,
            rootMargin: '100%',
            scrambleCharset: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
            respectReducedMotion: true,
            onShuffleComplete: () => {
              console.log('Shuffle animation complete');
            }
          });
        } else {
          // Set up ScrollTrigger for when it comes into view
          ScrollTrigger.create({
            trigger: welcomeText,
            start: 'top 90%',
            once: false,
            onEnter: () => {
              console.log('Welcome text entered view, triggering shuffle...');
              window.Shuffle.init(welcomeText, {
                shuffleDirection: 'right',
                duration: 0.4,
                stagger: 0.03,
                shuffleTimes: 2,
                animationMode: 'evenodd',
                triggerOnce: false,
                triggerOnHover: true,
                threshold: 0.99,
                rootMargin: '100%',
                scrambleCharset: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
              });
            }
          });
        }
      };
      
      // Trigger immediately with minimal delay
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          triggerAnimation();
        });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShuffleOnLoad);
  } else {
    initShuffleOnLoad();
  }

  // Export for manual use
  window.Shuffle = { init: initShuffle };
})();

