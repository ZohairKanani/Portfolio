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
  const sections = ["home", "experience", "my-life", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navAnchors = document.querySelectorAll("[data-nav]");

  const setActive = () => {
    const y = window.scrollY + 120;
    let current = "home";
    for (const section of sections) {
      if (section.offsetTop <= y) current = section.id;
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
