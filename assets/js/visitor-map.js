(() => {
  const card = document.querySelector("[data-visitor-map]");
  if (!card) return;

  card.dataset.state = "loading";

  const image = card.querySelector("[data-visitor-map-image]");
  const status = card.querySelector("[data-visitor-map-status]");
  const showMap = () => {
    card.dataset.state = "ready";
  };
  const showUnavailable = () => {
    card.dataset.state = "unavailable";
    status.textContent = "The visitor map is temporarily unavailable.";
  };

  image.addEventListener("load", showMap, { once: true });
  image.addEventListener("error", showUnavailable, { once: true });
  if (image.complete) {
    if (image.naturalWidth > 0) showMap();
    else showUnavailable();
  }
})();
