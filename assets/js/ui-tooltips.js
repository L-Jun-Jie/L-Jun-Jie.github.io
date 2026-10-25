(function () {
  const $ = window.jQuery;
  if (!$ || !$.fn.tooltip) return;

  $(function () {
    const labels = {
      abs: "Toggle abstract",
      bib: "Toggle BibTeX citation",
      code: "Code repository",
      doi: "Publisher page (DOI)",
      pdf: "Read or download PDF",
      arxiv: "Read the arXiv preprint",
      hal: "Read the HAL preprint",
      html: "Read the online paper",
      supp: "Supplementary material",
      video: "Watch the video",
      blog: "Read the blog post",
      poster: "View the poster",
      slides: "View the presentation slides",
      website: "Visit the project website",
    };
    const $targets = $('[data-toggle="tooltip"], .publications .links .btn, .post-title a:has(.fa-file-pdf)');
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let touchInteraction = false;

    function hideTooltips() {
      $targets
        .filter(function () {
          return $(this).data("bs.tooltip");
        })
        .tooltip("hide");
    }

    // Touch can synthesize hover and focus; keep hints available to keyboards
    // without leaving a tooltip covering a tapped action on mobile.
    document.addEventListener(
      "touchstart",
      function () {
        touchInteraction = true;
        hideTooltips();
      },
      { passive: true }
    );
    document.addEventListener("pointermove", function (event) {
      if (event.pointerType === "mouse") touchInteraction = false;
    });
    document.addEventListener(
      "keydown",
      function (event) {
        touchInteraction = false;
        if (event.key === "Escape") hideTooltips();
      },
      true
    );

    $targets.each(function () {
      const $target = $(this);
      if ($target.data("bs.tooltip")) return;

      const text = this.textContent.trim();
      const label =
        this.getAttribute("title") ||
        this.getAttribute("data-original-title") ||
        (this.classList.contains("award") ? "Toggle award details" : labels[text.toLowerCase()]) ||
        this.getAttribute("aria-label");
      if (!label) return;

      this.setAttribute("title", label);
      if (!text && !this.hasAttribute("aria-label")) this.setAttribute("aria-label", label);

      // Existing publication toggles are anchors without hrefs. Reuse their
      // click behavior instead of registering a second disclosure handler.
      if (this.matches('a[role="button"]:not([href])')) {
        this.setAttribute("tabindex", "0");
        $target.on("keydown.uiTooltip", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!event.repeat) this.click();
          }
        });
      }

      $target
        .on("show.bs.tooltip", function (event) {
          if (touchInteraction) event.preventDefault();
        })
        .tooltip({
          trigger: "hover focus",
          container: "body",
          boundary: "window",
          delay: { show: 220, hide: 0 },
          animation: !reducedMotion.matches,
          html: false,
          template: '<div class="tooltip ui-tooltip" role="tooltip"><div class="arrow"></div><div class="tooltip-inner"></div></div>',
        })
        .on("click.uiTooltip", function () {
          $target.tooltip("hide");
        });
    });
  });
})();
