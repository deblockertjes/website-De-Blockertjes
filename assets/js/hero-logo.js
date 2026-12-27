(function () {
  const stage = document.getElementById("hero-logo-stage");
  const svg = document.getElementById("hero-logo-svg");
  if (!stage || !svg) return;

  const cardEl = document.getElementById("hl-card-group");
  const letterEls = Array.from(svg.querySelectorAll("#hl-letters-group .hl-letter"));
  const cubeEl = document.getElementById("hl-cube-group");
  const cubeTopEl = document.getElementById("hl-cube-top");
  const cubeLeftEl = document.getElementById("hl-cube-left");
  const cubeRightEl = document.getElementById("hl-cube-right");

  const INTRO_DURATION = 0.95;
  const CARD_CX = 258.92;
  const CARD_CY = 290.975;
  const CUBE_CX = 258.92;
  const CUBE_CY = 290.97;

  const letterCenters = letterEls.map((el) => {
    const b = el.getBBox();
    return { cx: b.x + b.width / 2, cy: b.y + b.height / 2 };
  });

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const progress = (t, start, end) => clamp01((t - start) / (end - start));
  const lerp = (a, b, p) => a + (b - a) * p;
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
  const easeOutBack = (x, s = 1.55) => {
    const u = x - 1;
    return 1 + (s + 1) * u * u * u + s * u * u;
  };

  function transformAround(cx, cy, tx, ty, scale, rotDeg) {
    return `translate(${(cx + tx).toFixed(3)}, ${(cy + ty).toFixed(3)}) rotate(${rotDeg.toFixed(3)}) scale(${scale.toFixed(4)}) translate(${(-cx).toFixed(3)}, ${(-cy).toFixed(3)})`;
  }

  function renderSettled(floatY) {
    cardEl.setAttribute("transform", transformAround(CARD_CX, CARD_CY, 0, 0, 1, 0));
    cardEl.setAttribute("opacity", "1");

    for (let i = 0; i < letterEls.length; i++) {
      const { cx, cy } = letterCenters[i];
      letterEls[i].setAttribute("transform", transformAround(cx, cy, 0, 0, 1, 0));
      letterEls[i].setAttribute("opacity", "1");
    }

    cubeEl.setAttribute("transform", transformAround(CUBE_CX, CUBE_CY, 0, floatY, 1, 0));
    cubeEl.setAttribute("opacity", "1");
    cubeTopEl.setAttribute("transform", "translate(0, 0)");
    cubeLeftEl.setAttribute("transform", "translate(0, 0)");
    cubeRightEl.setAttribute("transform", "translate(0, 0)");
  }

  function renderIntro(t) {
    // 1. Card spring pop-in
    const cardIn = progress(t, 0.0, 0.44);
    const cardFadeIn = progress(t, 0.0, 0.14);
    const cardScale = easeOutBack(cardIn, 1.35);
    const cardRot = lerp(-14, 0, easeOutCubic(cardIn));
    const cardOpacity = easeOutCubic(cardFadeIn);
    cardEl.setAttribute("transform", transformAround(CARD_CX, CARD_CY, 0, 0, cardScale, cardRot));
    cardEl.setAttribute("opacity", cardOpacity.toFixed(4));

    // 2. Letters staggered pop-in
    for (let i = 0; i < letterEls.length; i++) {
      const start = 0.18 + i * 0.022;
      const end = start + 0.24;
      const p = progress(t, start, end);
      const s = lerp(0.72, 1.0, easeOutBack(p, 1.45));
      const ty = lerp(18, 0, easeOutCubic(p));
      const op = easeOutCubic(progress(t, start, start + 0.12));
      const { cx, cy } = letterCenters[i];
      letterEls[i].setAttribute("transform", transformAround(cx, cy, 0, ty, s, 0));
      letterEls[i].setAttribute("opacity", op.toFixed(4));
    }

    // 3. Isometric cube bounce + 3-face convergence
    const cubeIn = progress(t, 0.44, 0.88);
    const cubeFadeIn = progress(t, 0.44, 0.56);
    const faceSnap = easeOutCubic(progress(t, 0.46, 0.84));
    const cubeScale = easeOutBack(cubeIn, 1.7);
    const cubeRot = lerp(-12, 0, easeOutCubic(cubeIn));
    const cubeOpacity = easeOutCubic(cubeFadeIn);

    cubeEl.setAttribute(
      "transform",
      transformAround(CUBE_CX, CUBE_CY, 0, 0, Math.max(0, cubeScale), cubeRot)
    );
    cubeEl.setAttribute("opacity", clamp01(cubeOpacity).toFixed(4));

    const explode = 1 - faceSnap;
    cubeTopEl.setAttribute("transform", `translate(0, ${(-22 * explode).toFixed(3)})`);
    cubeLeftEl.setAttribute("transform", `translate(${(-18 * explode).toFixed(3)}, ${(12 * explode).toFixed(3)})`);
    cubeRightEl.setAttribute("transform", `translate(${(18 * explode).toFixed(3)}, ${(12 * explode).toFixed(3)})`);
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (prefersReducedMotion.matches) {
    renderSettled(0);
    return;
  }

  let rafId = null;
  let startTs = null;

  function tick(ts) {
    if (startTs === null) startTs = ts;
    const elapsed = (ts - startTs) / 1000;

    if (elapsed < INTRO_DURATION) {
      renderIntro(elapsed);
    } else {
      // Gentle continuous float of only the cube after intro settles
      const floatT = elapsed - INTRO_DURATION;
      const floatY = Math.sin(floatT * ((Math.PI * 2) / 3.6)) * -4.2;
      renderSettled(floatY);
    }

    rafId = requestAnimationFrame(tick);
  }

  function play() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    startTs = null;
    renderIntro(0);
    rafId = requestAnimationFrame(tick);
  }

  stage.addEventListener("click", play);
  stage.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      play();
    }
  });

  play();
})();
