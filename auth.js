const STORAGE_KEYS = {
  users: "insuranceUsers",
  currentUser: "authUser",
  applications: "insuranceApplications"
};

const demoClient = {
  id: 1,
  role: "client",
  name: "Иван Петров",
  email: "client@safelife.ru",
  phone: "+7 (999) 123-45-67",
  birthDate: "1996-04-15",
  address: "г. Москва, ул. Ленина, д. 15",
  contract: "SL-2026-001245",
  password: "12345",
  nextPayment: "12 500 руб. до 15.05.2026",
  policies: [
    {
      type: "Автострахование",
      number: "AUTO-45821",
      status: "Активен",
      endDate: "15.12.2026"
    },
    {
      type: "Медицинское страхование",
      number: "MED-87456",
      status: "Активен",
      endDate: "01.09.2026"
    }
  ],
  requests: [
    {
      title: "Изменение персональных данных",
      status: "На рассмотрении"
    },
    {
      title: "Консультация по продлению полиса",
      status: "Закрыто"
    }
  ]
};

const demoAdmin = {
  id: 999,
  role: "admin",
  name: "Администратор",
  email: "admin@safelife.ru",
  phone: "+7 (900) 111-11-11",
  birthDate: "",
  address: "Главный офис",
  contract: "ADMIN-0001",
  password: "admin12345",
  nextPayment: "-",
  policies: [],
  requests: []
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.users)) || [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function getApplications() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.applications)) || [];
  } catch (error) {
    return [];
  }
}

function saveApplications(applications) {
  localStorage.setItem(STORAGE_KEYS.applications, JSON.stringify(applications));
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));
  } catch (error) {
    return null;
  }
}

function setCurrentUser(user) {
  const safeUser = { ...user };
  delete safeUser.password;
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(safeUser));
}

function inferUserRole(user) {
  const email = String(user?.email || "").toLowerCase();

  if (user?.role === "admin" || email === demoAdmin.email.toLowerCase()) {
    return "admin";
  }

  return "client";
}

function normalizeUser(user) {
  if (!user) return null;

  return {
    id: user.id || Date.now() + Math.floor(Math.random() * 1000),
    role: inferUserRole(user),
    name: user.name || "Пользователь",
    email: user.email || "",
    phone: user.phone || "Не указан",
    birthDate: user.birthDate || "",
    address: user.address || "Не указан",
    contract: user.contract || generateContractNumber(),
    password: user.password || "12345",
    nextPayment: user.nextPayment || "Нет активных платежей",
    policies: Array.isArray(user.policies) ? user.policies : [],
    requests: Array.isArray(user.requests) ? user.requests : []
  };
}

function syncCurrentUser() {
  const currentUser = getCurrentUser();
  if (!currentUser) return null;

  const users = getUsers();
  const matchedUser = users.find(
    (user) => String(user.email || "").toLowerCase() === String(currentUser.email || "").toLowerCase()
  );

  const normalizedUser = normalizeUser(matchedUser || currentUser);
  setCurrentUser(normalizedUser);
  return normalizedUser;
}

function getCurrentPageName() {
  const path = window.location.pathname.split("/").pop();
  return path || "index.html";
}

function redirectToPage(page) {
  if (getCurrentPageName() === page) {
    return;
  }

  window.location.href = page;
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.currentUser);
  redirectToPage("login.html");
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = value || "-";
  }
}

function showMessage(elementId, text, type) {
  const element = document.getElementById(elementId);
  if (!element) return;

  element.textContent = text;
  element.className = `form-message ${type}`;
}

function getRoleHomePage(user) {
  return inferUserRole(user) === "admin" ? "admin.html" : "cabinet.html";
}

function redirectByRole(user) {
  redirectToPage(getRoleHomePage(user));
}

function requireRole(role) {
  const currentUser = syncCurrentUser();

  if (!currentUser) {
    redirectToPage("login.html");
    return null;
  }

  if (role && inferUserRole(currentUser) !== role) {
    redirectByRole(currentUser);
    return null;
  }

  return currentUser;
}

