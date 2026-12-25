(function () {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!window.AOS || reducedMotion.matches) return;

  // Animate sections as a whole so nested controls retain their own hover styles.
  const sections = document.querySelectorAll(
    ".home-section, .post:not(.about-page) > article > .publications, .post:not(.about-page) .project-grid, .experience-timeline"
  );
  if (!sections.length) return;

  function revealAll() {
    sections.forEach((section) => {
      section.removeAttribute("data-aos");
      section.classList.remove("content-reveal", "aos-init", "aos-animate");
    });
  }

  try {
    // Only opt into hidden states once the library is available.
    sections.forEach((section) => {
      section.classList.add("content-reveal");
      section.setAttribute("data-aos", "fade-up");
    });
    window.AOS.init({
      duration: 350,
      easing: "ease-out",
      once: true,
      offset: 24,
      disableMutationObserver: true,
    });
  } catch (_) {
    revealAll();
    return;
  }

  // Tabbing into a section must never leave its focused controls invisible.
  document.addEventListener("focusin", function (event) {
    const section = event.target.closest(".content-reveal");
    if (section) section.classList.add("aos-animate");
  });
  reducedMotion.addEventListener("change", function (event) {
    if (event.matches) revealAll();
  });
})();
