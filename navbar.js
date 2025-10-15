// Wrap the entire code inside a function to be called after DOM is ready
function initNavbarScroll() {
  // Get DOM elements
  const navbar = document.getElementById("navbar");
  const videoSection = document.getElementById("videoSection");
  const logo1 = document.getElementById("logo1");
  const logo2 = document.getElementById("logo2");

  if (!navbar || !videoSection || !logo1 || !logo2) {
    console.warn("Navbar or related elements not found in DOM.");
    return;
  }

  // Navbar scroll effect
  function handleScroll() {
    const videoSectionTop = videoSection.offsetTop;
    const scrollPosition = window.scrollY;

    // Add 'scrolled' class when reaching the video section
    if (scrollPosition >= videoSectionTop) {
      navbar.classList.add("scrolled");
      // Switch to logo2
      logo1.classList.add("hidden");
      logo2.classList.remove("hidden");
    } else {
      navbar.classList.remove("scrolled");
      // Switch to logo1
      logo1.classList.remove("hidden");
      logo2.classList.add("hidden");
    }
  }

  window.addEventListener('scroll', handleScroll);

  // Call once to set initial state
  handleScroll();
}

// Listen for a custom event to initialize navbar scroll after navbar HTML is loaded
window.addEventListener('navbarLoaded', () => {
  initNavbarScroll();
});
