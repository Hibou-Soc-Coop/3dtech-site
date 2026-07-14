//console.debug("sections.js ");

/**
 * Page Sections
 */
class Section {
  constructor(_elId) {
    this.id = _elId;
    this.el = document.getElementById(_elId);
    this.scrollAnimationProgress = 0;
  }
  init() {
    //console.debug(this.id, ": init");
    return;
  }
  setScrollAnimation() {
    //console.debug(this.id, ": setScrollAnimation");
    return;
  }
  onResize() {
    //console.debug(this.id, ": onResize");
    return;
  }
}

// HERO
class HeroSection extends Section {
  constructor(_elId) {
    super(_elId);

    this.model = {
      slicingProgress: 0,
      isSpinning: false,
    };
  }

  init() {
    super.init();

    this.setLoadAnimation();
    this.setScrollAnimation();
  }

  setLoadAnimation() {
    //console.debug(this.id, ": setLoadAnimation");

    // dom refs
    let title = this.el.querySelector("h1");
    let subBox = this.el.querySelector(".hero-text-sub");
    let sub = subBox.querySelector("p");
    let c2aBox = this.el.querySelector(".hero-c2a");

    // set for animation
    gsap.set(c2aBox, { overflowY: "clip" });

    let titleTextAnimation = new TextAnimation(title);
    titleTextAnimation.setForAnimation();

    let subTextAnimation = new TextAnimation(sub);
    subTextAnimation.setForAnimation();

    // c2a icon loop
    let c2aLoopTl = gsap
      .timeline({
        repeat: -1,
        // repeatDelay: 1,
        paused: true,
      })
      .from(
        ".hero-c2a-icon",
        {
          y: "-100%",
          duration: 0.6,
          ease: "power2.out",
        },
        0
      )
      .to(
        ".hero-c2a-icon",
        {
          y: "100%",
          duration: 0.6,
          ease: "power2.in",
        },
        2
      );

    // load timeline
    this.loadTl = gsap
      .timeline({
        paused: true,
      })
      .add(async () => {
        await titleTextAnimation.in("title");
        subTextAnimation.in("paragraph");
      }, 0)
      .add(() => {
        c2aLoopTl.resume();
      }, 2);
  }

  animateIn() {
    this.loadTl.resume();
  }

  setScrollAnimation() {
    super.setScrollAnimation();

    this.scrollTl = gsap
      .timeline({
        scrollTrigger: {
          id: "hero",
          trigger: this.el,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            if (window.webglController)
              window.webglController.updateModelSlicing(self.progress);
          },
        },
      })
      .to(
        this,
        {
          scrollAnimationProgress: 1,
          duration: 1,
        },
        0
      );
  }
}

// SOLUTIONS
class SolutionsSection extends Section {
  constructor(_elId) {
    super(_elId);
  }
  init() {
    super.init();
    this.setScrollAnimation();
  }
  setScrollAnimation() {
    let items = this.el.querySelectorAll(".solutions-item");

    super.setScrollAnimation();

    const setMasterScrollTimeline = (() => {
      //console.debug(this.id, ": setMasterScrollTimeline");

      // dom refs
      let title = this.el.querySelector("h1");
      let subBox = this.el.querySelector(".solutions-foot");
      let sub = subBox.querySelector("p");

      // set for animation
      let titleTextAnimation = new TextAnimation(title);
      let subTextAnimation = new TextAnimation(sub);
      titleTextAnimation.setForAnimation();
      subTextAnimation.setForAnimation();

      gsap.set(items, { opacity: 0 });

      // master scoll tl
      this.scrollTl = gsap
        .timeline({
          scrollTrigger: {
            id: "solutions",
            trigger: this.el,
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
            // onUpdate: (self) => {
            //   if (window.sizes.breakpoint === "desktop") {
            //     window.webglController.updateModelPosition(
            //       this.modelPositionProgress
            //     );
            //   }
            // },
          },
        })
        .to(
          this,
          {
            scrollAnimationProgress: 1,
            duration: 1,
          },
          0
        )
        .add(async () => {
          titleTextAnimation.in("title");
          await sleep(600);
          // itemsAppearTl.resume();
          gsap.to(items, {
            opacity: 1,
            duration: 0.4,
            stagger: 0.2,
            ease: "none",
          });
        }, 0.1)
        .add(() => {
          subTextAnimation.in("paragraph");
        }, 0.9);
    })();

    const setInnerScrollTimeline = (() => {
      //console.debug(this.id, ": setInnerScrollTimeline");

      this.innerScrollAnimationProgress = 0;

      const setActiveItem = (_index) => {
        for (let item of items) {
          item.classList.remove("focus");
          item.querySelector(".corners").classList.remove("focus");
        }

        items[_index].classList.add("focus");
        items[_index].querySelector(".corners").classList.add("focus");
      };

      setActiveItem(0);

      this.innerScrollTl = gsap
        .timeline({
          scrollTrigger: {
            id: "solutions-inner",
            trigger: this.el.querySelector(".solutions-items"),
            start: "top center",
            end: "bottom center",
            scrub: true,
          },
        })
        .to(
          this,
          {
            innerScrollAnimationProgress: 1,
            duration: 5,
          },
          0
        )
        .add(() => {
          if (window.smoothScroll.direction > 0) {
            setActiveItem(0);
          }
        }, 1)
        .add(() => {
          if (window.smoothScroll.direction > 0) {
            setActiveItem(1);
          } else {
            setActiveItem(0);
          }
        }, 2)
        .add(() => {
          if (window.smoothScroll.direction > 0) {
            setActiveItem(2);
          } else {
            setActiveItem(1);
          }
        }, 3);
    })();
  }
}

