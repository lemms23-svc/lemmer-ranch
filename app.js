let ranchData = { ancestors: {}, cattle: [] };
let currentPage = "Home";

const heroSlides = [
  "https://placehold.co/1600x900/3b2f2f/f5efe6?text=Add+Pasture+Hero+Photo+1",
  "https://placehold.co/1600x900/4a3b32/f5efe6?text=Add+Pasture+Hero+Photo+2",
  "https://placehold.co/1600x900/2f3b32/f5efe6?text=Add+Pasture+Hero+Photo+3"
];
let currentSlide = 0;

async function init() {
  try {
    const res = await fetch("cattle.json");
    ranchData = await res.json();
  } catch (err) {
    console.error("Failed to load cattle.json:", err);
  }
  bindEvents();
  navigate("Home");
}

function bindEvents() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigate(btn.dataset.page);
      document.getElementById("mainNav").classList.remove("open");
    });
  });

  const menuToggle = document.getElementById("menuToggle");
  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      document.getElementById("mainNav").classList.toggle("open");
    });
  }

  const loginBtn = document.getElementById("loginToggleBtn");
  const modal = document.getElementById("adminModal");
  const closeBtn = document.getElementById("closeAdminBtn");
  const form = document.getElementById("adminForm");

  if (loginBtn && modal) {
    loginBtn.addEventListener("click", () => modal.classList.remove("hidden"));
  }
  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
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
}

