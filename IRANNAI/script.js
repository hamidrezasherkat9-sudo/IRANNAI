
"use strict";

// ========================================
// IRANNAI - Main JavaScript
// ========================================

// عناصر اصلی
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const toast = document.getElementById("toast");
const projectList = document.getElementById("projectList");

let toastTimer;

// نمایش پیام
function showToast(message) {
  if (!toast) {
    console.log(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

// ========================================
// منوی موبایل
// ========================================

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
    });
  });
}

// ========================================
// ورود و ثبت نام
// ========================================

const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");

if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    showToast("سامانه ورود کاربران در مرحله بعد ساخته می‌شود.");
  });
}

if (registerBtn) {
  registerBtn.addEventListener("click", () => {
    showToast("ثبت‌نام کاربران در مرحله بعد فعال می‌شود.");
  });
}

// ========================================
// انتقال به فرم ثبت پروژه
// ========================================

const postProjectBtn = document.getElementById("postProjectBtn");

if (postProjectBtn) {
  postProjectBtn.addEventListener("click", () => {
    window.location.href = "./submit-project.html";
  });
}

// ========================================
// دسته بندی پروژه ها
// ========================================

const categoryMap = {
  "طراحی سایت": "web",
  "سئو و بازاریابی": "seo",
  "برنامه‌نویسی": "programming",
  "طراحی گرافیک و UI/UX": "design",
  "محتوا و ترجمه": "content",
  "معماری و طراحی داخلی": "architecture",
  "خدمات اداری و کسب‌وکار": "business"
};

const categoryLabels = {
  web: "طراحی سایت",
  seo: "سئو و بازاریابی",
  programming: "برنامه‌نویسی",
  design: "طراحی گرافیک و UI/UX",
  content: "محتوا و ترجمه",
  architecture: "معماری و طراحی داخلی",
  business: "خدمات اداری و کسب‌وکار"
};

const searchInput = document.getElementById("projectSearch");
const categoryFilter = document.getElementById("categoryFilter");
const searchBtn = document.getElementById("searchBtn");

// اضافه کردن دسته بندی های فرم به فیلتر
if (categoryFilter) {
  Object.entries(categoryLabels).forEach(([value, label]) => {
    const exists = [...categoryFilter.options].some(
      option => option.value === value
    );

    if (!exists) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      categoryFilter.appendChild(option);
    }
  });
}

// ========================================
// ابزارهای ساخت کارت
// ========================================

function createTextElement(tag, className, value) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  element.textContent = value ?? "";

  return element;
}

function formatBudget(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "توافقی";
  }

  return new Intl.NumberFormat("fa-IR").format(amount) + " تومان";
}

// ========================================
// ساخت کارت پروژه کاربر
// ========================================

function createProjectCard(project) {
  const card = document.createElement("article");

  card.className = "project-card user-project";
  card.dataset.category = categoryMap[project.category] || "other";

  const main = document.createElement("div");
  main.className = "project-main";

  const symbol = createTextElement(
    "div",
    "project-symbol symbol-blue",
    "＋"
  );

  const info = document.createElement("div");
  info.className = "project-info";

  const titleLine = document.createElement("div");
  titleLine.className = "project-title-line";

  const title = createTextElement("h3", "", project.title);

  const status = createTextElement(
    "span",
    "status",
    "آگهی ثبت‌شده"
  );

  titleLine.append(title, status);

  const description = createTextElement(
    "p",
    "",
    project.description
  );

  const meta = document.createElement("div");
  meta.className = "project-meta";

  meta.append(
    createTextElement("span", "", "◷ آگهی جدید"),
    createTextElement(
      "span",
      "",
      "⌖ " + (project.city || "همکاری آنلاین")
    ),
    createTextElement(
      "span",
      "",
      "▦ " + project.category
    )
  );

  info.append(titleLine, description, meta);

  // نمایش شماره فقط با اجازه کارفرما
  if (project.showPhone && project.phone) {
    const phone = createTextElement(
      "span",
      "project-phone",
      "شماره تماس: " + project.phone
    );

    info.appendChild(phone);
  }

  main.append(symbol, info);

  const side = document.createElement("div");
  side.className = "project-side";

  side.append(
    createTextElement(
      "strong",
      "",
      formatBudget(project.budget)
    ),
    createTextElement(
      "small",
      "",
      "بودجه پیشنهادی"
    ),
    createTextElement(
      "small",
      "",
      "زمان: " + (project.deadline || "توافقی")
    )
  );

  const button = createTextElement(
    "button",
    "btn btn-outline proposal-btn",
    "مشاهده پروژه"
  );

  button.type = "button";

 button.addEventListener("click", () => {
  window.location.href =
    "./project-details.html?id=" + encodeURIComponent(project.id);
});

  side.appendChild(button);

  card.append(main, side);

  return card;
}