// TECHNOLOGY
class TechnologySection extends Section {
  constructor(_elId) {
    super(_elId);
  }

  init() {
    super.init();
    this.setScrollAnimation();
  }

  setScrollAnimation() {
    super.setScrollAnimation();

    const setMasterScrollTimeline = (() => {
      //console.debug(this.id, ": setMasterScrollTimeline");

      let title = this.el.querySelector("h2");
      let subBox = this.el.querySelector(".section-head-sticky");
      let sub = subBox.querySelector("p");

      let titleTextAnimation = new TextAnimation(title);
      let subTextAnimation = new TextAnimation(sub);

      titleTextAnimation.setForAnimation();
      subTextAnimation.setForAnimation();

      gsap.set(".technology-item", { opacity: 0 });

      this.scrollTl = gsap
        .timeline({
          scrollTrigger: {
            id: "technology",
            trigger: this.el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        })
        .to(
          this,
          {
            scrollAnimationProgress: 1,
            duration: 1,
          },
          0
        )
        .add(async () => {
          titleTextAnimation.in("title");
          await sleep(600);
          subTextAnimation.in("paragraph");
          gsap.to(".technology-item", {
            opacity: 1,
            duration: 0.4,
            stagger: 0.2,
            ease: "none",
          });
        }, 0);
    })();

    const setInnerScrollTimeline = (() => {
      //console.debug(this.id, ": setInnerScrollTimeline");

      this.innerScrollAnimationProgress = 0;

      let items = this.el.querySelectorAll(".technology-item");

      const setActiveItem = (_index) => {
        for (let item of items) {
          item.classList.remove("focus");
          item.querySelector(".corners").classList.remove("focus");
        }

        items[_index].classList.add("focus");
        items[_index].querySelector(".corners").classList.add("focus");
      };

      this.innerScrollTl = gsap
        .timeline({
          scrollTrigger: {
            id: "technology-inner",
            trigger: this.el.querySelector(".container"),
            start: "top center",
            end: "bottom center",
            scrub: true,
          },
        })
        .to(
          this,
          {
            innerScrollAnimationProgress: 1,
            duration: 3,
          },
          0
        )
        .add(() => {
          if (window.smoothScroll.direction > 0) {
            setActiveItem(0);
          }
        }, 0)
        .add(() => {
          // if (window.smoothScroll.direction > 0) {
          //   setActiveItem(0);
          // }
        }, 1)
        .add(() => {
          if (window.smoothScroll.direction > 0) {
            setActiveItem(1);
          } else {
            setActiveItem(0);
          }
        }, 2);
    })();
  }
}

// MATERIALS
class MaterialsSection extends Section {
  constructor(_elId) {
    super(_elId);
  }
  init() {
    super.init();

    let filters = this.el.querySelectorAll(".filter");
    let items = this.el.querySelectorAll(".materials-item");

    this.explorer = new MaterialsExplorer(filters, items);

    this.setScrollAnimation();
  }

