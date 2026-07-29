const imageSources = [
  "img/a.jpeg",
  "img/b.jpeg",
  "img/c.jpeg",
  "img/d.jpeg",
  "img/e.jpeg",
  "img/f.jpeg",
  "img/g.jpeg",
  "img/h.jpeg",
  "img/i.jpeg",
  "img/j.jpeg",
  "img/k.jpeg",
  "img/l.jpeg",
  "img/m.jpeg",
  "img/n.jpeg",
  "img/o.jpeg",
  "img/p.jpeg",
  "img/q.jpeg",
  "img/r.jpeg",
  "img/s.jpeg",
];

const sliderTrack = document.getElementById("sliderTrack");
const startOverlay = document.getElementById("startOverlay");
const choiceOverlay = document.getElementById("choiceOverlay");
const continueButton = document.getElementById("continueButton");
const finishButton = document.getElementById("finishButton");
const audio = document.getElementById("galleryAudio");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const sliderSpeed = prefersReducedMotion.matches ? 8 : 48;

let singleSetHeight = 0;
let offsetY = 0;
let startOffsetY = 0;
let endOffsetY = 0;
let lastFrameTime = 0;
let animationFrameId = 0;
let isRunning = false;

function createImage(src, index) {
  const image = document.createElement("img");
  image.src = src;
  image.alt = "Foto galeri";
  image.draggable = false;
  image.loading = "eager";
  image.decoding = "async";
  return image;
}

function buildSlider() {
  const fragment = document.createDocumentFragment();
  const reversedSources = [...imageSources].reverse();
  [...reversedSources, ...reversedSources].forEach((src, index) => {
    fragment.appendChild(createImage(src, index));
  });
  sliderTrack.appendChild(fragment);
}

function waitForImages() {
  const images = [...sliderTrack.querySelectorAll("img")];
  return Promise.all(
    images.map((image) => {
      if (image.complete && image.naturalHeight > 0) {
        return Promise.resolve();
      }

      return new Promise((resolve) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      });
    })
  );
}

function measureSlider() {
  singleSetHeight = sliderTrack.scrollHeight / 2;
  const imageHeight = singleSetHeight / imageSources.length;
  startOffsetY = -(singleSetHeight * 2 - imageHeight);
  endOffsetY = -(singleSetHeight - imageHeight);
  offsetY = startOffsetY;
  sliderTrack.style.transform = `translate3d(0, ${offsetY}px, 0)`;
}

function resetSliderPosition() {
  offsetY = startOffsetY;
  sliderTrack.style.transform = `translate3d(0, ${offsetY}px, 0)`;
}

function animate(currentTime) {
  if (!isRunning) {
    return;
  }

  if (!lastFrameTime) {
    lastFrameTime = currentTime;
  }

  const elapsedSeconds = (currentTime - lastFrameTime) / 1000;
  lastFrameTime = currentTime;
  offsetY += sliderSpeed * elapsedSeconds;

  if (offsetY >= endOffsetY) {
    offsetY = endOffsetY;
    sliderTrack.style.transform = `translate3d(0, ${offsetY}px, 0)`;
    showChoiceOverlay();
    return;
  }

  sliderTrack.style.transform = `translate3d(0, ${offsetY}px, 0)`;
  animationFrameId = requestAnimationFrame(animate);
}

function startAnimation() {
  if (isRunning) {
    return;
  }

  isRunning = true;
  lastFrameTime = 0;
  animationFrameId = requestAnimationFrame(animate);
}

function pauseAnimation() {
  isRunning = false;
  cancelAnimationFrame(animationFrameId);
}

function showChoiceOverlay() {
  pauseAnimation();
  choiceOverlay.classList.add("visible");
  continueButton.focus();
}

async function playAudioFromStart() {
  audio.volume = 0.7;
  audio.currentTime = 0;
  await audio.play();
}

async function beginExperience() {
  try {
    await playAudioFromStart();
    startOverlay.classList.remove("visible");
    startAnimation();
  } catch (error) {
    startOverlay.classList.add("visible");
  }
}

startOverlay.addEventListener("click", async () => {
  try {
    await playAudioFromStart();
  } catch (error) {
    return;
  }

  startOverlay.classList.remove("visible");
  startAnimation();
});

continueButton.addEventListener("click", () => {
  choiceOverlay.classList.remove("visible");
  resetSliderPosition();
  startAnimation();
});

finishButton.addEventListener("click", () => {
  window.location.href = "index.html";
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pauseAnimation();
    return;
  }

  if (!startOverlay.classList.contains("visible") && !choiceOverlay.classList.contains("visible")) {
    startAnimation();
  }
});

window.addEventListener("resize", () => {
  pauseAnimation();
  measureSlider();
  if (!document.hidden && !startOverlay.classList.contains("visible") && !choiceOverlay.classList.contains("visible")) {
    startAnimation();
  }
});

buildSlider();
waitForImages().then(() => {
  measureSlider();
  beginExperience();
});
