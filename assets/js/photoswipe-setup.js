import PhotoSwipeLightbox from "/assets/vendor/photoswipe/5.4.4/photoswipe-lightbox.esm.min.js";
import PhotoSwipe from "/assets/vendor/photoswipe/5.4.4/photoswipe.esm.min.js";

// Publication previews use the original image, so its intrinsic size also
// describes the slide. Wait for each image without delaying other galleries.
document.querySelectorAll(".pswp-gallery a.publication-preview").forEach((link) => {
  const image = link.querySelector("img");
  if (!image) return;

  const setDimensions = () => {
    if (image.naturalWidth > 0 && image.naturalHeight > 0) {
      link.dataset.pswpWidth = image.naturalWidth;
      link.dataset.pswpHeight = image.naturalHeight;
    }
  };

  if (image.complete) setDimensions();
  else image.addEventListener("load", setDimensions, { once: true });
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const photoswipe = new PhotoSwipeLightbox({
  gallery: ".pswp-gallery",
  children: "a",
  pswpModule: PhotoSwipe,
  showAnimationDuration: reduceMotion ? 0 : 250,
  hideAnimationDuration: reduceMotion ? 0 : 250,
  zoomAnimationDuration: reduceMotion ? 0 : 250,
});

// Leave the normal image link usable while its dimensions are unavailable.
photoswipe.addFilter("clickedIndex", (clickedIndex, event) => {
  const link = event.target.closest("a.publication-preview");
  if (link && !(Number(link.dataset.pswpWidth) > 0 && Number(link.dataset.pswpHeight) > 0)) return -1;
  return clickedIndex;
});

photoswipe.on("afterInit", () => {
  photoswipe.pswp.element.setAttribute("aria-label", "Publication preview");
});

photoswipe.init();
