// Initialize medium zoom.
$(document).ready(function () {
  const zoomableImages = Array.from(document.querySelectorAll("[data-zoomable]")).filter((image) => !image.closest(".pswp-gallery"));
  medium_zoom = mediumZoom(zoomableImages, {
    background: getComputedStyle(document.documentElement).getPropertyValue("--global-bg-color") + "ee", // + 'ee' for trasparency.
  });
});
