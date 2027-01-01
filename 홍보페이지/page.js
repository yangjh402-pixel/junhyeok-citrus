const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const ease = "cubic-bezier(.18,.8,.19,1)";

function animateType(scene) {
  if (reduced.matches) return;
  scene.querySelectorAll(".hero-copy strong").forEach((line, index) => {
    line.animate([{ transform: "translateY(108%)" }, { transform: "translateY(0)" }],
      { duration: 650, delay: 75 + index * 85, fill: "backwards", easing: ease });
  });
}
const panorama = document.querySelector(".journal-panorama video");
const panoramaToggle = document.querySelector(".panorama-toggle");

function followViewport(video, ratio) {
  let inView = false;
  let pausedByVisitor = false;
  function syncPlayback() {
    if (!inView || document.hidden || reduced.matches) {
      video.pause();
    } else if (!pausedByVisitor) {
      video.play().catch(() => { /* Native or custom play controls remain available. */ });
    }
  }
  video.addEventListener("pause", () => {
    if (inView && !document.hidden && !reduced.matches && !video.ended) pausedByVisitor = true;
  });
  video.addEventListener("play", () => { pausedByVisitor = false; });
  const observer = new IntersectionObserver(([entry]) => {
    const visible = entry.isIntersecting && entry.intersectionRatio >= ratio;
    if (inView === visible) return;
    inView = visible;
    syncPlayback();
  }, { threshold:[0, ratio] });
  observer.observe(video);
  document.addEventListener("visibilitychange", syncPlayback);
  reduced.addEventListener("change", syncPlayback);
}
followViewport(panorama, 0.05);
// 일지 영상은 절반 이상 보일 때만 재생해, 영상이 늘어나도 한꺼번에 내려받지 않아요.
document.querySelectorAll(".timeline video").forEach(video => followViewport(video, 0.5));
function reflectPanoramaState() {
  panoramaToggle.classList.toggle("is-playing", !panorama.paused);
  panoramaToggle.setAttribute("aria-label", panorama.paused ? "풍경 영상 재생" : "풍경 영상 일시정지");
}
panoramaToggle.addEventListener("click", () => {
  if (panorama.paused) panorama.play().catch(reflectPanoramaState);
  else panorama.pause();
});
panorama.addEventListener("play", reflectPanoramaState);
panorama.addEventListener("pause", reflectPanoramaState);
reduced.addEventListener("change", () => {
  if (!reduced.matches) return;
  document.querySelectorAll(".hero-copy strong").forEach(line => line.getAnimations().forEach(a => a.cancel()));
});
const track = document.querySelector(".rail-track");
const phrase = track.firstElementChild;
for (let i = 0; i < 9; i++) track.append(phrase.cloneNode(true));
if (CSS.supports("animation-timeline: scroll()")) {
  track.classList.add("scroll-track");
}
animateType(document.querySelector(".scene"));
