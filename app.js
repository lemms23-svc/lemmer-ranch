let ranchData = { ancestors: {}, cattle: [] };
let currentPage = "Home";
let contactFormSubmitted = false;

const heroSlides = [
  "images/pasture-hero-1.jpg",
  "https://placehold.co/1600x900/3b2f2f/f5efe6?text=Add+Pasture+Hero+Photo+1",
  "https://placehold.co/1600x900/4a3b32/f5efe6?text=Add+Pasture+Hero+Photo+2",
  "https://placehold.co/1600x900/2f3b32/f5efe6?text=Add+Pasture+Hero+Photo+3"
];
let currentSlide = 0;

async function init() {
  contactFormSubmitted = new URLSearchParams(window.location.search).get("sent") === "true";
  if (contactFormSubmitted) {
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.hash}`);
  }

  try {
    const res = await fetch("cattle.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    ranchData = await res.json();
  } catch (err) {
    console.error("Failed to load cattle.json:", err);
  }
  bindEvents();
  window.addEventListener("hashchange", renderRoute);
  if (window.location.hash) {
    renderRoute();
  } else {
    navigate("Home");
  }
}

function bindEvents() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("mainNav").classList.remove("open");
      const menuToggle = document.getElementById("menuToggle");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    });
  });

  const menuToggle = document.getElementById("menuToggle");
  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = document.getElementById("mainNav").classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });
  }

  document.getElementById("app").addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const animalLink = target.closest("[data-animal-id]");
    if (animalLink) {
      viewAnimal(animalLink.dataset.animalId);
      return;
    }

    const heroDot = target.closest("[data-hero-slide]");
    if (heroDot) setHeroSlide(Number(heroDot.dataset.heroSlide));
  });

  const loginBtn = document.getElementById("loginToggleBtn");
  const modal = document.getElementById("adminModal");
  const closeBtn = document.getElementById("closeAdminBtn");
  const form = document.getElementById("adminForm");
  let previousFocus = null;

  if (loginBtn && modal) {
    loginBtn.addEventListener("click", () => {
      previousFocus = document.activeElement;
      modal.classList.remove("hidden");
      modal.setAttribute("aria-hidden", "false");
      closeBtn.focus();
    });
  }
  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => {
      modal.classList.add("hidden");
      modal.setAttribute("aria-hidden", "true");
      previousFocus?.focus();
    });
    modal.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeBtn.click();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = [...modal.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      )].filter((element) => element.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("aName").value.trim();
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const obj = {
        id,
        name,
        category: document.getElementById("aCategory").value,
        regNumber: document.getElementById("aReg").value.trim(),
        dob: document.getElementById("aDob").value,
        forSale: document.getElementById("aForSale").value === "true",
        sireId: document.getElementById("aSireId").value.trim(),
        damId: document.getElementById("aDamId").value.trim(),
        photo: document.getElementById("aPhoto").value.trim(),
        description: document.getElementById("aDesc").value.trim(),
        pedigree: {}
      };
      const out = document.getElementById("jsonOutput");
      out.textContent = JSON.stringify(obj, null, 2);
      out.classList.remove("hidden");
    });
  }

  document.getElementById("app").addEventListener("submit", async (event) => {
    if (!(event.target instanceof HTMLFormElement) || !event.target.matches(".contact-form")) return;
    event.preventDefault();
    const contactForm = event.target;
    if (!contactForm.reportValidity()) return;

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const status = document.getElementById("contactFormStatus");
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    status.className = "form-success";
    status.textContent = "Sending your message. Please wait...";
    status.hidden = false;

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(contactForm)
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || `Form service returned HTTP ${response.status}`);
      }

      contactForm.reset();
      status.textContent = "Thanks for reaching out. Your message was sent successfully.";
      submitButton.disabled = false;
      submitButton.textContent = "Send Message";
    } catch (error) {
      console.error("Failed to send contact form:", error);
      status.className = "form-error";
      status.textContent = "We couldn't send your message. Please try again or email lemmerranch@gmail.com.";
      submitButton.disabled = false;
      submitButton.textContent = "Send Message";
    }
  });
}

function navigate(page) {
  const hash = `#${page.toLowerCase().replace(/\s+/g, "-")}`;
  if (window.location.hash !== hash) {
    window.location.hash = hash;
    return;
  }
  renderPage(page);
}

