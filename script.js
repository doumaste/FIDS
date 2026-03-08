const USERS = [
  { username: "admin", password: "admin123", role: "admin" },
  { username: "user", password: "user123", role: "user" }
];

const DEFAULT_FLIGHTS = [
  { id: 1, flightNumber: "GA100", airline: "Garuda Indonesia", city: "Jakarta", time: "2026-03-08 08:00", terminal: "1", gate: "A1", status: "On Time", type: "departure" },
  { id: 2, flightNumber: "QZ220", airline: "AirAsia", city: "Bali", time: "2026-03-08 10:15", terminal: "2", gate: "B4", status: "Boarding", type: "departure" },
  { id: 3, flightNumber: "JT301", airline: "Lion Air", city: "Surabaya", time: "2026-03-08 09:30", terminal: "1", gate: "C2", status: "Landed", type: "arrival" },
  { id: 4, flightNumber: "SJ550", airline: "Sriwijaya Air", city: "Medan", time: "2026-03-08 11:10", terminal: "3", gate: "D1", status: "Delayed", type: "arrival" }
];

const state = {
  user: null,
  flights: JSON.parse(localStorage.getItem("fids-flights") || "null") || DEFAULT_FLIGHTS,
  nextId: Number(localStorage.getItem("fids-next-id") || "5")
};

const el = {
  flash: document.getElementById("flash"),
  loginSection: document.getElementById("loginSection"),
  dashboardSection: document.getElementById("dashboardSection"),
  adminFormSection: document.getElementById("adminFormSection"),
  sessionInfo: document.getElementById("sessionInfo"),
  departureTable: document.getElementById("departureTable"),
  arrivalTable: document.getElementById("arrivalTable"),
  loginForm: document.getElementById("loginForm"),
  flightForm: document.getElementById("flightForm")
};

function saveFlights() {
  localStorage.setItem("fids-flights", JSON.stringify(state.flights));
  localStorage.setItem("fids-next-id", String(state.nextId));
}

function flash(message, type = "success") {
  el.flash.innerHTML = `<div class="flash ${type}">${message}</div>`;
  setTimeout(() => (el.flash.innerHTML = ""), 2500);
}

function formatRow(flight, isAdmin) {
  return `
    <tr>
      <td>${flight.flightNumber}</td>
      <td>${flight.airline}</td>
      <td>${flight.city}</td>
      <td>${flight.time}</td>
      <td>${flight.terminal}</td>
      <td>${flight.gate}</td>
      <td><span class="status">${flight.status}</span></td>
      <td>${isAdmin ? `<button class="danger" data-delete-id="${flight.id}">Hapus</button>` : "-"}</td>
    </tr>
  `;
}

function renderFlights() {
  const isAdmin = state.user?.role === "admin";
  document.querySelectorAll(".admin-col").forEach((col) => {
    col.style.display = isAdmin ? "table-cell" : "none";
  });

  const departures = state.flights.filter((f) => f.type === "departure");
  const arrivals = state.flights.filter((f) => f.type === "arrival");

  el.departureTable.innerHTML = departures.length
    ? departures.map((f) => formatRow(f, isAdmin)).join("")
    : `<tr><td colspan="8">Belum ada jadwal keberangkatan.</td></tr>`;

  el.arrivalTable.innerHTML = arrivals.length
    ? arrivals.map((f) => formatRow(f, isAdmin)).join("")
    : `<tr><td colspan="8">Belum ada jadwal kedatangan.</td></tr>`;

  if (isAdmin) {
    document.querySelectorAll("[data-delete-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.deleteId);
        state.flights = state.flights.filter((f) => f.id !== id);
        saveFlights();
        renderFlights();
        flash("Jadwal berhasil dihapus.");
      });
    });
  }
}

function render() {
  const isLoggedIn = !!state.user;
  el.loginSection.classList.toggle("hidden", isLoggedIn);
  el.dashboardSection.classList.toggle("hidden", !isLoggedIn);

  if (isLoggedIn) {
    const isAdmin = state.user.role === "admin";
    el.adminFormSection.classList.toggle("hidden", !isAdmin);
    el.sessionInfo.classList.remove("hidden");
    el.sessionInfo.innerHTML = `<span>${state.user.username} (${state.user.role})</span><a href="#" id="logoutBtn">Logout</a>`;
    document.getElementById("logoutBtn").addEventListener("click", (e) => {
      e.preventDefault();
      state.user = null;
      flash("Logout berhasil.");
      render();
    });
    renderFlights();
  } else {
    el.sessionInfo.classList.add("hidden");
    el.sessionInfo.innerHTML = "";
  }
}

el.loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const found = USERS.find((u) => u.username === username && u.password === password);

  if (!found) {
    flash("Username atau password salah.", "error");
    return;
  }

  state.user = { username: found.username, role: found.role };
  flash(`Login berhasil sebagai ${found.role}.`);
  render();
});

el.flightForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (state.user?.role !== "admin") return;

  const fd = new FormData(el.flightForm);
  const time = String(fd.get("time") || "").trim();
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(time)) {
    flash("Format waktu harus YYYY-MM-DD HH:MM", "error");
    return;
  }

  const newFlight = {
    id: state.nextId++,
    flightNumber: String(fd.get("flightNumber") || "").trim().toUpperCase(),
    airline: String(fd.get("airline") || "").trim(),
    city: String(fd.get("city") || "").trim(),
    time,
    terminal: String(fd.get("terminal") || "").trim(),
    gate: String(fd.get("gate") || "").trim().toUpperCase(),
    status: String(fd.get("status") || "").trim(),
    type: String(fd.get("type") || "").trim()
  };

  state.flights.push(newFlight);
  saveFlights();
  el.flightForm.reset();
  renderFlights();
  flash("Jadwal penerbangan berhasil ditambahkan.");
});

render();