function navigate(page) {
  currentPage = page;
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === page);
  });

  const main = document.getElementById("app");
  if (page === "Home") {
    renderHome();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  main.classList.remove("full-bleed");

	if (page === "Contact Us") {
		main.innerHTML = `
		  <div class="detail-box contact-box">
			<h2>Contact Lemmer Ranch</h2>
			<p class="meta">Edgar, WI 54426 (Marathon County)</p>
			<p style="margin-bottom: 18px;">
			  Interested in our foundation Texas Longhorn program arriving Summer 2027, or want to connect about bloodlines and availability? Send us a message below.
			</p>

			<form class="contact-form" action="https://formsubmit.co/lemmerranch@gmail.com" method="POST">
			  <!-- FormSubmit settings -->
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

			<p class="muted" style="margin-top: 18px; margin-bottom: 0;">
			  Or email us directly at <a href="mailto:lemmerranch@gmail.com">lemmerranch@gmail.com</a>
			</p>
		  </div>
		`;
		const form = document.querySelector(".contact-form");
		if (form) {
		  form.addEventListener("submit", async (e) => {
			e.preventDefault();
			const btn = form.querySelector("button[type='submit']");
			const originalText = btn.textContent;
			btn.disabled = true;
			btn.textContent = "Sending...";

			let status = form.querySelector(".form-status");
			if (!status) {
			  status = document.createElement("p");
			  status.className = "form-status";
			  status.style.marginTop = "12px";
			  form.appendChild(status);
			}

			try {
			  const res = await fetch("https://formsubmit.co/ajax/lemmerranch@gmail.com", {
				method: "POST",
				headers: { Accept: "application/json" },
				body: new FormData(form)
			  });
			  const data = await res.json();
			  if (res.ok) {
				status.textContent = "Thanks! Your message has been sent to Lemmer Ranch.";
				status.style.color = "#2e6b3e";
				form.reset();
			  } else {
				status.textContent = data.message || "Something went wrong. Please email lemmerranch@gmail.com directly.";
				status.style.color = "#8b1e24";
			  }
			} catch (err) {
			  status.textContent = "Could not send right now. Please email lemmerranch@gmail.com directly.";
			  status.style.color = "#8b1e24";
			} finally {
			  btn.disabled = false;
			  btn.textContent = originalText;
			}
		  });
		}
	  }
	else if (page === "Gallery") {
    const photos = ranchData.cattle.filter((c) => c.photo);
    main.innerHTML = `
      <h2 style="margin-bottom:16px; color:var(--brand-dark);">Ranch Gallery</h2>
      ${
        photos.length === 0
          ? `<p class="muted">No gallery photos added yet.</p>`
          : `<div class="grid">${photos.map(renderCard).join("")}</div>`
      }
    `;
  } else if (page === "Sale Pen") {
    const forSale = ranchData.cattle.filter((c) => c.forSale);
    main.innerHTML = `
      <h2 style="margin-bottom:16px; color:var(--brand-dark);">Sale Pen</h2>
      ${
        forSale.length === 0
          ? `<div class="detail-box"><p class="muted">No cattle currently listed for sale. Check back after our foundation herd arrives in Summer 2027, or email <a href="mailto:lemmerranch@gmail.com">lemmerranch@gmail.com</a>.</p></div>`
          : `<div class="grid">${forSale.map(renderCard).join("")}</div>`
      }
    `;
  } else {
    const list = ranchData.cattle.filter((c) => c.category === page);
    main.innerHTML = `
      <h2 style="margin-bottom:16px; color:var(--brand-dark);">${page}</h2>
      ${
        list.length === 0
          ? `<div class="detail-box"><p class="muted">No ${page.toLowerCase()} listed yet.</p></div>`
          : `<div class="grid">${list.map(renderCard).join("")}</div>`
      }
    `;
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderHome() {
  const main = document.getElementById("app");
  main.classList.add("full-bleed");

  const featured = ranchData.cattle.filter((c) => c.category === "Cows").slice(0, 2);
  const spotlightPhoto =
    featured[0]?.photo || "https://placehold.co/600x600/3b2f2f/f5efe6?text=Lemmer+Ranch";

  main.innerHTML = `
    <section class="hero-banner" id="heroBanner" style="background-image: url('${heroSlides[currentSlide]}');">
      <div class="hero-overlay">
        <p class="hero-kicker">WELCOME TO</p>
        <h2 class="hero-title">LEMMER<br />RANCH</h2>
        <div class="hero-dots" id="heroDots">
          ${heroSlides
            .map(
              (_, i) =>
                `<button class="hero-dot ${i === currentSlide ? "active" : ""}" onclick="setHeroSlide(${i})" aria-label="Slide ${i + 1}"></button>`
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
      <button class="btn-primary" onclick="navigate('Cows')">View Foundation Cows</button>
    </section>

    <section class="ranch-bio-band">
      <div class="ranch-bio-inner">
        <h2>Our Ranch</h2>
        <p>
          Located in Edgar, Wisconsin, Lemmer Ranch is dedicated to building a foundation herd of registered Texas Longhorn cattle with an emphasis on proven genetics, horn growth, color, and rotational grazing efficiency.
        </p>
        <button class="btn-primary" onclick="navigate('Contact Us')">Contact</button>
      </div>
    </section>
  `;
}

function setHeroSlide(index) {
  currentSlide = index;
  const banner = document.getElementById("heroBanner");
  if (banner) banner.style.backgroundImage = `url('${heroSlides[currentSlide]}')`;
  document.querySelectorAll(".hero-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === currentSlide);
  });
}

function renderCard(animal) {
  return `
    <div class="card">
      <img src="${animal.photo}" alt="${animal.name}" onclick="viewAnimal('${animal.id}')" />
      <div class="card-body">
        <span class="badge">${animal.category}${animal.status ? " • " + animal.status : ""}</span>
        <h3>${animal.name}</h3>
        <p class="meta">${animal.regNumber || ""}${animal.dob ? " • DOB: " + animal.dob : ""}</p>
        <p style="font-size:0.9rem; margin-bottom:12px;">${animal.description || ""}</p>
        <button class="btn-secondary" style="margin-top:auto;" onclick="viewAnimal('${animal.id}')">View Pedigree &amp; Details</button>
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
  const photo = data?.photo || "";
  const isClickable = Boolean(data?.id);

  const imgHtml = photo
    ? `<img src="${photo}" alt="${name}" />`
    : "";

  if (isClickable) {
    return `
      <div class="ped-link" onclick="viewAnimal('${data.id}')" title="View ${name}">
        ${imgHtml}
        <div class="ped-name">${name} &rarr;</div>
        <div class="ped-reg">${reg}</div>
      </div>
    `;
  }

  return `
    <div>
      ${imgHtml}
      <div class="ped-name">${name}</div>
      <div class="ped-reg">${reg}</div>
    </div>
  `;
}

function viewAnimal(id) {
  const animal = findAnimalById(id);
  if (!animal) return;

  const main = document.getElementById("app");
  main.classList.remove("full-bleed");

  const p = animal.pedigree || {};
  const progeny = ranchData.cattle.filter((c) => c.sireId === id || c.damId === id);

  main.innerHTML = `
    <button class="btn-secondary" style="margin-bottom:16px;" onclick="navigate('${currentPage}')">&larr; Back to ${currentPage}</button>
    <div class="detail-box">
      <div class="detail-top">
        <img src="${animal.photo}" alt="${animal.name}" />
        <div>
          <span class="badge">${animal.category} • ${animal.status || "Active"}</span>
          <h2>${animal.name}</h2>
          <p class="meta">${animal.regNumber} • DOB: ${animal.dob} • Horn TTT: ${animal.hornTipToTip || "TBD"}</p>
          <p style="margin-bottom:14px;">${animal.description}</p>
          ${animal.forSale ? `<p><strong>Price:</strong> ${animal.price || "Private Treaty"}</p>` : ""}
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
          ? `<p class="muted" style="margin-top:6px;">No calves recorded yet for ${animal.name}.</p>`
          : `<div class="grid" style="margin-top:10px;">${progeny.map(renderCard).join("")}</div>`
      }
    </div>
  `;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

init();