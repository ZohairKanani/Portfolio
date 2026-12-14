(() => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Mobile nav */
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.innerHTML = open
        ? '<i class="fas fa-xmark" aria-hidden="true"></i>'
        : '<i class="fas fa-bars" aria-hidden="true"></i>';
    });

    links.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.innerHTML = '<i class="fas fa-bars" aria-hidden="true"></i>';
      });
    });
  }

  /* Scroll spy */
  const sections = ["home", "experience", "projects", "research", "ask", "my-life", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navAnchors = document.querySelectorAll("[data-nav]");

  const setActive = () => {
    const y = window.scrollY + 120;
    let current = "home";
    for (const section of sections) {
      if (section.offsetTop <= y) current = section.id;
    }
    // The footer is short, so it can never reach the top of the viewport.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = "contact";
    }
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
    });
  };

  window.addEventListener("scroll", setActive, { passive: true });
  setActive();

  /* Reveal on scroll */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* Hobby photo carousels */
  document.querySelectorAll("[data-carousel]").forEach((card) => {
    const slides = Array.from(card.querySelectorAll(".life-slide"));
    if (slides.length <= 1) return;

    card.setAttribute("data-multi", "");
    let index = slides.findIndex((s) => s.classList.contains("is-active"));
    if (index < 0) index = 0;

    const dotsWrap = card.querySelector(".life-dots");
    const prevBtn = card.querySelector(".life-nav-prev");
    const nextBtn = card.querySelector(".life-nav-next");

    const dots = slides.map((_, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "life-dot" + (i === index ? " is-active" : "");
      btn.setAttribute("aria-label", `Show photo ${i + 1}`);
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        show(i);
      });
      if (dotsWrap) dotsWrap.appendChild(btn);
      return btn;
    });

    const show = (next) => {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle("is-active", i === index);
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === index);
      });
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        show(index - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        show(index + 1);
      });
    }
  });

  /* Live project windows: real sites in scaled iframes, with a floating
     picture-in-picture mode. The iframe element is never moved in the DOM
     (that would reload it); PiP just switches the window to position: fixed. */
  const browsers = Array.from(document.querySelectorAll("[data-browser]"));
  let pipBrowser = null;

  const setupBrowser = (browser) => {
    const slot = browser.closest(".browser-slot");
    const viewport = browser.querySelector(".browser-viewport");
    const frame = viewport.querySelector("iframe");
    const status = viewport.querySelector(".browser-status");
    const shield = viewport.querySelector(".browser-shield");
    const url = frame.dataset.src;
    let slowTimer;

    // Render the site at a desktop width, then scale it down to fit the window.
    const fit = () => {
      const w = viewport.clientWidth;
      const h = viewport.clientHeight;
      if (!w || !h) return;
      const virtualW = w < 420 ? 760 : 1280;
      const s = w / virtualW;
      frame.style.width = `${virtualW}px`;
      frame.style.height = `${Math.ceil(h / s)}px`;
      frame.style.transform = `scale(${s})`;
    };
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(viewport);
    window.addEventListener("resize", fit);
    fit();

    const load = () => {
      browser.classList.remove("is-loaded");
      clearTimeout(slowTimer);
      slowTimer = setTimeout(() => {
        if (browser.classList.contains("is-loaded")) return;
        status.innerHTML = `<span class="spinner" aria-hidden="true"></span>Still loading… <a href="${url}" target="_blank" rel="noopener noreferrer">open it in a new tab</a>`;
      }, 12000);
      frame.src = url;
    };

    frame.addEventListener("load", () => {
      if (!frame.getAttribute("src")) return;
      clearTimeout(slowTimer);
      browser.classList.add("is-loaded");
    });

    // Only load a site when its window is about to scroll into view.
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io.disconnect();
            load();
          }
        },
        { rootMargin: "300px 0px" }
      );
      io.observe(browser);
    } else {
      load();
    }

    // The shield keeps page scrolling smooth until the visitor clicks in.
    shield.addEventListener("click", () => {
      browser.classList.add("is-active");
      frame.focus();
    });
    browser.addEventListener("mouseleave", () => {
      if (!browser.classList.contains("is-pip")) browser.classList.remove("is-active");
    });

    browser.querySelector('[data-action="reload"]').addEventListener("click", load);
    browser.querySelector('[data-action="pip"]').addEventListener("click", () => {
      if (browser.classList.contains("is-pip")) dock(browser);
      else undock(browser);
    });
    slot.querySelector('[data-action="dock"]').addEventListener("click", () => dock(browser));

    browser._fit = fit;
    browser._slot = slot;
  };

  const resetPipGeometry = (browser) => {
    ["left", "top", "right", "bottom", "width", "height"].forEach((p) => browser.style.removeProperty(p));
  };

  const undock = (browser) => {
    if (pipBrowser && pipBrowser !== browser) dock(pipBrowser);
    const slot = browser._slot;
    slot.style.height = `${slot.offsetHeight}px`;
    slot.classList.add("has-pip");
    browser.classList.add("is-pip", "is-active");
    browser.querySelector('[data-action="pip"]').setAttribute("aria-label", "Dock the floating window");
    pipBrowser = browser;
    requestAnimationFrame(browser._fit);
  };

  const dock = (browser) => {
    const slot = browser._slot;
    browser.classList.remove("is-pip", "is-active", "is-dragging", "is-resizing");
    resetPipGeometry(browser);
    slot.classList.remove("has-pip");
    slot.style.removeProperty("height");
    browser.querySelector('[data-action="pip"]').setAttribute("aria-label", "Pop out into a floating window");
    if (pipBrowser === browser) pipBrowser = null;
    requestAnimationFrame(browser._fit);
  };

  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  // Drag the floating window by its title bar.
  const enableDrag = (browser) => {
    const bar = browser.querySelector(".browser-bar");
    let start = null;
    bar.addEventListener("pointerdown", (e) => {
      if (!browser.classList.contains("is-pip") || e.target.closest(".browser-btn")) return;
      const rect = browser.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, left: rect.left, top: rect.top, w: rect.width, h: rect.height };
      browser.classList.add("is-dragging");
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener("pointermove", (e) => {
      if (!start) return;
      const left = clamp(start.left + e.clientX - start.x, 4, window.innerWidth - start.w - 4);
      const top = clamp(start.top + e.clientY - start.y, 4, window.innerHeight - start.h - 4);
      browser.style.left = `${left}px`;
      browser.style.top = `${top}px`;
      browser.style.right = "auto";
      browser.style.bottom = "auto";
    });
    const end = () => {
      start = null;
      browser.classList.remove("is-dragging");
    };
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", end);
  };

  // Resize from the bottom-left corner (the window starts in the bottom-right).
  const enableResize = (browser) => {
    const handle = browser.querySelector(".pip-resize");
    let start = null;
    handle.addEventListener("pointerdown", (e) => {
      const rect = browser.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, rect };
      browser.classList.add("is-resizing");
      handle.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    handle.addEventListener("pointermove", (e) => {
      if (!start) return;
      const { rect } = start;
      const w = clamp(rect.width - (e.clientX - start.x), 280, rect.right - 4);
      const h = clamp(rect.height + (e.clientY - start.y), 200, window.innerHeight - rect.top - 4);
      browser.style.left = `${rect.right - w}px`;
      browser.style.top = `${rect.top}px`;
      browser.style.right = "auto";
      browser.style.bottom = "auto";
      browser.style.width = `${w}px`;
      browser.style.height = `${h}px`;
    });
    const end = () => {
      start = null;
      browser.classList.remove("is-resizing");
    };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  };

  browsers.forEach((b) => {
    setupBrowser(b);
    enableDrag(b);
    enableResize(b);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && pipBrowser) dock(pipBrowser);
  });

  /* Live HKT clock */
  const clockEl = document.getElementById("live-clock");
  const tick = () => {
    if (!clockEl) return;
    const now = new Date();
    clockEl.textContent = new Intl.DateTimeFormat("en-HK", {
      timeZone: "Asia/Hong_Kong",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now);
  };
  tick();
  setInterval(tick, 1000);

  /* Hong Kong weather via Open-Meteo (no API key) */
  const weatherEl = document.getElementById("live-weather");
  const metaEl = document.getElementById("live-meta");

  const weatherCodeLabel = (code) => {
    const map = {
      0: "Clear sky",
      1: "Mainly clear",
      2: "Partly cloudy",
      3: "Overcast",
      45: "Foggy",
      48: "Rime fog",
      51: "Light drizzle",
      53: "Drizzle",
      55: "Dense drizzle",
      61: "Light rain",
      63: "Rain",
      65: "Heavy rain",
      71: "Light snow",
      80: "Rain showers",
      95: "Thunderstorm",
    };
    return map[code] || "Local conditions";
  };

  const weatherIcon = (code) => {
    if (code === 0 || code === 1) return "fa-sun";
    if (code === 2 || code === 3) return "fa-cloud-sun";
    if (code >= 51 && code <= 67) return "fa-cloud-rain";
    if (code >= 80 && code <= 82) return "fa-cloud-showers-heavy";
    if (code >= 95) return "fa-bolt";
    return "fa-cloud";
  };

  async function loadWeather() {
    if (!weatherEl) return;
    try {
      const url =
        "https://api.open-meteo.com/v1/forecast?latitude=22.3373&longitude=114.2636&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FHong_Kong";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Weather request failed");
      const data = await res.json();
      const current = data.current;
      const label = weatherCodeLabel(current.weather_code);
      const icon = weatherIcon(current.weather_code);
      weatherEl.innerHTML = `<i class="fas ${icon}" aria-hidden="true"></i> ${label} · ${Math.round(
        current.temperature_2m
      )}°C · humidity ${current.relative_humidity_2m}% · wind ${Math.round(
        current.wind_speed_10m
      )} km/h`;
      if (metaEl) {
        const updated = new Date(current.time);
        metaEl.textContent = `Updated ${updated.toLocaleString("en-HK", {
          timeZone: "Asia/Hong_Kong",
          hour: "2-digit",
          minute: "2-digit",
        })} HKT`;
      }
    } catch (err) {
      weatherEl.textContent = "Weather unavailable right now. Clock still live.";
      if (metaEl) metaEl.textContent = "Live HKT clock";
      console.warn(err);
    }
  }

  loadWeather();
})();
