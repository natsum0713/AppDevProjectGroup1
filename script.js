// --- Staff Login Credentials ---
const staffAccount = {
  username: "barber",
  password: "pulidos",
  checkCredentials: function (inputUser, inputPass) {
    return this.username === inputUser && this.password === inputPass;
  }
};

// --- Temporary In-Memory Data (Replace with Node.js backend calls later) ---
const database = {
  appointments: [],
  customers: [],
  barbers: [],
  services: []
};

// --- Simple String & Validation Helpers ---
function trimText(text) {
  let start = 0;
  let end = text.length;

  while (start < end && text.charAt(start) === " ") {
    start++;
  }
  while (end > start && text.charAt(end - 1) === " ") {
    end--;
  }
  return text.substring(start, end);
}

function toUpperText(text) {
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let result = "";

  for (let i = 0; i < text.length; i++) {
    let ch = text.charAt(i);
    let pos = lower.indexOf(ch);
    if (pos != -1) {
      result += upper.charAt(pos);
    } else {
      result += ch;
    }
  }
  return result;
}

function isLettersOnly(text) {
  if (text.length === 0) {
    return false;
  }
  const allowed = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ ";
  for (let i = 0; i < text.length; i++) {
    if (allowed.indexOf(text.charAt(i)) === -1) {
      return false;
    }
  }
  return true;
}

function isDigitsOnly(text) {
  if (text.length === 0) {
    return false;
  }
  const digits = "0123456789";
  for (let i = 0; i < text.length; i++) {
    if (digits.indexOf(text.charAt(i)) === -1) {
      return false;
    }
  }
  return true;
}

function isValidPhone(phone) {
  return (
    phone.length === 11 &&
    phone.charAt(0) === "0" &&
    phone.charAt(1) === "9" &&
    isDigitsOnly(phone)
  );
}

function isValidAge(ageText) {
  return isDigitsOnly(ageText) && parseInt(ageText) >= 1;
}

function makeId(list, key, prefix) {
  let highest = 0;
  for (let i = 0; i < list.length; i++) {
    let idStr = list[i][key];
    let num = parseInt(idStr.substring(2, idStr.length));
    if (num > highest) {
      highest = num;
    }
  }

  let nextNum = highest + 1;
  if (nextNum < 10) {
    return prefix + "00" + nextNum;
  } else if (nextNum < 100) {
    return prefix + "0" + nextNum;
  } else {
    return prefix + nextNum;
  }
}

function getSelectedText(selectElement) {
  const options = selectElement.children;
  for (let option of options) {
    if (option.value === selectElement.value) {
      return option.textContent;
    }
  }
  return selectElement.value;
}

function convertToTimeInput(timeText) {
  switch (timeText) {
    case "9 AM": return "09:00";
    case "10 AM": return "10:00";
    case "11 AM": return "11:00";
    case "12 PM": return "12:00";
    case "1 PM": return "13:00";
    case "2 PM": return "14:00";
    case "3 PM": return "15:00";
    case "4 PM": return "16:00";
    case "5 PM": return "17:00";
    case "6 PM": return "18:00";
    case "7 PM": return "19:00";
    case "8 PM": return "20:00";
    case "9 PM": return "21:00";
    case "10 PM": return "22:00";
    default: return timeText;
  }
}

// --- Modal Open & Close Helpers ---
function openModal(modal) {
  modal.setAttribute("open", "");
  modal.style.position = "fixed";
  modal.style.top = "50%";
  modal.style.left = "50%";
  modal.style.transform = "translate(-50%, -50%)";
  modal.style.margin = "0";
  modal.style.zIndex = "100";
  modal.style.boxShadow =
    "0 0 0 100vmax rgba(28, 35, 26, 0.75), 0 24px 48px rgba(0, 0, 0, 0.35)";
}

function closeModal(modal) {
  modal.removeAttribute("open");
}

