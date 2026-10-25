(() => {
  "use strict";

  function initNewsCelebration() {
    const buttons = document.querySelectorAll(".news-celebration-button[data-confetti-src]");
    if (!buttons.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const status = document.createElement("span");
    status.className = "news-celebration-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.setAttribute("aria-atomic", "true");
    document.body.appendChild(status);

    let libraryPromise;
    let activeBurst;
    let statusTimeout;
    let nextCelebrationAt = 0;
    let loading = false;

    function showThanks() {
      window.clearTimeout(statusTimeout);
      status.textContent = "Thanks for celebrating!";
      status.classList.add("is-visible");
      statusTimeout = window.setTimeout(() => {
        status.classList.remove("is-visible");
        status.textContent = "";
      }, 2500);
    }

    function loadConfetti(src) {
      if (typeof window.confetti?.create === "function") return Promise.resolve(window.confetti);
      if (libraryPromise) return libraryPromise;

      libraryPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        const timeout = window.setTimeout(fail, 8000);

        function fail() {
          window.clearTimeout(timeout);
          script.onload = script.onerror = null;
          script.remove();
          libraryPromise = null;
          reject(new Error("The celebration library could not be loaded."));
        }

        script.onload = () => {
          if (typeof window.confetti?.create !== "function") {
            fail();
            return;
          }
          window.clearTimeout(timeout);
          script.onload = script.onerror = null;
          resolve(window.confetti);
        };
        script.onerror = fail;
        script.src = src;
        script.async = true;
        document.head.appendChild(script);
      });

      return libraryPromise;
    }

    function stopBurst() {
      if (!activeBurst) return;
      const burst = activeBurst;
      activeBurst = null;
      window.clearTimeout(burst.timeout);
      try {
        if (burst.fire) burst.fire.reset();
      } catch {
        // A lost rendering context must not prevent removing the overlay.
      } finally {
        burst.canvas.remove();
      }
    }

    function celebrate(button, confetti) {
      stopBurst();
      const canvas = document.createElement("canvas");
      canvas.className = "news-celebration-canvas";
      canvas.setAttribute("aria-hidden", "true");
      if (!canvas.getContext("2d")) return;
      document.body.appendChild(canvas);

      const burst = { canvas };
      activeBurst = burst;
      burst.fire = confetti.create(canvas, { resize: true, useWorker: false, disableForReducedMotion: true });
      const rect = button.getBoundingClientRect();
      const animation = burst.fire({
        particleCount: 64,
        spread: 65,
        startVelocity: 24,
        gravity: 1.1,
        ticks: 90,
        scalar: 0.85,
        colors: ["#a855f7", "#22d3ee", "#fbbf24", "#f472b6", "#34d399"],
        origin: {
          x: Math.max(0, Math.min(1, (rect.left + rect.width / 2) / window.innerWidth)),
          y: Math.max(0, Math.min(1, (rect.top + rect.height / 2) / window.innerHeight)),
        },
      });

      const finish = () => {
        if (activeBurst === burst) stopBurst();
      };
      // Bound the effect even when animation frames are throttled.
      burst.timeout = window.setTimeout(finish, 1500);
      Promise.resolve(animation).then(finish, finish);
    }

    buttons.forEach((button) => {
      button.addEventListener("click", async () => {
        if (loading || Date.now() < nextCelebrationAt) return;
        nextCelebrationAt = Date.now() + 1500;
        showThanks();
        if (reducedMotion.matches) return;

        loading = true;
        try {
          const confetti = await loadConfetti(button.dataset.confettiSrc);
          if (reducedMotion.matches || document.hidden) return;
          celebrate(button, confetti);
          nextCelebrationAt = Date.now() + 1500;
        } catch {
          // The text acknowledgement also covers unavailable graphics or assets.
          stopBurst();
        } finally {
          loading = false;
        }
      });
      button.hidden = false;
    });

    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) stopBurst();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopBurst();
    });
    window.addEventListener("pagehide", stopBurst);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNewsCelebration, { once: true });
  } else {
    initNewsCelebration();
  }
})();