// ========================================
// خواندن پروژه های ذخیره شده
// ========================================

function getSavedProjects() {
  try {
    const storedData = localStorage.getItem("irannai_projects");

    if (!storedData) {
      return [];
    }

    const projects = JSON.parse(storedData);

    return Array.isArray(projects) ? projects : [];

  } catch (error) {
    console.error("خطا در خواندن پروژه‌ها:", error);

    return [];
  }
}

// ========================================
// نمایش پروژه های ثبت شده
// ========================================

function renderSavedProjects() {
  if (!projectList) {
    console.error("عنصر projectList در صفحه پیدا نشد.");
    return;
  }

  // حذف کارت های قبلی کاربران
  projectList.querySelectorAll(".user-project").forEach(card => {
    card.remove();
  });

  const savedProjects = getSavedProjects();

  // ابتدا پروژه های قدیمی تر و سپس جدیدتر اضافه می شوند
  // تا جدیدترین پروژه در بالای لیست قرار بگیرد.
  savedProjects.slice().reverse().forEach(project => {

    if (
      !project ||
      !project.title ||
      !project.description ||
      !project.category
    ) {
      return;
    }

    const card = createProjectCard(project);

    projectList.prepend(card);
  });

  console.log(
    "تعداد پروژه های ذخیره شده:",
    savedProjects.length
  );

  filterProjects();
}

// ========================================
// جستجو و فیلتر پروژه ها
// ========================================

function filterProjects() {
  if (!projectList) {
    return;
  }

  const searchTerm = searchInput
    ? searchInput.value.trim().toLowerCase()
    : "";

  const selectedCategory = categoryFilter
    ? categoryFilter.value
    : "all";

  const cards = [
    ...projectList.querySelectorAll(".project-card")
  ];

  let visibleCount = 0;

  cards.forEach(card => {

    const title = (
      card.querySelector("h3")?.textContent || ""
    ).toLowerCase();

    const description = (
      card.querySelector(".project-info p")?.textContent || ""
    ).toLowerCase();

    const meta = (
      card.querySelector(".project-meta")?.textContent || ""
    ).toLowerCase();

    const category = card.dataset.category;

    const matchesText =
      title.includes(searchTerm) ||
      description.includes(searchTerm) ||
      meta.includes(searchTerm);

    const matchesCategory =
      selectedCategory === "all" ||
      category === selectedCategory;

    const visible = matchesText && matchesCategory;

    card.hidden = !visible;

    if (visible) {
      visibleCount++;
    }
  });

  // پیام نبودن پروژه
  let emptyMessage = document.getElementById("emptyProjects");

  if (visibleCount === 0) {

    if (!emptyMessage) {
      emptyMessage = document.createElement("p");

      emptyMessage.id = "emptyProjects";
      emptyMessage.className = "demo-note";
      emptyMessage.textContent =
        "پروژه‌ای با این مشخصات پیدا نشد.";

      projectList.appendChild(emptyMessage);
    }

  } else if (emptyMessage) {

    emptyMessage.remove();
  }
}

// ========================================
// دکمه جستجو
// ========================================

if (searchBtn) {
  searchBtn.addEventListener("click", () => {

    filterProjects();

    document.getElementById("projects")?.scrollIntoView({
      behavior: "smooth"
    });

  });
}

if (searchInput) {
  searchInput.addEventListener("input", filterProjects);
}

if (categoryFilter) {
  categoryFilter.addEventListener("change", filterProjects);
}

// ========================================
// انتخاب دسته بندی از کارت ها
// ========================================

document.querySelectorAll(".category-card").forEach(button => {

  button.addEventListener("click", () => {

    const category = button.dataset.category;

    if (categoryFilter) {
      categoryFilter.value = category;
    }

    document.querySelectorAll(".category-card").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    filterProjects();

    document.getElementById("projects")?.scrollIntoView({
      behavior: "smooth"
    });

  });

});

// ========================================
// دسترسی به تابع برای تست
// ========================================

window.renderSavedProjects = renderSavedProjects;

// ========================================
// نمایش اولیه پروژه ها
// ========================================

renderSavedProjects();

// ========================================
// هماهنگی بین تب های مرورگر
// ========================================

window.addEventListener("storage", event => {

  if (event.key === "irannai_projects") {
    renderSavedProjects();
  }

});
