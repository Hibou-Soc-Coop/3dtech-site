//console.debug("main.js");

class Experience {
  constructor() {
    this.pageEl = document.getElementById("page");

    this.debug = window.location.hash === "#debug";

    this.sections = {};

    window.addEventListener("load", () => {
      //console.debug("window: load");
      this.onLoad();
    });
  }

  async onLoad() {
    //console.debug("experience: onLoad");

    window.sizes = new Sizes();
    window.deviceInfo = new DeviceInfo();
    window.smoothScroll = new SmoothScroll();

    window.webglController = new WebglController(window.webglExperience);

    if (this.debug) {
      ScrollTrigger.defaults({
        markers: true,
      });
    }

    this.nav = new Nav();

    this.setSections();
    this.addListeners();

    //console.debug("experience: onLoad: awaiting webglReady");
    await window.webglExperience.ready;
    window.smoothScroll.resetScrollPosition();

    this.start();
  }

  async start() {
    //console.debug("experience: start");

    gsap.to(".loading-label", {
      opacity: 0,
      duration: 0.8,
      ease: "none",
    });

    gsap.to("#loading", {
      bottom: "100%",
      y: "-100%",
      duration: 1.6,
      ease: "power3.in",
      onComplete: () => {
        document.getElementById("loading").remove();
      },
    });

    window.webglController.animateIn();
    await sleep(1000);
    this.sections.hero.animateIn();
  }

  setSections() {
    //console.debug("experience: setSections");

    this.sections.hero = new HeroSection("hero");
    this.sections.solutions = new SolutionsSection("solutions");
    this.sections.technology = new TechnologySection("technology");
    this.sections.materials = new MaterialsSection("materials");
    this.sections.advantages = new AdvantagesSection("advantages");
    this.sections.footer = new FooterSection("footer");

    for (let section of Object.values(this.sections)) {
      section.init();
    }
  }

  addListeners() {
    //console.debug("experience: addListeners");

    const setAnchors = (() => {
      let anchorItems = document.querySelectorAll("[data-anchor]");
      for (let item of anchorItems) {
        let destinationId = item.getAttribute("data-anchor");
        let destination = document.getElementById(destinationId);

        item.addEventListener("click", () => {
          window.smoothScroll.lenis.scrollTo(destination, { duration: 2.5 });
        });
      }
    })();

    // WINDOW RESIZE
    const onWindowResize = () => {
      //console.debug("onWindowResize");

      window.sizes.update();
      window.deviceInfo.update();

      for (let section of Object.values(this.sections)) {
        section.onResize();
      }
      ScrollTrigger.refresh(true);
    };
    const handleWindowResize = debounce(onWindowResize, 25);
    window.addEventListener("resize", handleWindowResize);

    // PAGE RESIZE
    const onPageResize = () => {
      //console.debug("pageEl: resize");

      window.smoothScroll.lenis.resize();
      ScrollTrigger.refresh(true);
    };
    const handlePageResize = debounce(onPageResize, 25);
    new ResizeObserver(handlePageResize).observe(this.pageEl);

    // RESET SCROLL BEFORE UNLOAD
    window.addEventListener("beforeunload", (e) => {
      // //console.debug("experience: beforeunload");
      this.pageEl.style.opacity = 0;
      window.smoothScroll.resetScrollPosition();
    });
  }
}

window.experience = new Experience();
