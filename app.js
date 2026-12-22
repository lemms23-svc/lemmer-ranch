let ranchData = { ranchInfo: {}, cattle: [] };
let currentPage = "Home";

async function loadData() {
  try {
    const res = await fetch("cattle.json");
    ranchData = await res.json();
    renderPage("Home");
  } catch (err) {
    document.getElementById("app").innerHTML =
      `<p>Could not load <code>cattle.json</code>. Please run via a local server or GitHub Pages.</p>`;
  }
}

function navigate(page) {
  currentPage = page;
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === page);
  });
  renderPage(page);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderPage(page) {
  const app = document.getElementById("app");
  if (page === "Home") {
    app.innerHTML = `
      <section class="hero">
        <h2>Welcome to Lemmer Ranch</h2>
        <p>Located in Edgar, Wisconsin (Marathon County), STL Properties LLC is building a foundation herd of registered Texas Longhorn cattle focused on proven genetics, horn growth, color, and rotational grazing efficiency.</p>
        <button class="btn-primary" onclick="navigate('Cows')">View Foundation Cows</button>
      </section>
      <h2 style="margin-bottom:14px;">Featured Foundation Herd (Arriving Summer 2027)</h2>
      <div class="grid">
        ${ranchData.cattle.map(renderCard).join("")}
      </div>
    `;
    return;
  }

  if (page === "Contact Us") {
    app.innerHTML = `
      <div class="detail-box">
        <h2>Contact Lemmer Ranch</h2>
        <p class="meta" style="margin-top:8px;">STL Properties LLC • Edgar, Wisconsin (Marathon County)</p>
        <p style="margin:12px 0;">For inquiries about our upcoming Texas Longhorn herd or future availability, please reach out directly:</p>
        <p><strong>Email:</strong> <a href="mailto:lemms23@gmail.com">lemms23@gmail.com</a></p>
      </div>
    `;
    return;
  }

  if (page === "Gallery") {
    const photos = ranchData.cattle.flatMap((c) =>
      (c.gallery || [c.photo]).map((url) => ({ name: c.name, id: c.id, url }))
    );
    app.innerHTML = `
      <h2 style="margin-bottom:14px;">Herd Photo Gallery</h2>
      <div class="grid">
        ${photos.map((p) => `
          <div class="card">
            <img src="${p.url}" alt="${p.name}" onclick="viewAnimal('${p.id}')" />
            <div class="card-body"><strong>${p.name}</strong></div>
          </div>
        `).join("")}
      </div>
    `;
    return;
  }

  // Category Filtering
  let filtered = [];
  if (page === "Sale Pen") {
    filtered = ranchData.cattle.filter((c) => c.forSale);
  } else {
    filtered = ranchData.cattle.filter((c) => c.category === page);
  }

  if (filtered.length === 0) {
    app.innerHTML = `
      <div class="hero">
        <h2>${page}</h2>
        <p>No animals currently listed under ${page}. Check back as our foundation herd arrives in Summer 2027.</p>
      </div>
    `;
    return;
  }

  app.innerHTML = `
    <h2 style="margin-bottom:14px;">${page}</h2>
    <div class="grid">${filtered.map(renderCard).join("")}</div>
  `;
}

function renderCard(animal) {
  return `
    <div class="card">
      <img src="${animal.photo}" alt="${animal.name}" onclick="viewAnimal('${animal.id}')" />
      <div class="card-body">
        ${animal.status ? `<span class="badge">${animal.status}</span>` : ""}
        <h3>${animal.name}</h3>
        <div class="meta">${animal.regNumber} • DOB: ${animal.dob}</div>
        <p style="font-size:0.9rem; margin-bottom:14px; flex:1;">${animal.description}</p>
        <button class="btn-secondary" onclick="viewAnimal('${animal.id}')">View Pedigree & Progeny</button>
      </div>
    </div>
  `;
}