// --- Contact / Reservation Form ---
function setupReservationForm() {
  const form = document.getElementById("reservationForm");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const fullName = trimText(document.getElementById("fullname").value);
    const ageText = trimText(document.getElementById("age").value);
    const phone = trimText(document.getElementById("phonenumber").value);
    const helpSelect = document.getElementById("help");
    const dateValue = document.getElementById("date").value;
    const timeSelect = document.getElementById("time");
    const barberSelect = document.getElementById("barber");

    if (!isLettersOnly(fullName)) {
      alert("Full name must contain letters and spaces only.");
      return;
    }

    if (!isValidAge(ageText)) {
      alert("Please enter a valid age.");
      return;
    }

    if (!isValidPhone(phone)) {
      alert("Phone number must be 11 digits starting with 09 (e.g., 09171234567).");
      return;
    }

    let dateText = dateValue;
    if (dateText === "") {
      dateText = "TBD";
    }

    const serviceText = getSelectedText(helpSelect);
    const timeText = getSelectedText(timeSelect);
    const barberText = getSelectedText(barberSelect);

    const newCustomer = {
      CUS_ID: makeId(database.customers, "CUS_ID", "CU"),
      CUS_NAME: fullName,
      CUS_AGE: parseInt(ageText),
      CUS_PHONE: phone
    };
    database.customers.push(newCustomer);

    const newAppointment = {
      APT_ID: makeId(database.appointments, "APT_ID", "AP"),
      APT_DATE: dateText,
      APT_TIME: timeText,
      CUS_ID: newCustomer.CUS_ID,
      BRB_ID: barberText,
      SRV_ID: serviceText
    };
    database.appointments.push(newAppointment);

    renderTables();

    // Clear form fields back to default
    document.getElementById("fullname").value = "";
    document.getElementById("age").value = "";
    document.getElementById("phonenumber").value = "";
    helpSelect.value = "service";
    document.getElementById("date").value = "";
    timeSelect.value = "9am";
    barberSelect.value = "barber1";

    alert("Request sent! Your appointment reference ID is " + newAppointment.APT_ID + ".");
  });
}

// --- Staff Login Modal ---
function setupStaffLogin() {
  const loginBtn = document.getElementById("staffLoginBtn");
  const loginModal = document.getElementById("staff-login-modal");
  const closeBtn = document.getElementById("closeLoginModalBtn");
  const cancelBtn = document.getElementById("cancelLoginModalBtn");
  const loginForm = document.getElementById("staffLoginForm");
  const adminModal = document.getElementById("admin-panel-modal");
  const adminUserDisplay = document.getElementById("admin-username-display");

  if (!loginModal || !loginForm) {
    return;
  }

  if (loginBtn) {
    loginBtn.addEventListener("click", () => {
      document.getElementById("staff-username").value = "";
      document.getElementById("staff-password").value = "";
      openModal(loginModal);
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      closeModal(loginModal);
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      closeModal(loginModal);
    });
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const username = trimText(document.getElementById("staff-username").value);
    const password = document.getElementById("staff-password").value;

    if (staffAccount.checkCredentials(username, password)) {
      if (adminUserDisplay) {
        adminUserDisplay.textContent = username;
      }
      document.getElementById("staff-username").value = "";
      document.getElementById("staff-password").value = "";
      closeModal(loginModal);

      if (adminModal) {
        renderTables();
        openModal(adminModal);
      }
    } else {
      alert("Invalid username or password.");
    }
  });
}

