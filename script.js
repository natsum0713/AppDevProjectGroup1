/* ============================================================================
   Pulido's Barber — Main Client-Side Script (100% Vanilla JavaScript)
   Handles:
   1. Staff login authentication & modal controls
   2. Regex-based input validation for customer booking & admin forms
   3. Temporary in-memory data storage (ready to connect to Node.js later)
   4. Admin panel table rendering, tab switching, and CRUD operations
   5. Mobile navigation menu toggle
   ============================================================================ */

/* ============================================================================
   1. CONFIGURATION & TEMPORARY IN-MEMORY DATA
   ============================================================================ */

// Staff login credentials and credential-checking method
const staffAccount = {
  username: "barber",
  password: "pulidos",
  checkCredentials: function (inputUser, inputPass) {
    return this.username === inputUser && this.password === inputPass;
  }
};

// Temporary in-memory tables (replace with Node.js backend API calls later)
const database = {
  appointments: [],
  customers: [],
  barbers: [],
  services: []
};

/* ============================================================================
   2. REGULAR EXPRESSIONS (REGEX) FOR VALIDATION
   ============================================================================ */

// Matches letters and single/multiple spaces only (no numbers or symbols)
const NAME_REGEX = /^[A-Za-z]+(?:\s+[A-Za-z]+)*$/;

// Matches Philippine 11-digit mobile numbers starting with "09"
const PHONE_REGEX = /^09\d{9}$/;

// Matches whole numbers from 1 to 120 for customer age
const AGE_REGEX = /^(?:[1-9]\d?|1[01]\d|120)$/;

// Matches database ID formats (e.g., AP001, CU001, BR001, SR001)
const APT_ID_REGEX = /^AP\d{3,}$/;
const CUS_ID_REGEX = /^CU\d{3,}$/;
const BRB_ID_REGEX = /^BR\d{3,}$/;
const SRV_ID_REGEX = /^SR\d{3,}$/;

// Matches HTML <input type="date"> format (YYYY-MM-DD)
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// Matches 24-hour <input type="time"> format (HH:MM)
const TIME_24_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

// Matches 12-hour display times such as "9 AM", "10:30 AM", or "2 PM"
const TIME_12_REGEX = /^(1[0-2]|[1-9])(?::([0-5]\d))?\s*(AM|PM)$/i;

/* ============================================================================
   3. HELPER FUNCTIONS (ID GENERATION, TIME FORMATTING, & MODALS)
   ============================================================================ */

// Generates the next sequential ID (e.g., AP001, CU002, BR003, SR004)
function makeId(list, key, prefix) {
  let highest = 0;

  for (let i = 0; i < list.length; i++) {
    const idValue = list[i][key];
    const numberMatch = idValue.match(/\d+$/);
    if (numberMatch) {
      const num = parseInt(numberMatch[0], 10);
      if (num > highest) {
        highest = num;
      }
    }
  }

  return prefix + String(highest + 1).padStart(3, "0");
}

// Returns the visible label text of the currently selected <option> in a <select>
function getSelectedText(selectElement) {
  const selectedOption = selectElement.options[selectElement.selectedIndex];
  return selectedOption ? selectedOption.textContent.trim() : selectElement.value;
}

// Converts stored time ("9 AM", "9:30 AM", or "14:00") into "HH:MM" for <input type="time">
function convertToTimeInput(timeText) {
  if (TIME_24_REGEX.test(timeText)) {
    return timeText;
  }

  const match = timeText.match(TIME_12_REGEX);
  if (!match) {
    return "";
  }

  let hours = parseInt(match[1], 10);
  const minutes = match[2] ? match[2] : "00";
  const period = match[3].toUpperCase();

  if (period === "PM" && hours !== 12) {
    hours += 12;
  } else if (period === "AM" && hours === 12) {
    hours = 0;
  }

  return String(hours).padStart(2, "0") + ":" + minutes;
}

// Converts 24-hour time ("14:30") into readable 12-hour display time ("2:30 PM" or "2 PM")
function formatDisplayTime(time24) {
  const match = time24.match(TIME_24_REGEX);
  if (!match) {
    return time24;
  }

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const period = hours >= 12 ? "PM" : "AM";

  hours = hours % 12;
  if (hours === 0) {
    hours = 12;
  }

  return minutes === "00"
    ? hours + " " + period
    : hours + ":" + minutes + " " + period;
}