function viewAnimal(id) {
  const animal = ranchData.cattle.find((c) => c.id === id);
  if (!animal) return;
  const p = animal.pedigree || {};
  const progeny = ranchData.cattle.filter((c) => c.sireId === id || c.damId === id);

  document.getElementById("app").innerHTML = `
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
      <table class="pedigree-table">
        <tr>
          <td rowspan="4">
            ${p.sire?.photo ? `<img src="${p.sire.photo}" alt="${p.sire.name}" />` : ""}
            <div class="ped-name">${p.sire?.name || "Unknown Sire"}</div>
            <div class="ped-reg">${p.sire?.reg || ""}</div>
          </td>
          <td rowspan="2">
            ${p.ss?.photo ? `<img src="${p.ss.photo}" alt="${p.ss.name}" />` : ""}
            <div class="ped-name">${p.ss?.name || ""}</div>
            <div class="ped-reg">${p.ss?.reg || ""}</div>
          </td>
          <td>${p.sss?.name || ""}</td>
        </tr>
        <tr><td>${p.ssd?.name || ""}</td></tr>
        <tr>
          <td rowspan="2">
            ${p.sd?.photo ? `<img src="${p.sd.photo}" alt="${p.sd.name}" />` : ""}
            <div class="ped-name">${p.sd?.name || ""}</div>
            <div class="ped-reg">${p.sd?.reg || ""}</div>
          </td>
          <td>${p.sds?.name || ""}</td>
        </tr>
        <tr><td>${p.sdd?.name || ""}</td></tr>
        <tr>
          <td rowspan="4">
            ${p.dam?.photo ? `<img src="${p.dam.photo}" alt="${p.dam.name}" />` : ""}
            <div class="ped-name">${p.dam?.name || "Unknown Dam"}</div>
            <div class="ped-reg">${p.dam?.reg || ""}</div>
          </td>
          <td rowspan="2">
            ${p.ds?.photo ? `<img src="${p.ds.photo}" alt="${p.ds.name}" />` : ""}
            <div class="ped-name">${p.ds?.name || ""}</div>
            <div class="ped-reg">${p.ds?.reg || ""}</div>
          </td>
          <td>${p.dss?.name || ""}</td>
        </tr>
        <tr><td>${p.dsd?.name || ""}</td></tr>
        <tr>
          <td rowspan="2">
            ${p.dd?.photo ? `<img src="${p.dd.photo}" alt="${p.dd.name}" />` : ""}
            <div class="ped-name">${p.dd?.name || ""}</div>
            <div class="ped-reg">${p.dd?.reg || ""}</div>
          </td>
          <td>${p.dds?.name || ""}</td>
        </tr>
        <tr><td>${p.ddd?.name || ""}</td></tr>
      </table>

      <h3>Progeny (${progeny.length})</h3>
      ${
        progeny.length === 0
          ? `<p class="muted" style="margin-top:6px;">No calves recorded yet for ${animal.name}.</p>`
          : `<div class="grid" style="margin-top:10px;">${progeny.map(renderCard).join("")}</div>`
      }
    </div>
  `;
}

// Nav & Admin Modal Wiring
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => navigate(btn.dataset.page));
});

const adminModal = document.getElementById("adminModal");
document.getElementById("loginToggleBtn").addEventListener("click", () => {
  const pass = prompt("Enter Ranch Admin Passcode (local helper):");
  if (pass === "lemmer2027") adminModal.classList.remove("hidden");
  else if (pass !== null) alert("Incorrect passcode.");
});
document.getElementById("closeAdminBtn").addEventListener("click", () => {
  adminModal.classList.add("hidden");
});

document.getElementById("adminForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const entry = {
    id: "lr-" + Date.now(),
    name: document.getElementById("aName").value,
    category: document.getElementById("aCategory").value,
    regNumber: document.getElementById("aReg").value || "TLBAA #PENDING",
    dob: document.getElementById("aDob").value || "2027-01-01",
    forSale: document.getElementById("aForSale").value === "true",
    photo: document.getElementById("aPhoto").value || "https://placehold.co/800x600/3b2f2f/f5efe6?text=New+Animal",
    description: document.getElementById("aDesc").value,
    sireId: document.getElementById("aSireId").value,
    damId: document.getElementById("aDamId").value
  };
  const out = document.getElementById("jsonOutput");
  out.textContent = JSON.stringify(entry, null, 2);
  out.classList.remove("hidden");
});

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("open");
});

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("mainNav").classList.remove("open");
  });
});

loadData();
