class InfiniteCarousel {
  constructor(carouselId) {
    console.log('Carousel constructor called with ID:', carouselId);
    this.carousel = document.getElementById(carouselId);

    if (!this.carousel) {
      console.error('Carousel element not found with ID:', carouselId);
      return;
    }

    console.log('Carousel element found:', this.carousel);
    this.cards = Array.from(this.carousel.children);
    console.log('Initial cards found:', this.cards.length);

    this.currentIndex = 0;
    this.isAnimating = false;
    this.loopEnabled = true;

    this.init();
  }

  init() {
    console.log('Initializing carousel...');
    try {
      if (this.loopEnabled) {
        this.setupInfiniteLoop();
      }
      this.setupEventListeners();
      this.updateCarousel();

      // Handle window resize
      window.addEventListener("resize", () => {
        this.updateCarousel();
      });

      console.log('Carousel initialized successfully');
    } catch (error) {
      console.error('Error initializing carousel:', error);
    }
  }

  setupInfiniteLoop() {
    console.log('Setting up infinite loop...');
    // Clone first few cards and append to end
    const cardsToClone = 2;
    for (let i = 0; i < cardsToClone; i++) {
      const clone = this.cards[i].cloneNode(true);
      this.carousel.appendChild(clone);
    }

    // Clone last few cards and prepend to beginning
    for (let i = this.cards.length - cardsToClone; i < this.cards.length; i++) {
      const clone = this.cards[i].cloneNode(true);
      this.carousel.insertBefore(clone, this.carousel.firstElementChild);
    }

    // Update cards array
    this.allCards = Array.from(this.carousel.children);
    this.totalCards = this.allCards.length;
    this.realCardsCount = this.cards.length;

    console.log('After cloning - Total cards:', this.totalCards, 'Real cards:', this.realCardsCount);

    // Set initial position to show first real card
    this.currentIndex = cardsToClone;
  }

