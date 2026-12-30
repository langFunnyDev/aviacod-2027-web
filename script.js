(() => {
  const modal = document.getElementById("video-modal");
  const video = document.getElementById("greeting-video");
  const overlay = document.getElementById("autoplay-overlay");
  const overlayLabel = document.getElementById("autoplay-label");
  const shareBtn = document.getElementById("share-btn");
  const openButtons = document.querySelectorAll("[data-open-video]");
  const closeButtons = document.querySelectorAll("[data-close-video]");

  let lastFocused = null;

  function openVideoModal({ fromAutoplay = false } = {}) {
    if (!modal || !video) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    overlay.hidden = true;

    if (!fromAutoplay) {
      video.muted = false;
      video.play().catch(() => {
        overlayLabel.textContent = "▶ Запустить поздравление";
        overlay.hidden = false;
      });
    } else {
      video.muted = false;
      video.play().catch(() => {
        video.muted = true;
        video
          .play()
          .then(() => {
            overlayLabel.textContent = "🔊 Включить звук";
            overlay.hidden = false;
          })
          .catch(() => {
            video.muted = false;
            overlayLabel.textContent = "▶ Смотреть поздравление";
            overlay.hidden = false;
          });
      });
    }

    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeVideoModal() {
    if (!modal || !video) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    video.pause();
    overlay.hidden = true;

    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
  }

  openButtons.forEach((btn) => {
    btn.addEventListener("click", () => openVideoModal({ fromAutoplay: false }));
  });

  closeButtons.forEach((btn) => {
    btn.addEventListener("click", closeVideoModal);
  });

  if (overlay && video) {
    overlay.addEventListener("click", () => {
      overlay.hidden = true;
      if (video.muted) {
        video.muted = false;
        if (video.currentTime > 0.5 && video.currentTime < 4) {
          video.currentTime = 0;
        }
      }
      video.play().catch(() => {});
    });

    video.addEventListener("volumechange", () => {
      if (!video.muted && !video.paused) {
        overlay.hidden = true;
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) {
      closeVideoModal();
    }
  });

  // Auto-open when arriving via QR code or PDF417 (?play=1 or #play / #video)
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash.toLowerCase();
  if (
    params.get("play") === "1" ||
    params.get("play") === "true" ||
    params.has("video") ||
    hash === "#play" ||
    hash === "#video"
  ) {
    openVideoModal({ fromAutoplay: true });
  }

  // Share / copy link button
  if (shareBtn) {
    const shareUrl = "https://2027.aviacod.ru/?play=1";
    const defaultText = shareBtn.textContent;
    let resetTimer = null;

    shareBtn.addEventListener("click", async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: "С Новым 2027 годом! — АВИАКОД",
            text: "Новогодний посадочный талон и видео-поздравление от команды Авиакод",
            url: shareUrl,
          });
          return;
        } catch {
          // User dismissed native share
        }
      }

      try {
        await navigator.clipboard.writeText(shareUrl);
        shareBtn.textContent = "✓ Ссылка скопирована";
      } catch {
        shareBtn.textContent = shareUrl;
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        shareBtn.textContent = defaultText;
      }, 2400);
    });
  }

  // Minimal subtle winter snow on light backdrop
  const canvas = document.getElementById("snow-canvas");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(34, Math.max(14, Math.floor(width / 42)));
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => makeFlake(true));
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) flakes.push(makeFlake(true));
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    }

    function makeFlake(randomY) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12,
        vy: 0.22 + Math.random() * 0.42,
        vx: (Math.random() - 0.5) * 0.2,
        phase: Math.random() * Math.PI * 2,
        r: 1.5 + Math.random() * 2.2,
        alpha: 0.22 + Math.random() * 0.35,
        blue: Math.random() < 0.35,
      };
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.phase += 0.01;
        f.x += f.vx + Math.sin(f.phase) * 0.16;

        if (f.y > height + 12) {
          flakes[i] = makeFlake(false);
          continue;
        }
        if (f.x < -12) f.x = width + 12;
        if (f.x > width + 12) f.x = -12;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.blue
          ? `rgba(51, 108, 255, ${f.alpha * 0.45})`
          : `rgba(255, 255, 255, ${Math.min(0.9, f.alpha + 0.35)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    }

    resize();
    tick();

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!rafId) {
        tick();
      }
    });
  }
})();