// Creates a table cell (<td>) safely using textContent to prevent HTML injection
function createCell(text) {
  const td = document.createElement("td");
  td.textContent = text;
  return td;
}

// Opens a <dialog> element using the native browser modal API
function openModal(modal) {
  if (!modal.open) {
    modal.showModal();
  }
}

// Closes an open <dialog> element
function closeModal(modal) {
  if (modal.open) {
    modal.close();
  }
}

/* ============================================================================
   4. CONTACT / RESERVATION FORM HANDLING
   ============================================================================ */

// Sets up validation and submission for the customer booking form on contact.html
function setupReservationForm() {
  const form = document.getElementById("reservationForm");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // Read and trim all user inputs from the booking form
    const fullName = document.getElementById("fullname").value.trim();
    const ageText = document.getElementById("age").value.trim();
    const phone = document.getElementById("phonenumber").value.trim();
    const helpSelect = document.getElementById("help");
    const dateValue = document.getElementById("date").value.trim();
    const timeSelect = document.getElementById("time");
    const barberSelect = document.getElementById("barber");

    // Validate required fields using Regex
    if (!NAME_REGEX.test(fullName)) {
      alert("Full name must contain letters and spaces only.");
      return;
    }

    if (!AGE_REGEX.test(ageText)) {
      alert("Please enter a valid age between 1 and 120.");
      return;
    }

    if (!PHONE_REGEX.test(phone)) {
      alert("Phone number must be 11 digits starting with 09 (e.g., 09171234567).");
      return;
    }

    if (dateValue !== "" && !DATE_REGEX.test(dateValue)) {
      alert("Please enter a valid preferred date.");
      return;
    }

    const dateText = dateValue === "" ? "TBD" : dateValue;
    const serviceText = getSelectedText(helpSelect);
    const timeText = getSelectedText(timeSelect);
    const barberText = getSelectedText(barberSelect);

    // Save the new customer record
    const newCustomer = {
      CUS_ID: makeId(database.customers, "CUS_ID", "CU"),
      CUS_NAME: fullName,
      CUS_AGE: parseInt(ageText, 10),
      CUS_PHONE: phone
    };
    database.customers.push(newCustomer);

    // Save the linked appointment record
    const newAppointment = {
      APT_ID: makeId(database.appointments, "APT_ID", "AP"),
      APT_DATE: dateText,
      APT_TIME: timeText,
      CUS_ID: newCustomer.CUS_ID,
      BRB_ID: barberText,
      SRV_ID: serviceText
    };
    database.appointments.push(newAppointment);

    // Refresh admin tables and reset the booking form
    renderTables();
    form.reset();

    alert("Request sent! Your appointment reference ID is " + newAppointment.APT_ID + ".");
  });
}

/* ============================================================================
   5. STAFF LOGIN MODAL
   ============================================================================ */