  setupEventListeners() {
    console.log('Setting up event listeners...');
    // Arrow navigation
    const leftArrow = document.querySelector(".arrow.left");
    const rightArrow = document.querySelector(".arrow.right");

    console.log('Left arrow found:', !!leftArrow);
    console.log('Right arrow found:', !!rightArrow);

    if (leftArrow) {
      leftArrow.addEventListener("click", () => {
        console.log('Left arrow clicked');
        this.moveLeft();
      });
    }

    if (rightArrow) {
      rightArrow.addEventListener("click", () => {
        console.log('Right arrow clicked');
        this.moveRight();
      });
    }

    // Keyboard navigation
    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        console.log('Left arrow key pressed');
        this.moveLeft();
      } else if (e.key === "ArrowRight") {
        console.log('Right arrow key pressed');
        this.moveRight();
      }
    });

    // Card click functionality
    this.setupCardClickEvents();

    // Touch/swipe support
    this.setupTouchEvents();
  }

  setupCardClickEvents() {
    console.log('Setting up card click events...');
    console.log('Total cards to attach events to:', this.allCards.length);

    // Add click event listeners to all cards
    this.allCards.forEach((card, index) => {
      console.log('Attaching click event to card', index);

      card.addEventListener("click", (e) => {
        console.log('Card clicked:', index);
        e.preventDefault();
        e.stopPropagation();
        this.makeCardActive(index);
      });

      // Add cursor pointer style to indicate cards are clickable
      card.style.cursor = "pointer";

      // Add visual feedback for debugging
      card.addEventListener("mouseenter", () => {
        console.log('Mouse entered card:', index);
      });

      card.addEventListener("mousedown", () => {
        console.log('Mouse down on card:', index);
      });
    });
  }

  makeCardActive(clickedIndex) {
    console.log('makeCardActive called with index:', clickedIndex);
    if (this.isAnimating) {
      console.log('Animation in progress, ignoring click');
      return;
    }

    // Calculate the real card index (accounting for cloned cards)
    let realIndex = clickedIndex;
    let targetIndex = clickedIndex; // The index we want to animate to

    // If clicking on a cloned card, map it to the real card
    if (this.loopEnabled) {
      const cardsToClone = 2;
      if (clickedIndex < cardsToClone) {
        // Clicked on a cloned card at the beginning
        realIndex = this.realCardsCount - (cardsToClone - clickedIndex);
        // Map to the corresponding real card position
        targetIndex = cardsToClone + realIndex;
        console.log('Mapped cloned card at beginning:', clickedIndex, 'to real index:', realIndex, 'target index:', targetIndex);
      } else if (clickedIndex >= this.totalCards - cardsToClone) {
        // Clicked on a cloned card at the end
        realIndex = clickedIndex - (this.totalCards - cardsToClone);
        // Map to the corresponding real card position
        targetIndex = cardsToClone + realIndex;
        console.log('Mapped cloned card at end:', clickedIndex, 'to real index:', realIndex, 'target index:', targetIndex);
      } else {
        // Clicked on a real card
        realIndex = clickedIndex - cardsToClone;
        targetIndex = clickedIndex;
        console.log('Real card clicked:', clickedIndex, 'mapped to:', realIndex, 'target index:', targetIndex);
      }
    }

    // Update current index and animate to the clicked card
    this.isAnimating = true;
    this.currentIndex = targetIndex;
    console.log('Updated current index to:', this.currentIndex);

    this.carousel.style.transition = "transform 0.6s ease";
    this.updateCarousel();

    setTimeout(() => {
      this.isAnimating = false;
      console.log('Animation completed, isAnimating set to false');
    }, 600);
  }

  setupTouchEvents() {
    let startX = 0;
    let startY = 0;
    let endX = 0;
    let endY = 0;

    this.carousel.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    });

    this.carousel.addEventListener("touchend", (e) => {
      endX = e.changedTouches[0].clientX;
      endY = e.changedTouches[0].clientY;

      const deltaX = endX - startX;
      const deltaY = endY - startY;

      // Only process horizontal swipes
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
        if (deltaX > 0) {
          this.moveLeft();
        } else {
          this.moveRight();
        }
      }
    });
  }

  updateCarousel() {
    console.log('Updating carousel, current index:', this.currentIndex);

    if (!this.allCards || this.allCards.length === 0) {
      console.error('No cards available for carousel update');
      return;
    }

    // Ensure currentIndex is within bounds
    if (this.currentIndex < 0) {
      this.currentIndex = 0;
    }
    if (this.currentIndex >= this.allCards.length) {
      this.currentIndex = this.allCards.length - 1;
    }

    // For center-focused carousel, we need to position cards relative to the center
    const containerWidth = this.carousel.parentElement.offsetWidth;
    const cardStyle = window.getComputedStyle(this.allCards[0]);
    const marginLeft = parseFloat(cardStyle.marginLeft);
    const marginRight = parseFloat(cardStyle.marginRight);
    const cardWidth = this.allCards[0].offsetWidth + marginLeft + marginRight; // responsive margin gap

    // Calculate the center position of the container
    const centerPosition = containerWidth / 2;

    // Calculate how much to translate the carousel so the current card is centered
    const currentCardCenter = this.currentIndex * cardWidth + (this.allCards[this.currentIndex].offsetWidth / 2);
    let translateX = centerPosition - currentCardCenter;

    // Adjust for active card margin difference (active has margin 0 20px, others have responsive margins)
    const standardMargin = marginLeft + marginRight;
    const activeMargin = 40; // 20px left + 20px right
    const marginDiff = activeMargin - standardMargin;
    translateX -= marginDiff / 2; // shift left to center the active card



    console.log('Center position:', centerPosition, 'Current card center:', currentCardCenter, 'TranslateX:', translateX);
    this.carousel.style.transform = `translateX(${translateX}px)`;

    // Update card states
    this.allCards.forEach((card, i) => {
      const video = card.querySelector("video");
      const img = card.querySelector("img");

      card.classList.remove("active", "prev", "next");
      if (video) video.pause();

      if (i === this.currentIndex) {
        card.classList.add("active");
        if (video) {
          img.style.display = "none";
          video.style.display = "block";
          // Ensure video plays inline on iOS
          video.setAttribute('playsinline', '');
          video.play().catch(error => {
            console.warn('Error playing video:', error);
          });
        }
      } else {
        if (video) {
          video.style.display = "none";
          img.style.display = "block";
        }
      }

      if (i === this.currentIndex - 1) card.classList.add("prev");
      if (i === this.currentIndex + 1) card.classList.add("next");
    });
  }

  moveRight() {
    console.log('moveRight called');
    if (this.isAnimating) {
      console.log('Animation in progress, ignoring moveRight');
      return;
    }

    this.isAnimating = true;
    this.currentIndex++;

    this.carousel.style.transition = "transform 0.6s ease";
    this.updateCarousel();

    // Check if we've reached the cloned cards at the end
    if (this.loopEnabled && this.currentIndex >= this.totalCards - 2) {
      setTimeout(() => {
        // Jump back to first real card seamlessly
        this.currentIndex = 2; // Jump back to first real card
        this.carousel.style.transition = "none";
        this.updateCarousel();
        // Force reflow to ensure the position is applied
        this.carousel.offsetHeight;
        this.carousel.style.transition = "transform 0.6s ease";
        this.isAnimating = false;
      }, 600);
    } else {
      setTimeout(() => {
        this.isAnimating = false;
      }, 600);
    }
  }

  moveLeft() {
    console.log('moveLeft called');
    if (this.isAnimating) {
      console.log('Animation in progress, ignoring moveLeft');
      return;
    }

    this.isAnimating = true;
    this.currentIndex--;

    this.carousel.style.transition = "transform 0.6s ease";
    this.updateCarousel();

    // Check if we've reached the cloned cards at the beginning
    if (this.loopEnabled && this.currentIndex <= 1) {
      setTimeout(() => {
        // Jump back to last real card seamlessly
        this.currentIndex = this.totalCards - 3; // Jump back to last real card
        this.carousel.style.transition = "none";
        this.updateCarousel();
        // Force reflow to ensure the position is applied
        this.carousel.offsetHeight;
        this.carousel.style.transition = "transform 0.6s ease";
        this.isAnimating = false;
      }, 600);
    } else {
      setTimeout(() => {
        this.isAnimating = false;
      }, 600);
    }
  }
}

// Initialize the carousel when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  console.log('DOM Content Loaded, initializing carousel...');
  const quickHitsCarousel = new InfiniteCarousel("carousel");
});
