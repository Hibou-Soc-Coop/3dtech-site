//console.debug("utilsss.js");

/**
 * Used to wait in async functions
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Used to make sure a function is only called once per interval
 */
function debounce(callback, wait) {
  let timeoutId = null;
  return (...args) => {
    window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => {
      callback(...args);
    }, wait);
  };
}

/**
 * Used to keep track of page sizes
 */
class Sizes {
  constructor() {
    this.update();
  }

  update() {
    this.breakpoint = this.getWebflowBreakpoint();

    this.width = window.innerWidth; // page width
    this.heigth = window.innerHeight; // page width

    this.em = parseFloat(window.getComputedStyle(document.body).fontSize); //em size in px

    //console.debug(this);
  }

  getWebflowBreakpoint() {
    if (window.matchMedia("(max-width: 479px)").matches) {
      return "mobile";
    } else if (window.matchMedia("(max-width: 767px)").matches) {
      return "mobile-landscape";
    } else if (window.matchMedia("(max-width: 991px)").matches) {
      return "tablet";
    } else if (window.matchMedia("(min-width: 992px)").matches) {
      return "desktop";
    }
  }
}

/**
 * Used to keep track of device info
 */
class DeviceInfo {
  constructor() {
    this.isTouch = undefined;
    this.hasPointer = undefined;
    this.isReducedMotion = undefined;

    this.update();
  }

  update() {
    this.isTouch = window.matchMedia("(pointer: coarse)").matches;
    this.hasPointer = window.matchMedia("(pointer: fine)").matches;

    // check if user prefers reduced motion
    this.isReducedMotion =
      window.matchMedia(`(prefers-reduced-motion: reduce)`) === true ||
      window.matchMedia(`(prefers-reduced-motion: reduce)`).matches === true;

    //console.debug("deviceInfo: updated", this);
  }
}

/**
 * Used to initialize Lenis for smooth scrolling
 */
class SmoothScroll {
  constructor() {
    this.lenis = new Lenis({
      lerp: 0.1,
      syncTouch: true,
    });

    this.direction = 0;
    this.velocity = 0;

    this.init();
  }
  init() {
    this.lenis.on("scroll", (e) => {
      ScrollTrigger.update();

      this.direction = e.direction;
      this.velocity = e.velocity;
    });
    // Add Lenis's requestAnimationFrame (raf) method to GSAP's ticker to ensures Lenis's smooth scroll animation updates on each GSAP tick
    gsap.ticker.add((time) => {
      this.lenis.raf(time * 1000);
    });
    // Disable lag smoothing in GSAP to prevent any delay in scroll animations
    gsap.ticker.lagSmoothing(0);

    this.lenis.scrollTo(0, { immediate: true, force: true });
  }
  disableScroll() {
    this.lenis.stop();
  }
  enableScroll() {
    this.lenis.start();
  }
  resetScrollPosition() {
    //console.warn("smoothScroll: resetScrollPosition");
    this.lenis.scrollTo(0, { immediate: true, force: true });
  }
}

/**
 * Used to animate text
 */
class TextAnimation {
  // https://github.com/lukePeavey/SplitType

  #defParams = {
    lines: {
      set: {
        overflowY: "clip",
      },
      to: {
        y: "100%",
        ease: "power2.out",
      },
    },
    words: {
      set: {
        y: "-100%",
      },
      to: {
        y: "0%",
        ease: "power2.out",
      },
    },
    timing: {
      fallback: {
        duration: 0.5,
        stagger: 0.25,
      },
      title: {
        duration: 0.6,
        stagger: 0.3,
      },
      paragraph: {
        duration: 0.4,
        stagger: 0.2,
      },
    },
  };

  alreadyAnimated = false;

  constructor(domElement, params) {
    this.el = domElement;
    this.params = params || this.#defParams;

    this.el.style.fontKerning = "none";

    this.splitted = new SplitType(this.el, {
      types: "lines, words",
      // absolute: true,
    });
  }

  setForAnimation() {
    for (let i = 0; i < this.splitted.lines.length; i++) {
      gsap.set(this.splitted.lines[i], {
        ...this.params.lines.set,
      });

      gsap.set(this.splitted.lines[i].children, {
        ...this.params.words.set,
      });
    }
  }

  async in(_variant = "fallback") {
    if (this.alreadyAnimated) return;

    // set a promise to resolve when animation is completed
    let completed = null;
    const promise = new Promise((resolve, reject) => {
      completed = resolve;
    });

    // animation timeline
    let masterTl = gsap.timeline({
      onComplete: () => {
        completed();
      },
    });

    // add each line to timeline
    for (let i = 0; i < this.splitted.lines.length; i++) {
      let tl = gsap
        .timeline()
        .to(
          this.splitted.lines[i].children,
          {
            ...this.params.words.to,
            duration: this.params.timing[_variant].duration,
          },
          0
        )
        .from(
          this.splitted.lines[i],
          {
            ...this.params.lines.to,
            duration: this.params.timing[_variant].duration,
          },
          0
        );
      masterTl.add(tl, this.params.timing[_variant].stagger * i);
    }

    // wait until animation is completed
    await promise;

    // restore original state
    this.revert();
    return;
  }

  revert() {
    this.alreadyAnimated = true;
    this.splitted.revert();
  }
}