// Handles opening, closing, and authenticating the Staff Login modal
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

  // Open login modal when footer "Staff Login" button is clicked
  if (loginBtn) {
    loginBtn.addEventListener("click", () => {
      loginForm.reset();
      openModal(loginModal);
    });
  }

  // Close login modal via the "x" or "Cancel" buttons
  if (closeBtn) {
    closeBtn.addEventListener("click", () => closeModal(loginModal));
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => closeModal(loginModal));
  }

  // Close login modal when clicking outside the dialog box (on the backdrop)
  loginModal.addEventListener("click", (event) => {
    if (event.target === loginModal) {
      closeModal(loginModal);
    }
  });

  // Verify staff credentials on form submission
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const username = document.getElementById("staff-username").value.trim();
    const password = document.getElementById("staff-password").value;

    if (staffAccount.checkCredentials(username, password)) {
      if (adminUserDisplay) {
        adminUserDisplay.textContent = username;
      }
      loginForm.reset();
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

/* ============================================================================
   6. ADMIN PANEL TABLE RENDERING
   ============================================================================ */

// Renders all four database tables and updates the record count badges
function renderTables() {
  const adminModal = document.getElementById("admin-panel-modal");
  if (!adminModal) {
    return;
  }

  // Update tab counters
  document.getElementById("count-appointment").textContent = database.appointments.length;
  document.getElementById("count-customer").textContent = database.customers.length;
  document.getElementById("count-barber").textContent = database.barbers.length;
  document.getElementById("count-service").textContent = database.services.length;

  // --- Render Appointments Table ---
  const aptBody = document.getElementById("appointment-table-body");
  aptBody.textContent = "";

  for (let i = 0; i < database.appointments.length; i++) {
    const { APT_ID, APT_DATE, APT_TIME, CUS_ID, BRB_ID, SRV_ID } = database.appointments[i];
    const row = document.createElement("tr");

    row.appendChild(createCell(APT_ID));
    row.appendChild(createCell(APT_DATE));
    row.appendChild(createCell(APT_TIME));
    row.appendChild(createCell(CUS_ID));
    row.appendChild(createCell(BRB_ID));
    row.appendChild(createCell(SRV_ID));

    const actionCell = document.createElement("td");
    const selectBtn = document.createElement("button");
    selectBtn.type = "button";
    selectBtn.textContent = "Select ID";

    // Fill the Update Appointment form when "Select ID" is clicked
    selectBtn.addEventListener("click", () => {
      document.getElementById("update-apt-id").value = APT_ID;
      document.getElementById("update-apt-cus-id").value = CUS_ID;
      document.getElementById("update-apt-brb-id").value = BRB_ID;
      document.getElementById("update-apt-srv-id").value = SRV_ID;
      document.getElementById("update-apt-date").value = DATE_REGEX.test(APT_DATE) ? APT_DATE : "";
      document.getElementById("update-apt-time").value = convertToTimeInput(APT_TIME);
    });

    actionCell.appendChild(selectBtn);
    row.appendChild(actionCell);
    aptBody.appendChild(row);
  }

  // --- Render Customers Table ---
  const cusBody = document.getElementById("customer-table-body");
  cusBody.textContent = "";

  for (let i = 0; i < database.customers.length; i++) {
    const { CUS_ID, CUS_NAME, CUS_AGE, CUS_PHONE } = database.customers[i];
    const row = document.createElement("tr");

    row.appendChild(createCell(CUS_ID));
    row.appendChild(createCell(CUS_NAME));
    row.appendChild(createCell(String(CUS_AGE)));
    row.appendChild(createCell(CUS_PHONE));

    const actionCell = document.createElement("td");
    const selectBtn = document.createElement("button");
    selectBtn.type = "button";
    selectBtn.textContent = "Select ID";

    // Fill the Update Customer form when "Select ID" is clicked
    selectBtn.addEventListener("click", () => {
      document.getElementById("update-cus-id").value = CUS_ID;
      document.getElementById("update-cus-name").value = CUS_NAME;
      document.getElementById("update-cus-age").value = CUS_AGE;
      document.getElementById("update-cus-phone").value = CUS_PHONE;
    });

    actionCell.appendChild(selectBtn);
    row.appendChild(actionCell);
    cusBody.appendChild(row);
  }

  // --- Render Barbers Table ---
  const brbBody = document.getElementById("barber-table-body");
  brbBody.textContent = "";

  for (let i = 0; i < database.barbers.length; i++) {
    const { BRB_ID, BRB_NAME } = database.barbers[i];
    const row = document.createElement("tr");

    row.appendChild(createCell(BRB_ID));
    row.appendChild(createCell(BRB_NAME));

    const actionCell = document.createElement("td");
    const selectBtn = document.createElement("button");
    selectBtn.type = "button";
    selectBtn.textContent = "Select ID";

    // Fill the Update Barber form when "Select ID" is clicked
    selectBtn.addEventListener("click", () => {
      document.getElementById("update-brb-id").value = BRB_ID;
      document.getElementById("update-brb-name").value = BRB_NAME;
    });

    actionCell.appendChild(selectBtn);
    row.appendChild(actionCell);
    brbBody.appendChild(row);
  }

  // --- Render Services Table ---
  const srvBody = document.getElementById("service-table-body");
  srvBody.textContent = "";

  for (let i = 0; i < database.services.length; i++) {
    const { SRV_ID, SRV_TYPE } = database.services[i];
    const row = document.createElement("tr");

    row.appendChild(createCell(SRV_ID));
    row.appendChild(createCell(SRV_TYPE));

    const actionCell = document.createElement("td");
    const selectBtn = document.createElement("button");
    selectBtn.type = "button";
    selectBtn.textContent = "Select ID";

    // Fill the Delete Service input when "Select ID" is clicked
    selectBtn.addEventListener("click", () => {
      document.getElementById("delete-srv-id").value = SRV_ID;
    });

    actionCell.appendChild(selectBtn);
    row.appendChild(actionCell);
    srvBody.appendChild(row);
  }
}

/* ============================================================================
   7. ADMIN PANEL TABS & CRUD OPERATIONS
   ============================================================================ */

// Sets up tab navigation, logout behavior, and all Add/Update/Delete forms
function setupAdminPanel() {
  const adminModal = document.getElementById("admin-panel-modal");
  if (!adminModal) {
    return;
  }

  // --- Tab Switching ---
  const tabLinks = adminModal.querySelectorAll('nav a[href^="#tab-"]');
  const tabSections = adminModal.querySelectorAll('main > section[id^="tab-"]');

  tabLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const targetId = link.getAttribute("href").substring(1);

      tabLinks.forEach((tabLink) => tabLink.classList.remove("active"));
      link.classList.add("active");

      tabSections.forEach((section) => {
        section.hidden = section.id !== targetId;
      });
    });
  });

  // --- Logout Button ---
  // Closes the modal on main pages; allows navigating to index.html on staff.html
  const logoutBtn = document.getElementById("adminLogoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (event) => {
      if (document.querySelector(".site-header")) {
        event.preventDefault();
        closeModal(adminModal);
      }
    });
  }

  // --- Update Appointment ---
  const updateAptForm = document.getElementById("updateAppointmentForm");
  updateAptForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const id = document.getElementById("update-apt-id").value.trim().toUpperCase();
    const cusId = document.getElementById("update-apt-cus-id").value.trim().toUpperCase();
    const brbId = document.getElementById("update-apt-brb-id").value.trim();
    const srvId = document.getElementById("update-apt-srv-id").value.trim();
    const date = document.getElementById("update-apt-date").value.trim();
    const time = document.getElementById("update-apt-time").value.trim();

    if (!APT_ID_REGEX.test(id)) {
      alert("Invalid Appointment ID format. Use format like AP001.");
      return;
    }

    if (cusId !== "" && !CUS_ID_REGEX.test(cusId)) {
      alert("Invalid Customer ID format. Use format like CU001.");
      return;
    }

    if (brbId !== "" && !BRB_ID_REGEX.test(brbId.toUpperCase()) && !NAME_REGEX.test(brbId)) {
      alert("Enter a valid Barber ID (e.g., BR001) or barber name.");
      return;
    }

    if (srvId !== "" && !SRV_ID_REGEX.test(srvId.toUpperCase()) && !NAME_REGEX.test(srvId)) {
      alert("Enter a valid Service ID (e.g., SR001) or service name.");
      return;
    }

    if (date !== "" && !DATE_REGEX.test(date)) {
      alert("Please enter a valid date.");
      return;
    }

    if (time !== "" && !TIME_24_REGEX.test(time)) {
      alert("Please enter a valid time.");
      return;
    }

    let found = false;
    for (let i = 0; i < database.appointments.length; i++) {
      if (database.appointments[i].APT_ID === id) {
        const updated = { ...database.appointments[i] };
        if (cusId !== "") updated.CUS_ID = cusId;
        if (brbId !== "") updated.BRB_ID = BRB_ID_REGEX.test(brbId.toUpperCase()) ? brbId.toUpperCase() : brbId;
        if (srvId !== "") updated.SRV_ID = SRV_ID_REGEX.test(srvId.toUpperCase()) ? srvId.toUpperCase() : srvId;
        if (date !== "") updated.APT_DATE = date;
        if (time !== "") updated.APT_TIME = formatDisplayTime(time);

        database.appointments[i] = updated;
        found = true;
        break;
      }
    }

    if (!found) {
      alert("Appointment ID not found.");
      return;
    }

    updateAptForm.reset();
    renderTables();
    alert("Appointment updated.");
  });

  // --- Delete Appointment ---
  const deleteAptForm = document.getElementById("deleteAppointmentForm");
  deleteAptForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const id = document.getElementById("delete-apt-id").value.trim().toUpperCase();
    if (!APT_ID_REGEX.test(id)) {
      alert("Invalid Appointment ID format. Use format like AP001.");
      return;
    }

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
    deleteAptForm.reset();
    renderTables();
    alert("Appointment deleted.");
  });

  // --- Update Customer ---
  const updateCusForm = document.getElementById("updateCustomerForm");
  updateCusForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const id = document.getElementById("update-cus-id").value.trim().toUpperCase();
    const name = document.getElementById("update-cus-name").value.trim();
    const ageText = document.getElementById("update-cus-age").value.trim();
    const phone = document.getElementById("update-cus-phone").value.trim();

    if (!CUS_ID_REGEX.test(id)) {
      alert("Invalid Customer ID format. Use format like CU001.");
      return;
    }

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

    const updated = { ...database.customers[index] };

    if (name !== "") {
      if (!NAME_REGEX.test(name)) {
        alert("Customer name must contain letters and spaces only.");
        return;
      }
      updated.CUS_NAME = name;
    }

    if (ageText !== "") {
      if (!AGE_REGEX.test(ageText)) {
        alert("Please enter a valid age between 1 and 120.");
        return;
      }
      updated.CUS_AGE = parseInt(ageText, 10);
    }

    if (phone !== "") {
      if (!PHONE_REGEX.test(phone)) {
        alert("Phone number must be 11 digits starting with 09.");
        return;
      }
      updated.CUS_PHONE = phone;
    }

    database.customers[index] = updated;
    updateCusForm.reset();
    renderTables();
    alert("Customer updated.");
  });

  // --- Delete Customer ---
  const deleteCusForm = document.getElementById("deleteCustomerForm");
  deleteCusForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const id = document.getElementById("delete-cus-id").value.trim().toUpperCase();
    if (!CUS_ID_REGEX.test(id)) {
      alert("Invalid Customer ID format. Use format like CU001.");
      return;
    }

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
    deleteCusForm.reset();
    renderTables();
    alert("Customer deleted.");
  });

  // --- Add Barber ---
  const addBrbForm = document.getElementById("addBarberForm");
  addBrbForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("add-brb-name").value.trim();
    if (!NAME_REGEX.test(name)) {
      alert("Barber name must contain letters and spaces only.");
      return;
    }

    database.barbers.push({
      BRB_ID: makeId(database.barbers, "BRB_ID", "BR"),
      BRB_NAME: name
    });

    addBrbForm.reset();
    renderTables();
    alert("Barber added.");
  });

  // --- Update Barber ---
  const updateBrbForm = document.getElementById("updateBarberForm");
  updateBrbForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const id = document.getElementById("update-brb-id").value.trim().toUpperCase();
    const name = document.getElementById("update-brb-name").value.trim();

    if (!BRB_ID_REGEX.test(id)) {
      alert("Invalid Barber ID format. Use format like BR001.");
      return;
    }

    if (!NAME_REGEX.test(name)) {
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

    updateBrbForm.reset();
    renderTables();
    alert("Barber updated.");
  });

  // --- Delete Barber ---
  const deleteBrbForm = document.getElementById("deleteBarberForm");
  deleteBrbForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const id = document.getElementById("delete-brb-id").value.trim().toUpperCase();
    if (!BRB_ID_REGEX.test(id)) {
      alert("Invalid Barber ID format. Use format like BR001.");
      return;
    }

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
    deleteBrbForm.reset();
    renderTables();
    alert("Barber deleted.");
  });

  // --- Add Service ---
  const addSrvForm = document.getElementById("addServiceForm");
  addSrvForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const type = document.getElementById("add-srv-type").value;
    if (!/^(Haircut|Shave|Hair dye)$/.test(type)) {
      alert("Please select a valid service type.");
      return;
    }

    database.services.push({
      SRV_ID: makeId(database.services, "SRV_ID", "SR"),
      SRV_TYPE: type
    });

    addSrvForm.reset();
    renderTables();
    alert("Service added.");
  });

  // --- Delete Service ---
  const deleteSrvForm = document.getElementById("deleteServiceForm");
  deleteSrvForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const id = document.getElementById("delete-srv-id").value.trim().toUpperCase();
    if (!SRV_ID_REGEX.test(id)) {
      alert("Invalid Service ID format. Use format like SR001.");
      return;
    }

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
    deleteSrvForm.reset();
    renderTables();
    alert("Service deleted.");
  });

  // Render tables immediately if the admin panel is open by default (staff.html)
  if (adminModal.open) {
    renderTables();
  }
}

/* ============================================================================
   8. MOBILE NAVIGATION MENU TOGGLE
   ============================================================================ */

// Toggles the mobile navigation dropdown menu on smaller viewports
function setupMobileMenu() {
  const menuBtn = document.getElementById("menuToggleBtn");
  const nav = document.querySelector(".primary-nav");

  if (!menuBtn || !nav) {
    return;
  }

  menuBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

/* ============================================================================
   9. INITIALIZE APPLICATION ON PAGE LOAD
   ============================================================================ */

window.addEventListener("load", () => {
  setupReservationForm();
  setupStaffLogin();
  setupAdminPanel();
  setupMobileMenu();
});
