/**
 * Handle webgl interactions
 */
class WebglController {
  constructor(_experience) {
    this.experience = _experience;

    this.modelState = {
      slicingProgress: 0,
      isSpinning: false,
      positionProgress: 0,
    };

    this.setAnimations();
  }

  setAnimations() {
    //console.debug("WebglController: setAnimations");

    // ONLOAD ANIMATION
    this.loadTl = gsap
      .timeline({
        onComplete: this.setIntersectionObserver.bind(this),
        paused: true,
      })
      .add(() => {
        if (this.modelState.slicingProgress > 0)
          this.modelState.slicingProgress = 0;
      }, 0)
      .from(
        this.experience.camera.instance.position,
        {
          z: -5,
          duration: 4,
          ease: "power2.out",
        },
        0
      )
      .from(
        this.experience.camera.target,
        {
          y: 0,
          duration: 4,
          ease: "power2.out",
        },
        0
      );

    // DESKTOP POSITION OFFSET ON SCROLL-END
    this.positionTl = gsap
      .timeline({
        scrollTrigger: {
          id: "webglModelPosition",
          trigger: "#intro",
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            if (window.sizes.breakpoint === "desktop") {
              this.updateModelPosition(this.modelState.positionProgress);
            }
          },
        },
      })
      .fromTo(
        this.modelState,
        {
          positionProgress: 0,
        },
        {
          positionProgress: 1,
          duration: 0.15,
          ease: "none",
        },
        0.85
      );
  }

  animateIn() {
    //console.debug("WebglController: animateIn");
    this.loadTl.resume();
  }

  setIntersectionObserver() {
    //console.debug("WebglController: setIntersectionObserver");

    // Watch for canvas to be in view for enabling/disabling update loop
    const webglActive = (entry) => {
      if (entry[0].isIntersecting) {
        //console.warn("webgl: active");
        this.experience.preventUpdate = false;
      } else {
        //console.warn("webgl: inactive");
        this.experience.preventUpdate = true;
      }
    };
    this.intersectionObserver = new IntersectionObserver(webglActive);
    this.intersectionObserver.observe(this.experience.canvas);
  }

  updateModelSlicing(_progress) {
    if (!this.experience.ready) return;

    // slice only forward
    this.modelState.slicingProgress = Math.max(
      this.modelState.slicingProgress,
      _progress
    );

    // update slicing if not slicing completed
    if (this.modelState.slicingProgress <= 1) {
      this.experience.updateSlicing(this.modelState.slicingProgress);
    }
    // if slicing complete and not spinning spin
    if (this.modelState.slicingProgress === 1 && !this.modelState.isSpinning) {
      gsap.to(this.experience.world.model, {
        duration: 2,
        rotationSpeed: 0.005,
        ease: "power2.in",
      });
      // gsap.to(this.experience.world.model.model.rotation, {
      //   duration: 30,
      //   repeat: -1,
      //   y: () => {
      //     return this.experience.world.model.model.rotation.y - Math.PI * 2;
      //   },
      //   ease: "none",
      // });
      this.modelState.isSpinning = true;
    }
  }

  updateModelPosition(_progress) {
    if (!this.experience.ready) return;

    let offset = -1; // world position offset

    this.experience.world.model.group.position.x = _progress * offset;
    this.experience.world.model.group.position.z = _progress * offset;
  }
}

/**
 * Handle navigation
 */
class Nav {
  constructor() {
    this.el = document.getElementById("nav");

    this.menuEl = this.el.querySelector(".nav-menu");
    this.toggle = this.el.querySelector(".nav-menu-toggle");
    this.icon = this.el.querySelector(".nav-menu-toggle-icon");
    this.anchors = this.el.querySelectorAll("button.anchor");

    this.state = {
      collapsed: this.menuEl.getAttribute("data-collapsed") === "true",
    };

    this.addListeners();
  }

  openMenu() {
    this.menuEl.setAttribute("data-collapsed", "false");
    this.state.collapsed = false;

    gsap.to(this.icon, { rotate: 90, duration: 0.4, ease: "power2.out" });
  }
  closeMenu() {
    this.menuEl.setAttribute("data-collapsed", "true");
    this.state.collapsed = true;

    gsap.to(this.icon, { rotate: 0, duration: 0.4, ease: "power2.out" });
  }
  toggleMenu() {
    this.state.collapsed ? this.openMenu() : this.closeMenu();
  }

  addListeners() {
    this.toggle.addEventListener("click", (e) => {
      // e.preventDefault();
      if (window.sizes.breakpoint === "desktop") return;

      this.toggleMenu();
    });

    this.anchors.forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        if (window.sizes.breakpoint === "desktop") return;
        this.closeMenu();
      });
    });
  }
}

/**
 * Handle material cards
 */
class MaterialCard {
  constructor(_el) {
    this.el = _el;

    this.filters = this.el.getAttribute("data-filters").split(",");

    this.state = {
      descriptionVisible: undefined,
      // preventHover: false,
      // active: false,
    };
    this.state.descriptionVisible =
      this.el.getAttribute("data-description-visible") === "true"
        ? true
        : false;

    this.descriptionToggleEl = this.el.querySelector(".materials-item-toggle");

    this.addListeners();

    this.hideDescription();
  }