  setScrollAnimation() {
    super.setScrollAnimation();

    const setMasterScrollTimeline = (() => {
      //console.debug(this.id, ": setMasterScrollTimeline");

      gsap.set([".materials-filters", ".materials-item"], { opacity: 0 });

      this.scrollTl = gsap
        .timeline({
          scrollTrigger: {
            id: "materials",
            trigger: this.el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        })
        .to(
          this,
          {
            scrollAnimationProgress: 1,
            duration: 1,
          },
          0
        )
        .add(async () => {
          gsap.to(".materials-filters", {
            opacity: 1,
            duration: 0.6,
            ease: "none",
          });
          gsap.to(".materials-item", {
            delay: 0.4,
            opacity: 1,
            duration: 0.4,
            stagger: 0.1,
            ease: "none",
          });
        }, 0);
    })();
  }
}

// ADVANTAGES
class AdvantagesSection extends Section {
  constructor(_elId) {
    super(_elId);
  }
  init() {
    super.init();
    this.setScrollAnimation();
  }
  setScrollAnimation() {
    super.setScrollAnimation();

    const setMasterScrollTimeline = (() => {
      //console.debug(this.id, ": setMasterScrollTimeline");

      let title = this.el.querySelector("h1");
      let subBox = this.el.querySelector(".section-head-sticky");
      let sub = subBox.querySelector("p");

      let titleTextAnimation = new TextAnimation(title);
      let subTextAnimation = new TextAnimation(sub);

      titleTextAnimation.setForAnimation();
      subTextAnimation.setForAnimation();

      gsap.set(".advantages-item", { opacity: 0 });

      this.scrollTl = gsap
        .timeline({
          scrollTrigger: {
            id: "advantages",
            trigger: this.el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        })
        .to(
          this,
          {
            scrollAnimationProgress: 1,
            duration: 1,
          },
          0
        )
        .add(async () => {
          titleTextAnimation.in("title");
          await sleep(600);
          subTextAnimation.in("paragraph");
          gsap.to(".advantages-item", {
            opacity: 1,
            duration: 0.3,
            stagger: 0.2,
            ease: "none",
          });
        }, 0);
    })();
  }
}

// FOOTER
class FooterSection extends Section {
  constructor(_elId) {
    super(_elId);
  }
  init() {
    super.init();
    this.setScrollAnimation();
  }

  setScrollAnimation() {
    super.setScrollAnimation();

    const setMasterScrollTimeline = (() => {
      //console.debug(this.id, ": setMasterScrollTimeline");

      let title = this.el.querySelector("h1");

      let titleTextAnimation = new TextAnimation(title);
      titleTextAnimation.setForAnimation();

      gsap.set([".footer-contact-item", ".footer-badges", ".footer-policy"], {
        opacity: 0,
      });

      this.scrollTl = gsap
        .timeline({
          scrollTrigger: {
            id: "footer",
            trigger: this.el,
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
          },
        })
        .to(
          this,
          {
            scrollAnimationProgress: 1,
            duration: 1,
          },
          0
        )
        .from(
          ".footer-logo-embed",
          {
            y: "0%",
            duration: 1,
            ease: "ease.out",
          },
          0
        )
        .add(async () => {
          titleTextAnimation.in("title");
          await sleep(600);
          gsap.to(".footer-contact-item", {
            opacity: 1,
            duration: 0.3,
            ease: "none",
            stagger: 0.2,
          });
          gsap.to(".footer-badges", {
            opacity: 1,
            duration: 0.3,
            ease: "none",
            stagger: 0.2,
            delay: 0.6,
          });
          gsap.to(".footer-policy", {
            opacity: 1,
            duration: 0.3,
            ease: "none",
            delay: 0.6,
          });
        }, 0);
      // .from(
      //   items,
      //   {
      //     opacity: 0,
      //     duration: 0.3,
      //     ease: "none",
      //     stagger: 0.2,
      //     delay: 0.3,
      //   },
      //   0
      // );
    })();
  }
}