function generateContractNumber() {
  const randomNumber = Math.floor(100000 + Math.random() * 900000);
  return `SL-${new Date().getFullYear()}-${randomNumber}`;
}

function generateApplicationNumber() {
  const randomNumber = Math.floor(1000 + Math.random() * 9000);
  return `APP-${new Date().getFullYear()}-${randomNumber}`;
}

function formatDate(dateString) {
  if (!dateString) return "-";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}.${month}.${year}`;
}

function formatDateTime(dateString) {
  if (!dateString) return "-";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleString("ru-RU");
}

function formatMoney(amount) {
  const number = Number(amount);
  if (Number.isNaN(number)) return `${amount} руб.`;

  return `${new Intl.NumberFormat("ru-RU").format(number)} руб.`;
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getStatusClass(status) {
  switch (status) {
    case "Новая":
      return "status-new";
    case "На рассмотрении":
      return "status-review";
    case "Одобрена":
      return "status-approved";
    case "Отклонена":
      return "status-rejected";
    default:
      return "status-review";
  }
}

function getStatusBadge(status) {
  return `<span class="status-badge ${getStatusClass(status)}">${escapeHtml(status)}</span>`;
}

function initializeData() {
  let users = getUsers();

  if (!Array.isArray(users)) {
    users = [];
  }

  users = users.map((user) => normalizeUser(user));

  if (
    !users.some(
      (user) => String(user.email || "").toLowerCase() === demoClient.email.toLowerCase()
    )
  ) {
    users.unshift(clone(demoClient));
  }

  if (
    !users.some(
      (user) => String(user.email || "").toLowerCase() === demoAdmin.email.toLowerCase()
    )
  ) {
    users.push(clone(demoAdmin));
  }

  saveUsers(users);
  syncCurrentUser();

  const applications = getApplications();
  if (!Array.isArray(applications)) {
    saveApplications([]);
  }
}

function addOrUpdateUserRequest(userId, applicationNumber, insuranceType, status) {
  let users = getUsers();
  const requestTitle = `Заявка ${applicationNumber} (${insuranceType})`;

  users = users.map((user) => {
    if (String(user.id) !== String(userId)) return user;

    const requests = Array.isArray(user.requests) ? [...user.requests] : [];
    const requestIndex = requests.findIndex((item) => item.title === requestTitle);

    if (requestIndex >= 0) {
      requests[requestIndex].status = status;
    } else {
      requests.unshift({
        title: requestTitle,
        status: status
      });
    }

    return {
      ...user,
      requests
    };
  });

  saveUsers(users);

  const currentUser = getCurrentUser();
  const updatedUser = users.find((user) => String(user.id) === String(userId));

  if (
    currentUser &&
    updatedUser &&
    String(currentUser.id) === String(userId) &&
    inferUserRole(currentUser) === "client"
  ) {
    setCurrentUser(updatedUser);
  }
}

function removeUserRequest(userId, applicationNumber, insuranceType) {
  let users = getUsers();
  const requestTitle = `Заявка ${applicationNumber} (${insuranceType})`;

  users = users.map((user) => {
    if (String(user.id) !== String(userId)) return user;

    const requests = Array.isArray(user.requests)
      ? user.requests.filter((item) => item.title !== requestTitle)
      : [];

    return {
      ...user,
      requests
    };
  });

  saveUsers(users);

  const currentUser = getCurrentUser();
  const updatedUser = users.find((user) => String(user.id) === String(userId));

  if (
    currentUser &&
    updatedUser &&
    String(currentUser.id) === String(userId) &&
    inferUserRole(currentUser) === "client"
  ) {
    setCurrentUser(updatedUser);
  }
}

function renderCabinet(user) {
  setText("clientName", user.name);
  setText("profileName", user.name);
  setText("profileEmail", user.email);
  setText("profilePhone", user.phone);
  setText("profileBirthDate", formatDate(user.birthDate));
  setText("profileAddress", user.address);
  setText("profileContract", user.contract);
  setText("nextPayment", user.nextPayment);

  const policiesList = document.getElementById("policiesList");
  if (policiesList) {
    if (!user.policies || user.policies.length === 0) {
      policiesList.innerHTML = '<p class="empty-state">У пользователя пока нет активных полисов.</p>';
    } else {
      policiesList.innerHTML = user.policies
        .map(
          (policy) => `
            <div class="policy-item">
              <p><strong>Вид:</strong> ${escapeHtml(policy.type)}</p>
              <p><strong>Номер полиса:</strong> ${escapeHtml(policy.number)}</p>
              <p><strong>Статус:</strong> <span class="status-active">${escapeHtml(policy.status)}</span></p>
              <p><strong>Действует до:</strong> ${escapeHtml(policy.endDate)}</p>
            </div>
          `
        )
        .join("");
    }
  }

  const requestsList = document.getElementById("requestsList");
  if (requestsList) {
    if (!user.requests || user.requests.length === 0) {
      requestsList.innerHTML = '<p class="empty-state">Обращений пока нет.</p>';
    } else {
      requestsList.innerHTML = user.requests
        .map(
          (request) => `
            <div class="request-item">
              <p><strong>${escapeHtml(request.title)}</strong></p>
              <p>Статус: ${escapeHtml(request.status)}</p>
            </div>
          `
        )
        .join("");
    }
  }

  const clientApplicationsList = document.getElementById("clientApplicationsList");
  if (clientApplicationsList) {
    const applications = getApplications()
      .filter((application) => String(application.userId) === String(user.id))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (applications.length === 0) {
      clientApplicationsList.innerHTML =
        '<p class="empty-state">У вас пока нет отправленных заявок.</p>';
    } else {
      clientApplicationsList.innerHTML = applications
        .map(
          (application) => `
            <div class="application-item">
              <p><strong>Номер заявки:</strong> ${escapeHtml(application.number)}</p>
              <p><strong>Вид страхования:</strong> ${escapeHtml(application.insuranceType)}</p>
              <p><strong>Сумма:</strong> ${escapeHtml(formatMoney(application.amount))}</p>
              <p><strong>Дата отправки:</strong> ${escapeHtml(formatDateTime(application.createdAt))}</p>
              <p><strong>Статус:</strong> ${getStatusBadge(application.status)}</p>
            </div>
          `
        )
        .join("");
    }
  }
}

function renderAdminStats(applications) {
  setText("totalApplications", String(applications.length));
  setText(
    "newApplications",
    String(applications.filter((application) => application.status === "Новая").length)
  );
  setText(
    "reviewApplications",
    String(applications.filter((application) => application.status === "На рассмотрении").length)
  );
  setText(
    "approvedApplications",
    String(applications.filter((application) => application.status === "Одобрена").length)
  );
  setText(
    "rejectedApplications",
    String(applications.filter((application) => application.status === "Отклонена").length)
  );
}

function renderAdminApplications() {
  const container = document.getElementById("adminApplicationsList");
  if (!container) return;

  const filterElement = document.getElementById("statusFilter");
  const filter = filterElement ? filterElement.value : "all";

  let applications = getApplications().sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  renderAdminStats(applications);

  if (filter !== "all") {
    applications = applications.filter((application) => application.status === filter);
  }

  if (applications.length === 0) {
    container.innerHTML = '<p class="empty-state">Заявок пока нет.</p>';
    return;
  }

  container.innerHTML = applications
    .map(
      (application) => `
        <div class="admin-application-card">
          <p><strong>Номер заявки:</strong> ${escapeHtml(application.number)}</p>
          <p><strong>Клиент:</strong> ${escapeHtml(application.clientName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(application.clientEmail)}</p>
          <p><strong>Телефон:</strong> ${escapeHtml(application.phone)}</p>
          <p><strong>Вид страхования:</strong> ${escapeHtml(application.insuranceType)}</p>
          <p><strong>Объект страхования:</strong> ${escapeHtml(application.insuredObject)}</p>
          <p><strong>Страховая сумма:</strong> ${escapeHtml(formatMoney(application.amount))}</p>
          <p><strong>Срок:</strong> ${escapeHtml(String(application.period))} мес.</p>
          <p><strong>Дата начала:</strong> ${escapeHtml(formatDate(application.startDate))}</p>
          <p><strong>Комментарий:</strong> ${escapeHtml(application.comment || "Нет комментария")}</p>
          <p><strong>Дата создания:</strong> ${escapeHtml(formatDateTime(application.createdAt))}</p>
          <p><strong>Текущий статус:</strong> ${getStatusBadge(application.status)}</p>

          <div class="admin-actions">
            <select id="status-${application.id}">
              <option value="Новая" ${application.status === "Новая" ? "selected" : ""}>Новая</option>
              <option value="На рассмотрении" ${application.status === "На рассмотрении" ? "selected" : ""}>На рассмотрении</option>
              <option value="Одобрена" ${application.status === "Одобрена" ? "selected" : ""}>Одобрена</option>
              <option value="Отклонена" ${application.status === "Отклонена" ? "selected" : ""}>Отклонена</option>
            </select>

            <button type="button" class="btn btn--secondary" onclick="saveApplicationStatus(${application.id})">
              Сохранить статус
            </button>

            <button type="button" class="btn btn--danger" onclick="deleteApplication(${application.id})">
              Удалить
            </button>
          </div>
        </div>
      `
    )
    .join("");
}

function saveApplicationStatus(applicationId) {
  const select = document.getElementById(`status-${applicationId}`);
  if (!select) return;

  const newStatus = select.value;
  let applications = getApplications();

  const targetApplication = applications.find(
    (application) => Number(application.id) === Number(applicationId)
  );

  if (!targetApplication) return;

  applications = applications.map((application) =>
    Number(application.id) === Number(applicationId)
      ? { ...application, status: newStatus }
      : application
  );

  saveApplications(applications);

  addOrUpdateUserRequest(
    targetApplication.userId,
    targetApplication.number,
    targetApplication.insuranceType,
    newStatus
  );

  showMessage("adminMessage", "Статус заявки успешно обновлён.", "success");
  renderAdminApplications();
}

function deleteApplication(applicationId) {
  const applications = getApplications();
  const targetApplication = applications.find(
    (application) => Number(application.id) === Number(applicationId)
  );

  if (!targetApplication) return;

  const filteredApplications = applications.filter(
    (application) => Number(application.id) !== Number(applicationId)
  );

  saveApplications(filteredApplications);

  removeUserRequest(
    targetApplication.userId,
    targetApplication.number,
    targetApplication.insuranceType
  );

  showMessage("adminMessage", "Заявка удалена.", "success");
  renderAdminApplications();
}

window.renderAdminApplications = renderAdminApplications;
window.saveApplicationStatus = saveApplicationStatus;
window.deleteApplication = deleteApplication;

initializeData();

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const applicationForm = document.getElementById("applicationForm");
const logoutLink = document.getElementById("logoutLink");
const logoutButton = document.getElementById("logoutButton");

if (document.body.classList.contains("auth-page")) {
  const currentUser = syncCurrentUser();
  if (currentUser) {
    redirectByRole(currentUser);
  }
}

if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value.trim();

    const users = getUsers();
    const user = users.find(
      (item) => item.email.toLowerCase() === email && item.password === password
    );

    if (user) {
      const normalizedUser = normalizeUser(user);
      setCurrentUser(normalizedUser);
      showMessage("loginMessage", "Вход выполнен успешно.", "success");

      setTimeout(() => {
        redirectByRole(normalizedUser);
      }, 500);
    } else {
      showMessage("loginMessage", "Неверный email или пароль.", "error");
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const phone = document.getElementById("registerPhone").value.trim();
    const birthDate = document.getElementById("registerBirthDate").value;
    const address = document.getElementById("registerAddress").value.trim();
    const password = document.getElementById("registerPassword").value.trim();
    const confirmPassword = document.getElementById("registerConfirmPassword").value.trim();

    if (password.length < 5) {
      showMessage(
        "registerMessage",
        "Пароль должен содержать минимум 5 символов.",
        "error"
      );
      return;
    }

    if (password !== confirmPassword) {
      showMessage("registerMessage", "Пароли не совпадают.", "error");
      return;
    }

    const users = getUsers();
    const existingUser = users.find(
      (item) => item.email.toLowerCase() === email
    );

    if (existingUser) {
      showMessage(
        "registerMessage",
        "Пользователь с таким email уже существует.",
        "error"
      );
      return;
    }

    const newUser = normalizeUser({
      id: Date.now(),
      role: "client",
      name: name,
      email: email,
      phone: phone,
      birthDate: birthDate || "",
      address: address || "Не указан",
      contract: generateContractNumber(),
      password: password,
      nextPayment: "Нет активных платежей",
      policies: [],
      requests: [
        {
          title: "Регистрация нового клиента",
          status: "Выполнено"
        }
      ]
    });

    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);

    showMessage("registerMessage", "Регистрация прошла успешно.", "success");

    setTimeout(() => {
      redirectToPage("cabinet.html");
    }, 700);
  });
}

if (document.body.classList.contains("cabinet-page")) {
  const currentUser = requireRole("client");
  if (currentUser) {
    renderCabinet(currentUser);
  }
}

if (document.body.classList.contains("application-page")) {
  const currentUser = requireRole("client");

  if (currentUser) {
    setText("applicationClientName", currentUser.name);
    setText("applicationClientEmail", currentUser.email);

    const phoneInput = document.getElementById("applicationPhone");
    const startDateInput = document.getElementById("applicationStartDate");

    if (phoneInput) {
      phoneInput.value = currentUser.phone || "";
    }

    if (startDateInput && !startDateInput.value) {
      startDateInput.value = new Date().toISOString().split("T")[0];
    }
  }
}

if (applicationForm) {
  applicationForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const currentUser = requireRole("client");
    if (!currentUser) return;

    const insuranceType = document.getElementById("insuranceType").value;
    const insuredObject = document.getElementById("insuredObject").value.trim();
    const amount = document.getElementById("insuranceAmount").value.trim();
    const period = document.getElementById("insurancePeriod").value.trim();
    const startDate = document.getElementById("applicationStartDate").value;
    const phone = document.getElementById("applicationPhone").value.trim();
    const comment = document.getElementById("applicationComment").value.trim();

    const newApplication = {
      id: Date.now(),
      number: generateApplicationNumber(),
      userId: currentUser.id,
      clientName: currentUser.name,
      clientEmail: currentUser.email,
      phone: phone,
      insuranceType: insuranceType,
      insuredObject: insuredObject,
      amount: Number(amount),
      period: Number(period),
      startDate: startDate,
      comment: comment,
      status: "Новая",
      createdAt: new Date().toISOString()
    };

    const applications = getApplications();
    applications.unshift(newApplication);
    saveApplications(applications);

    addOrUpdateUserRequest(
      currentUser.id,
      newApplication.number,
      newApplication.insuranceType,
      newApplication.status
    );

    showMessage(
      "applicationMessage",
      `Заявка ${newApplication.number} успешно отправлена.`,
      "success"
    );

    applicationForm.reset();

    const phoneInput = document.getElementById("applicationPhone");
    const startDateInput = document.getElementById("applicationStartDate");

    if (phoneInput) {
      phoneInput.value = currentUser.phone || "";
    }

    if (startDateInput) {
      startDateInput.value = new Date().toISOString().split("T")[0];
    }
  });
}

if (document.body.classList.contains("admin-page")) {
  const currentUser = requireRole("admin");
  if (currentUser) {
    setText("adminName", currentUser.name);
    renderAdminApplications();
  }
}

if (logoutLink) {
  logoutLink.addEventListener("click", function (event) {
    event.preventDefault();
    logout();
  });
}

if (logoutButton) {
  logoutButton.addEventListener("click", function () {
    logout();
  });
}