// --- Render Admin Tables ---
function renderTables() {
  const adminModal = document.getElementById("admin-panel-modal");
  if (!adminModal) {
    return;
  }

  document.getElementById("count-appointment").textContent = database.appointments.length;
  document.getElementById("count-customer").textContent = database.customers.length;
  document.getElementById("count-barber").textContent = database.barbers.length;
  document.getElementById("count-service").textContent = database.services.length;

  // Appointments Table
  const aptBody = document.getElementById("appointment-table-body");
  let aptHtml = "";
  for (let i = 0; i < database.appointments.length; i++) {
    let { APT_ID, APT_DATE, APT_TIME, CUS_ID, BRB_ID, SRV_ID } = database.appointments[i];
    aptHtml +=
      "<tr>" +
        "<td>" + APT_ID + "</td>" +
        "<td>" + APT_DATE + "</td>" +
        "<td>" + APT_TIME + "</td>" +
        "<td>" + CUS_ID + "</td>" +
        "<td>" + BRB_ID + "</td>" +
        "<td>" + SRV_ID + "</td>" +
        '<td><button type="button" data-index="' + i + '">Select ID</button></td>' +
      "</tr>";
  }
  aptBody.innerHTML = aptHtml;

  const aptButtons = aptBody.querySelectorAll("button");
  aptButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = parseInt(button.getAttribute("data-index"));
      const { APT_ID, APT_DATE, APT_TIME, CUS_ID, BRB_ID, SRV_ID } = database.appointments[index];
      document.getElementById("update-apt-id").value = APT_ID;
      document.getElementById("update-apt-cus-id").value = CUS_ID;
      document.getElementById("update-apt-brb-id").value = BRB_ID;
      document.getElementById("update-apt-srv-id").value = SRV_ID;
      document.getElementById("update-apt-date").value = APT_DATE;
      document.getElementById("update-apt-time").value = convertToTimeInput(APT_TIME);
    });
  });

  // Customers Table
  const cusBody = document.getElementById("customer-table-body");
  let cusHtml = "";
  for (let i = 0; i < database.customers.length; i++) {
    let { CUS_ID, CUS_NAME, CUS_AGE, CUS_PHONE } = database.customers[i];
    cusHtml +=
      "<tr>" +
        "<td>" + CUS_ID + "</td>" +
        "<td>" + CUS_NAME + "</td>" +
        "<td>" + CUS_AGE + "</td>" +
        "<td>" + CUS_PHONE + "</td>" +
        '<td><button type="button" data-index="' + i + '">Select ID</button></td>' +
      "</tr>";
  }
  cusBody.innerHTML = cusHtml;

  const cusButtons = cusBody.querySelectorAll("button");
  cusButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = parseInt(button.getAttribute("data-index"));
      const { CUS_ID, CUS_NAME, CUS_AGE, CUS_PHONE } = database.customers[index];
      document.getElementById("update-cus-id").value = CUS_ID;
      document.getElementById("update-cus-name").value = CUS_NAME;
      document.getElementById("update-cus-age").value = CUS_AGE;
      document.getElementById("update-cus-phone").value = CUS_PHONE;
    });
  });

  // Barbers Table
  const brbBody = document.getElementById("barber-table-body");
  let brbHtml = "";
  for (let i = 0; i < database.barbers.length; i++) {
    let { BRB_ID, BRB_NAME } = database.barbers[i];
    brbHtml +=
      "<tr>" +
        "<td>" + BRB_ID + "</td>" +
        "<td>" + BRB_NAME + "</td>" +
        '<td><button type="button" data-index="' + i + '">Select ID</button></td>' +
      "</tr>";
  }
  brbBody.innerHTML = brbHtml;

  const brbButtons = brbBody.querySelectorAll("button");
  brbButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = parseInt(button.getAttribute("data-index"));
      const { BRB_ID, BRB_NAME } = database.barbers[index];
      document.getElementById("update-brb-id").value = BRB_ID;
      document.getElementById("update-brb-name").value = BRB_NAME;
    });
  });

  // Services Table
  const srvBody = document.getElementById("service-table-body");
  let srvHtml = "";
  for (let i = 0; i < database.services.length; i++) {
    let { SRV_ID, SRV_TYPE } = database.services[i];
    srvHtml +=
      "<tr>" +
        "<td>" + SRV_ID + "</td>" +
        "<td>" + SRV_TYPE + "</td>" +
        '<td><button type="button" data-index="' + i + '">Select ID</button></td>' +
      "</tr>";
  }
  srvBody.innerHTML = srvHtml;

  const srvButtons = srvBody.querySelectorAll("button");
  srvButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = parseInt(button.getAttribute("data-index"));
      const { SRV_ID } = database.services[index];
      document.getElementById("delete-srv-id").value = SRV_ID;
    });
  });
}

