(function () {
  "use strict";

  var videos = Array.prototype.slice.call(document.querySelectorAll("video"));

  // Scene time (s) at which each 30 s excerpt starts.
  var START = {
    "courtyard-b": 20, "courtyard-a": 20, "courtyard-d": 40,
    "street-a": 90, "street-b": 90, "street-d": 85,
    "cafe-b": 35, "cafe-c": 30,
    "park-a": 10, "park-b": 10
  };
  function has(clip) { return Object.prototype.hasOwnProperty.call(START, clip); }

  // Starting any video pauses all others.
  videos.forEach(function (v) {
    v.addEventListener("play", function () {
      videos.forEach(function (o) { if (o !== v && !o.paused) o.pause(); });
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-scene]"), function (scene) {
    var video = scene.querySelector("video");
    var buttons = scene.querySelectorAll(".pos");
    var lines = scene.querySelectorAll(".nearby");
    var nameEl = scene.querySelector(".scene-name");
    var sceneName = nameEl ? nameEl.textContent : "";
    var pending = null; // a switch whose new clip has not loaded yet

    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener("click", function () {
        var clip = btn.getAttribute("data-clip");
        if (video.getAttribute("data-clip") === clip) return;
        // Keep the scene moment when the new excerpt covers it; otherwise start the new clip from the beginning.
        var from = pending;
        if (!from) {
          var old = video.getAttribute("data-clip");
          var at = video.currentTime || 0;
          var dur = video.duration;
          var done = video.ended || (isFinite(dur) && dur > 0 && at >= dur - 1);
          from = { scene: (done || at < 0.05 || !has(old)) ? null : at + START[old], wasPlaying: !video.paused && !video.ended };
        }
        var ticket = pending = { scene: from.scene, wasPlaying: from.wasPlaying };

        Array.prototype.forEach.call(buttons, function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        Array.prototype.forEach.call(lines, function (p) {
          var on = p.getAttribute("data-clip") === clip;
          p.classList.toggle("is-on", on);
          if (on) p.removeAttribute("aria-hidden"); else p.setAttribute("aria-hidden", "true");
        });

        video.pause();
        video.setAttribute("data-clip", clip);
        video.setAttribute("poster", "media/posters/" + clip + ".jpg");
        video.setAttribute("aria-label", sceneName + ", " + btn.getAttribute("data-label") + ". A 30-second binaural clip.");
        video.src = "media/" + clip + ".mp4";
        video.load();
        video.addEventListener("loadedmetadata", function () {
          if (ticket !== pending) return;
          pending = null;
          var d = video.duration;
          if (ticket.scene !== null && has(clip) && isFinite(d)) {
            var t = ticket.scene - START[clip];
            if (t > 0 && t < d - 1) video.currentTime = t;
          }
          if (ticket.wasPlaying) {
            var p = video.play();
            if (p && p.catch) p.catch(function () {});
          }
        }, { once: true });
        video.addEventListener("error", function () { if (ticket === pending) pending = null; }, { once: true });
      });
    });
  });
})();

(function () {
  "use strict";
  // Smooth scrolling for in-page links only (not on load), and only when motion is welcome.
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    a.addEventListener("click", function (e) {
      var el = document.getElementById(a.getAttribute("href").slice(1));
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", a.getAttribute("href"));
    });
  });
})();
