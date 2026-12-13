(() => {
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll(".nav-link");
  const copyButtons = document.querySelectorAll("button[data-copy]");
  const copyStatus = document.getElementById("copy-status");
  const progressBar = document.getElementById("scroll-progress");
  const portraitFrame = document.getElementById("portrait-frame");
  const portraitImg = document.getElementById("portrait-img");
  const typingRole = document.getElementById("typing-role");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Profile image fallback if assets/profile.jpg hasn't been uploaded yet
  if (portraitFrame && portraitImg) {
    const showFallback = () => portraitFrame.classList.add("is-missing");
    portraitImg.addEventListener("error", showFallback);
    if (portraitImg.complete && portraitImg.naturalWidth === 0) {
      showFallback();
    }
  }

  // Mobile navigation toggle
  if (navToggle && siteNav) {
    const closeMenu = () => {
      siteNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && siteNav.classList.contains("open")) {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  // Scroll progress bar
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const percent = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressBar.style.width = `${percent}%`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  // Uncover role animation in Hero
  if (typingRole && !prefersReducedMotion) {
    const roles = ["Flutter Developer", "Mobile App Developer", "Backend & API Builder"];
    let roleIdx = 0;

    const cycleRole = () => {
      typingRole.classList.remove("is-uncovered");
      window.setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        typingRole.textContent = roles[roleIdx];
        // Force reflow so the uncover transition restarts cleanly
        void typingRole.offsetWidth;
        typingRole.classList.add("is-uncovered");
      }, 480);
    };

    window.setInterval(cycleRole, 2900);
  }

  // Scroll-reveal animations
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length > 0 && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min((idx % 3) * 70, 180)}ms`;
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Subtle interactive 3D tilt on skill cards
  if (!prefersReducedMotion) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Copy-to-clipboard buttons
  copyButtons.forEach((button) => {
    const originalText = button.textContent.trim();

    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy");
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        button.textContent = "Copied!";
        if (copyStatus) {
          copyStatus.textContent = `Copied ${value} to clipboard.`;
        }
        window.setTimeout(() => {
          button.textContent = originalText;
        }, 2000);
      } catch {
        button.textContent = "Copy failed";
        window.setTimeout(() => {
          button.textContent = originalText;
        }, 2000);
      }
    });
  });

  // Active section highlight in nav
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const matches = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("active", matches);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => navObserver.observe(section));
  }
})();