  setActive(_showDescription = false) {
    this.el.style.order = -1;
    this.el.style.opacity = 1;
    if (_showDescription) this.showDescription();
  }
  setUnactive() {
    this.el.style.order = 0;
    this.el.style.opacity = 0.1;
    this.hideDescription();
  }

  showDescription() {
    this.el.setAttribute("data-description-visible", "true");
    this.state.descriptionVisible = true;
  }
  hideDescription() {
    this.el.setAttribute("data-description-visible", "false");
    this.state.descriptionVisible = false;
  }
  toggleDescription() {
    this.state.descriptionVisible
      ? this.hideDescription()
      : this.showDescription();
  }

  addListeners() {
    this.el.addEventListener(
      "click",
      // this.toggleDescription.bind(this)
      () => {
        if (this.state.descriptionVisible) {
          this.hideDescription();
          // this.state.preventHover = false;
        } else {
          this.showDescription();
          // this.state.preventHover = true;
        }
      }
    );
    /*
    this.descriptionToggleEl.addEventListener(
      "click",
      // this.toggleDescription.bind(this)
      () => {
        if (this.state.descriptionVisible) {
          this.hideDescription();
          this.state.preventHover = false;
        } else {
          this.showDescription();
          this.state.preventHover = true;
        }
      }
    );
    this.el.addEventListener("mouseover", () => {
      if (this.state.preventHover) return;
      if (!this.state.descriptionVisible) {
        this.showDescription();
      }
    });
    this.el.addEventListener("mouseout", () => {
      if (this.state.preventHover) return;
      if (this.state.descriptionVisible) {
        this.hideDescription();
      }
    });
    */
  }
}

/**
 * Handle materials filters
 */
class MaterialsExplorer {
  constructor(_filters, _items) {
    this.filtersEls = _filters;
    this.itemsEls = _items;

    this.activeFilters = [];

    this.materials = [];

    for (let itemEl of this.itemsEls) {
      this.materials.push(new MaterialCard(itemEl));
    }

    this.addListeners();
  }

  addListeners() {
    for (let filter of this.filtersEls) {
      filter.addEventListener("click", () => this.onClick(filter));
    }
  }

  onClick(_filter) {
    //console.debug("onClick", _filter);

    // MULTIPLE FILTERS SELECTION
    /*
    let filterID = _filter.getAttribute("data-filter-id");
    //check if filter is already active
    if (this.activeFilters.includes(filterID)) {
      // remove filter if already active
      this.removeFilter(filterID);
    } else {
      // add filter
      this.addFilter(filterID);
    }
    this.update();
    */

    // ONE FILTER AT TIME
    let filterID = _filter.getAttribute("data-filter-id");
    if (this.activeFilters.includes(filterID)) {
      // this.removeFilter(filterID);
      this.activeFilters = [];
    } else {
      this.activeFilters = [filterID];
    }
    this.update();
  }

  update() {
    //console.debug("update", this.activeFilters);

    // UPDATE ITEMS
    for (let material of this.materials) {
      //check if one of the filters is active
      if (this.activeFilters.length > 0) {
        // compare itemFilters with activeFilters

        /*
        // EXCLUSIVE SELECTION
        // TODO: RESET BUTTON
        //if all of activeFilters are in itemFilters, highlight item
        if (
          this.activeFilters.every((filter) =>
            material.filters.includes(filter)
          )
        ) {
          material.setActive();
        } else {
          material.setUnactive();
        }
          */

        // INCLUSIVE SELECTION
        // if itemFilter is in activeFilters, highlight item
        if (
          material.filters.some((filter) => this.activeFilters.includes(filter))
        ) {
          material.setActive(true);
        } else {
          material.setUnactive();
        }
      } else {
        material.setActive();
        material.hideDescription();
      }
    }

    // // UPDATE ITEMS
    // for (let item of this.itemsEls) {
    //   let itemFilters = item.getAttribute("data-filters").split(",");

    //   //check if one of the filters is active
    //   if (this.activeFilters.length > 0) {
    //     // compare itemFilters with activeFilters

    //     /*
    //     // EXCLUSIVE SELECTION
    //     // TODO: RESET BUTTON
    //     //if all of activeFilters are in itemFilters, highlight item
    //     if (
    //       this.activeFilters.every((filter) => itemFilters.includes(filter))
    //     ) {
    //       this.setActiveItem(item);
    //     } else {
    //       this.setUnactiveItem(item);
    //     }
    //       */

    //     // INCLUSIVE SELECTION
    //     // if itemFilter is in activeFilters, highlight item
    //     if (itemFilters.some((filter) => this.activeFilters.includes(filter))) {
    //       this.setActiveItem(item);
    //     } else {
    //       this.setUnactiveItem(item);
    //     }
    //   } else {
    //     this.setActiveItem(item);
    //   }
    // }

    // UPDATE TRIGGERS
    for (let filter of this.filtersEls) {
      let filterID = filter.getAttribute("data-filter-id");

      if (this.activeFilters.length > 0) {
        if (this.activeFilters.includes(filterID)) {
          filter.classList.remove("unactive");
        } else {
          filter.classList.add("unactive");
        }
      } else {
        filter.classList.remove("unactive");
      }
    }
  }

  addFilter(_filterID) {
    this.activeFilters.push(_filterID);
  }
  removeFilter(_filterID) {
    this.activeFilters.splice(this.activeFilters.indexOf(_filterID), 1);
  }
}
