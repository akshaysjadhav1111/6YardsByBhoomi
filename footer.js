document.addEventListener("DOMContentLoaded", function () {
  // Animate elements on page load
  if (typeof gsap !== "undefined") {
    gsap.from(".footer__section", {
      duration: 1,
      y: 30,
      opacity: 0,
      stagger: 0.2,
      ease: "power3.out",
      delay: 0.5,
    });
  }

  // Show or hide the back to top button when scrolling
  window.addEventListener("scroll", function () {
    const btn = document.getElementById("backToTopBtn");
    if (window.scrollY > 300) {
      btn.style.display = "flex";
    } else {
      btn.style.display = "none";
    }
  });

  // Scroll to top function
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Make scrollToTop function globally available
  window.scrollToTop = scrollToTop;

  // Add smooth scrolling for all anchor links
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();

      const targetId = this.getAttribute("href");
      const targetSection = document.querySelector(targetId);

      if (targetSection) {
        targetSection.scrollIntoView({
          behavior: "smooth",
        });
      }
    });
  });
});