function renderRoute() {
  const route = window.location.hash.slice(1);
  if (route.startsWith("animal/")) {
    renderAnimal(decodeURIComponent(route.slice("animal/".length)));
    return;
  }

  const page = [...document.querySelectorAll(".nav-btn")]
    .map((btn) => btn.dataset.page)
    .find((label) => label.toLowerCase().replace(/\s+/g, "-") === route);
  renderPage(page || "Home");
}

function renderPage(page) {
  currentPage = page;
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    const isCurrentPage = btn.dataset.page === page;
    btn.classList.toggle("active", isCurrentPage);
    if (isCurrentPage) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  const main = document.getElementById("app");
  if (page === "Home") {
    renderHome();
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  main.classList.remove("full-bleed");

	if (page === "Contact Us") {
    const successMessage = contactFormSubmitted
      ? `<p class="form-success" role="status">Thanks for reaching out. Your message was sent successfully.</p>`
      : "";
    contactFormSubmitted = false;
    main.innerHTML = `
      <div class="detail-box contact-box">
        <h1>Contact Lemmer Ranch</h1>
        <p class="meta">Edgar, WI 54426 (Marathon County)</p>
        <p style="margin-bottom: 18px;">
          Interested in our foundation Texas Longhorn program arriving Summer 2027, or want to connect about bloodlines and availability? Send us a message below.
        </p>
        ${successMessage}

        <form class="contact-form" action="https://formsubmit.co/ajax/lemmerranch@gmail.com" method="POST">
          <input type="hidden" name="_subject" value="New Inquiry from Lemmer Ranch Website" />
          <input type="hidden" name="_template" value="table" />
          <input type="hidden" name="_captcha" value="false" />
          <input type="text" name="_honey" style="display:none" />

          <div class="form-grid">
            <label>
              Your Name *
              <input type="text" name="name" required placeholder="John Doe" />
            </label>
            <label>
              Email Address *
              <input type="email" name="email" required placeholder="you@example.com" />
            </label>
          </div>

          <label style="display:block; margin-top:12px;">
            Phone (optional)
            <input type="tel" name="phone" placeholder="(715) 555-0123" />
          </label>

          <label style="display:block; margin-top:12px;">
            Message *
            <textarea name="message" rows="5" required placeholder="Tell us what you're looking for..."></textarea>
          </label>

          <button type="submit" class="btn-primary" style="margin-top:16px;">Send Message</button>
        </form>
        <p id="contactFormStatus" class="form-success" role="status" aria-live="polite" hidden></p>

        <p class="muted" style="margin-top: 18px; margin-bottom: 0;">
          Or email us directly at <a href="mailto:lemmerranch@gmail.com">lemmerranch@gmail.com</a>
        </p>
      </div>
    `;
  } else if (page === "Gallery") {
    const photos = ranchData.cattle.filter((c) => c.photo);
    main.innerHTML = `
      <h1 style="margin-bottom:16px; color:var(--brand-dark);">Ranch Gallery</h1>
      ${
        photos.length === 0
          ? `<p class="muted">No gallery photos added yet.</p>`
          : `<div class="grid">${photos.map(renderCard).join("")}</div>`
      }
    `;
  } else if (page === "Sale Pen") {
    const forSale = ranchData.cattle.filter((c) => c.forSale);
    main.innerHTML = `
      <h1 style="margin-bottom:16px; color:var(--brand-dark);">Sale Pen</h1>
      ${
        forSale.length === 0
          ? `<div class="detail-box"><p class="muted">No cattle currently listed for sale. Check back after our foundation herd arrives in Summer 2027, or email <a href="mailto:lemmerranch@gmail.com">lemmerranch@gmail.com</a>.</p></div>`
          : `<div class="grid">${forSale.map(renderCard).join("")}</div>`
      }
    `;
  } else {
    const list = ranchData.cattle.filter((c) => c.category === page);
    main.innerHTML = `
      <h1 style="margin-bottom:16px; color:var(--brand-dark);">${escapeHtml(page)}</h1>
      ${
        list.length === 0
          ? `<div class="detail-box"><p class="muted">No ${page.toLowerCase()} listed yet.</p></div>`
          : `<div class="grid">${list.map(renderCard).join("")}</div>`
      }
    `;
  }

  main.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderHome() {
  const main = document.getElementById("app");
  main.classList.add("full-bleed");

  const featured = ranchData.cattle.filter((c) => c.category === "Cows").slice(0, 2);
  const spotlightPhoto = safeImageUrl(featured[0]?.photo) ||
    "https://placehold.co/600x600/3b2f2f/f5efe6?text=Lemmer+Ranch";

  main.innerHTML = `
    <section class="hero-banner" id="heroBanner" style="background-image: url('${heroSlides[currentSlide]}');">
      <div class="hero-overlay">
        <p class="hero-kicker">WELCOME TO</p>
        <h1 class="hero-title">LEMMER<br />RANCH</h1>
        <div class="hero-dots" id="heroDots">
          ${heroSlides
            .map(
              (_, i) =>
                `<button class="hero-dot ${i === currentSlide ? "active" : ""}" data-hero-slide="${i}" aria-label="Show slide ${i + 1}"></button>`
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="spotlight-band">
      <div class="spotlight-circle">
        <img src="${spotlightPhoto}" alt="Featured Texas Longhorn" />
      </div>
      <h3>Featured Foundation Herd</h3>
      <p>Edgar, Wisconsin (Marathon County) • Arriving Summer 2027</p>
      <a class="btn-primary" href="#cows">View Foundation Cows</a>
    </section>

    <section class="ranch-bio-band">
      <div class="ranch-bio-inner">
        <h2>Our Ranch</h2>
        <p>
          Located in Edgar, Wisconsin, Lemmer Ranch is dedicated to building a foundation herd of registered Texas Longhorn cattle with an emphasis on proven genetics, horn growth, color, and rotational grazing efficiency.
        </p>
        <a class="btn-primary" href="#contact-us">Contact</a>
      </div>
    </section>
  `;
}

function setHeroSlide(index) {
  if (!Number.isInteger(index) || index < 0 || index >= heroSlides.length) return;
  currentSlide = index;
  const banner = document.getElementById("heroBanner");
  if (banner) banner.style.backgroundImage = `url('${heroSlides[currentSlide]}')`;
  document.querySelectorAll(".hero-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === currentSlide);
  });
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function safeImageUrl(value) {
  const url = String(value ?? "").trim();
  if (!url) return "";

  try {
    const parsedUrl = new URL(url, window.location.href);
    if (["http:", "https:"].includes(parsedUrl.protocol)) return url;
    console.warn("Ignoring cattle photo URL with an unsupported protocol:", url);
    return "";
  } catch (error) {
    console.warn("Ignoring invalid cattle photo URL:", error);
    return "";
  }
}

function renderCard(animal) {
  const photo = escapeHtml(safeImageUrl(animal.photo));
  return `
    <div class="card">
      <button type="button" class="card-image-link" data-animal-id="${escapeHtml(animal.id)}" aria-label="View ${escapeHtml(animal.name)} details">
        <img src="${photo}" alt="" loading="lazy" decoding="async" />
      </button>
      <div class="card-body">
        <span class="badge">${escapeHtml(animal.category)}${animal.status ? " • " + escapeHtml(animal.status) : ""}</span>
        <h3>${escapeHtml(animal.name)}</h3>
        <p class="meta">${escapeHtml(animal.regNumber)}${animal.dob ? " • DOB: " + escapeHtml(animal.dob) : ""}</p>
        <p style="font-size:0.9rem; margin-bottom:12px;">${escapeHtml(animal.description)}</p>
        <button class="btn-secondary" style="margin-top:auto;" data-animal-id="${escapeHtml(animal.id)}">View Pedigree &amp; Details</button>
      </div>
    </div>
  `;
}

function findAnimalById(id) {
  return id ? ranchData.cattle.find((c) => c.id === id) : null;
}

function resolveAncestor(refObj) {
  if (!refObj) return null;
  const key = refObj.ref || refObj.id;
  const inCattle = key ? findAnimalById(key) : null;
  const inAncestors = key ? ranchData.ancestors?.[key] : null;

  return {
    id: inCattle?.id || null,
    name: inCattle?.name || inAncestors?.name || refObj.name || "",
    reg: inCattle?.regNumber || inAncestors?.regNumber || refObj.reg || "",
    photo: inCattle?.photo || inAncestors?.photo || refObj.photo || ""
  };
}

function renderPedCell(refObj, fallbackLabel) {
  const data = resolveAncestor(refObj);
  const name = data?.name || fallbackLabel || "Unknown";
  const reg = data?.reg || "";
  const photo = safeImageUrl(data?.photo);
  const isClickable = Boolean(data?.id);

  const imgHtml = photo
    ? `<img src="${escapeHtml(photo)}" alt="${escapeHtml(name)}" loading="lazy" decoding="async" />`
    : "";

  if (isClickable) {
    return `
      <button type="button" class="ped-link" data-animal-id="${escapeHtml(data.id)}" title="View ${escapeHtml(name)}">
        ${imgHtml}
        <span class="ped-name">${escapeHtml(name)} &rarr;</span>
        <span class="ped-reg">${escapeHtml(reg)}</span>
      </button>
    `;
  }

  return `
    <div>
      ${imgHtml}
      <div class="ped-name">${escapeHtml(name)}</div>
      <div class="ped-reg">${escapeHtml(reg)}</div>
    </div>
  `;
}

function viewAnimal(id) {
  const hash = `#animal/${encodeURIComponent(id)}`;
  if (window.location.hash !== hash) {
    window.location.hash = hash;
    return;
  }
  renderAnimal(id);
}

function renderAnimal(id) {
  const animal = findAnimalById(id);
  if (!animal) return;

  const main = document.getElementById("app");
  main.classList.remove("full-bleed");

  const p = animal.pedigree || {};
  const progeny = ranchData.cattle.filter((c) => c.sireId === id || c.damId === id);
  const photo = safeImageUrl(animal.photo);

  main.innerHTML = `
    <a class="btn-secondary" style="margin-bottom:16px;" href="#${currentPage.toLowerCase().replace(/\s+/g, "-")}">&larr; Back to ${escapeHtml(currentPage)}</a>
    <div class="detail-box">
      <div class="detail-top">
        ${
          photo
            ? `<a class="detail-photo-link" href="${escapeHtml(photo)}" target="_blank" rel="noopener noreferrer" aria-label="Open full-size photo of ${escapeHtml(animal.name)}">
                <img src="${escapeHtml(photo)}" alt="${escapeHtml(animal.name)}" />
              </a>`
            : ""
        }
        <div>
          <span class="badge">${escapeHtml(animal.category)} • ${escapeHtml(animal.status || "Active")}</span>
          <h1>${escapeHtml(animal.name)}</h1>
          <p class="meta">${escapeHtml(animal.regNumber)} • DOB: ${escapeHtml(animal.dob)} • Horn TTT: ${escapeHtml(animal.hornTipToTip || "TBD")}</p>
          <p style="margin-bottom:14px;">${escapeHtml(animal.description)}</p>
          ${animal.forSale ? `<p><strong>Price:</strong> ${escapeHtml(animal.price || "Private Treaty")}</p>` : ""}
        </div>
      </div>

      <h3>3-Generation Photo Pedigree</h3>
      <p class="muted">Click any highlighted animal to view its pedigree and progeny.</p>
      <table class="pedigree-table">
        <tr>
          <td rowspan="4">${renderPedCell(p.sire || (animal.sireId ? { id: animal.sireId } : null), "Unknown Sire")}</td>
          <td rowspan="2">${renderPedCell(p.ss, "Unknown SS")}</td>
          <td>${renderPedCell(p.sss, "Unknown")}</td>
        </tr>
        <tr><td>${renderPedCell(p.ssd, "Unknown")}</td></tr>
        <tr>
          <td rowspan="2">${renderPedCell(p.sd, "Unknown SD")}</td>
          <td>${renderPedCell(p.sds, "Unknown")}</td>
        </tr>
        <tr><td>${renderPedCell(p.sdd, "Unknown")}</td></tr>
        <tr>
          <td rowspan="4">${renderPedCell(p.dam || (animal.damId ? { id: animal.damId } : null), "Unknown Dam")}</td>
          <td rowspan="2">${renderPedCell(p.ds, "Unknown DS")}</td>
          <td>${renderPedCell(p.dss, "Unknown")}</td>
        </tr>
        <tr><td>${renderPedCell(p.dsd, "Unknown")}</td></tr>
        <tr>
          <td rowspan="2">${renderPedCell(p.dd, "Unknown DD")}</td>
          <td>${renderPedCell(p.dds, "Unknown")}</td>
        </tr>
        <tr><td>${renderPedCell(p.ddd, "Unknown")}</td></tr>
      </table>

      <h3>Progeny (${progeny.length})</h3>
      ${
        progeny.length === 0
          ? `<p class="muted" style="margin-top:6px;">No calves recorded yet for ${escapeHtml(animal.name)}.</p>`
          : `<div class="grid" style="margin-top:10px;">${progeny.map(renderCard).join("")}</div>`
      }
    </div>
  `;

  main.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

init();