// --- Admin Panel Tabs & CRUD ---
function setupAdminPanel() {
  const adminModal = document.getElementById("admin-panel-modal");
  if (!adminModal) {
    return;
  }
  // Tab Switching
  const tabLinks = adminModal.querySelectorAll('nav a[href^="#tab-"]');
  const tabSections = adminModal.querySelectorAll('main > section[id^="tab-"]');

  tabLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const href = link.getAttribute("href");
      const targetId = href.substring(1, href.length);

      for (let tabLink of tabLinks) {
        tabLink.removeAttribute("class");
      }
      link.setAttribute("class", "active");

      for (let section of tabSections) {
        if (section.getAttribute("id") === targetId) {
          section.removeAttribute("hidden");
        } else {
          section.setAttribute("hidden", "");
        }
      }
    });
  });

  // Logout Button
  const logoutBtn = document.getElementById("adminLogoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (event) => {
      if (document.querySelector(".site-header")) {
        event.preventDefault();
        closeModal(adminModal);
      }
    });
  }

  // Update Appointment
  document.getElementById("updateAppointmentForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = toUpperText(trimText(document.getElementById("update-apt-id").value));
    const cusId = trimText(document.getElementById("update-apt-cus-id").value);
    const brbId = trimText(document.getElementById("update-apt-brb-id").value);
    const srvId = trimText(document.getElementById("update-apt-srv-id").value);
    const date = document.getElementById("update-apt-date").value;
    const time = document.getElementById("update-apt-time").value;

    let found = false;
    for (let i = 0; i < database.appointments.length; i++) {
      if (database.appointments[i].APT_ID === id) {
        let updated = { ...database.appointments[i] };
        if (cusId != "") updated.CUS_ID = cusId;
        if (brbId != "") updated.BRB_ID = brbId;
        if (srvId != "") updated.SRV_ID = srvId;
        if (date != "") updated.APT_DATE = date;
        if (time != "") updated.APT_TIME = time;
        database.appointments[i] = updated;
        found = true;
        break;
      }
    }

    if (!found) {
      alert("Appointment ID not found.");
      return;
    }

    renderTables();
    alert("Appointment updated.");
  });

  // Delete Appointment
  document.getElementById("deleteAppointmentForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = toUpperText(trimText(document.getElementById("delete-apt-id").value));
    const updatedList = [];
    let found = false;

    for (let i = 0; i < database.appointments.length; i++) {
      if (database.appointments[i].APT_ID === id) {
        found = true;
      } else {
        updatedList.push(database.appointments[i]);
      }
    }

    if (!found) {
      alert("Appointment ID not found.");
      return;
    }

    if (!confirm("Are you sure you want to delete appointment " + id + "?")) {
      return;
    }

    database.appointments = updatedList;
    document.getElementById("delete-apt-id").value = "";
    renderTables();
    alert("Appointment deleted.");
  });

  // Update Customer
  document.getElementById("updateCustomerForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = toUpperText(trimText(document.getElementById("update-cus-id").value));
    const name = trimText(document.getElementById("update-cus-name").value);
    const ageText = trimText(document.getElementById("update-cus-age").value);
    const phone = trimText(document.getElementById("update-cus-phone").value);

    let index = -1;
    for (let i = 0; i < database.customers.length; i++) {
      if (database.customers[i].CUS_ID === id) {
        index = i;
        break;
      }
    }

    if (index === -1) {
      alert("Customer ID not found.");
      return;
    }

    let updated = { ...database.customers[index] };

    if (name != "") {
      if (!isLettersOnly(name)) {
        alert("Customer name must contain letters and spaces only.");
        return;
      }
      updated.CUS_NAME = name;
    }

    if (ageText != "") {
      if (!isValidAge(ageText)) {
        alert("Please enter a valid age.");
        return;
      }
      updated.CUS_AGE = parseInt(ageText);
    }

    if (phone != "") {
      if (!isValidPhone(phone)) {
        alert("Phone number must be 11 digits starting with 09.");
        return;
      }
      updated.CUS_PHONE = phone;
    }

    database.customers[index] = updated;
    renderTables();
    alert("Customer updated.");
  });

  // Delete Customer
  document.getElementById("deleteCustomerForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = toUpperText(trimText(document.getElementById("delete-cus-id").value));
    const updatedList = [];
    let found = false;

    for (let i = 0; i < database.customers.length; i++) {
      if (database.customers[i].CUS_ID === id) {
        found = true;
      } else {
        updatedList.push(database.customers[i]);
      }
    }

    if (!found) {
      alert("Customer ID not found.");
      return;
    }

    if (!confirm("Are you sure you want to delete customer " + id + "?")) {
      return;
    }

    database.customers = updatedList;
    document.getElementById("delete-cus-id").value = "";
    renderTables();
    alert("Customer deleted.");
  });

  // Add Barber
  document.getElementById("addBarberForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = trimText(document.getElementById("add-brb-name").value);

    if (!isLettersOnly(name)) {
      alert("Barber name must contain letters and spaces only.");
      return;
    }

    database.barbers.push({
      BRB_ID: makeId(database.barbers, "BRB_ID", "BR"),
      BRB_NAME: name
    });

    document.getElementById("add-brb-name").value = "";
    renderTables();
    alert("Barber added.");
  });

  // Update Barber
  document.getElementById("updateBarberForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = toUpperText(trimText(document.getElementById("update-brb-id").value));
    const name = trimText(document.getElementById("update-brb-name").value);

    if (!isLettersOnly(name)) {
      alert("Barber name must contain letters and spaces only.");
      return;
    }

    let found = false;
    for (let i = 0; i < database.barbers.length; i++) {
      if (database.barbers[i].BRB_ID === id) {
        database.barbers[i] = { ...database.barbers[i], BRB_NAME: name };
        found = true;
        break;
      }
    }

    if (!found) {
      alert("Barber ID not found.");
      return;
    }

    renderTables();
    alert("Barber updated.");
  });

  // Delete Barber
  document.getElementById("deleteBarberForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = toUpperText(trimText(document.getElementById("delete-brb-id").value));
    const updatedList = [];
    let found = false;

    for (let i = 0; i < database.barbers.length; i++) {
      if (database.barbers[i].BRB_ID === id) {
        found = true;
      } else {
        updatedList.push(database.barbers[i]);
      }
    }

    if (!found) {
      alert("Barber ID not found.");
      return;
    }

    if (!confirm("Are you sure you want to delete barber " + id + "?")) {
      return;
    }

    database.barbers = updatedList;
    document.getElementById("delete-brb-id").value = "";
    renderTables();
    alert("Barber deleted.");
  });

  // Add Service
  document.getElementById("addServiceForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const type = document.getElementById("add-srv-type").value;

    if (type === "") {
      alert("Please select a service type.");
      return;
    }

    database.services.push({
      SRV_ID: makeId(database.services, "SRV_ID", "SR"),
      SRV_TYPE: type
    });

    document.getElementById("add-srv-type").value = "";
    renderTables();
    alert("Service added.");
  });

  // Delete Service
  document.getElementById("deleteServiceForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = toUpperText(trimText(document.getElementById("delete-srv-id").value));
    const updatedList = [];
    let found = false;

    for (let i = 0; i < database.services.length; i++) {
      if (database.services[i].SRV_ID === id) {
        found = true;
      } else {
        updatedList.push(database.services[i]);
      }
    }

    if (!found) {
      alert("Service ID not found.");
      return;
    }

    if (!confirm("Are you sure you want to delete service " + id + "?")) {
      return;
    }

    database.services = updatedList;
    document.getElementById("delete-srv-id").value = "";
    renderTables();
    alert("Service deleted.");
  });

  if (typeof(adminModal.getAttribute("open")) === "string") {
    renderTables();
  }
}

// --- Mobile Menu Toggle ---
function setupMobileMenu() {
  const menuBtn = document.getElementById("menuToggleBtn");
  const nav = document.querySelector(".primary-nav");

  if (!menuBtn || !nav) {
    return;
  }

  menuBtn.addEventListener("click", () => {
    if (nav.getAttribute("class") === "primary-nav open") {
      nav.setAttribute("class", "primary-nav");
    } else {
      nav.setAttribute("class", "primary-nav open");
    }
  });
}

// --- Initialize on Page Load ---
window.addEventListener("load", () => {
  setupReservationForm();
  setupStaffLogin();
  setupAdminPanel();
  setupMobileMenu();
});