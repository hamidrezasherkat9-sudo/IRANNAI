
"use strict";

// دریافت عناصر صفحه
const projectDetails = document.getElementById("projectDetails");
const projectNotFound = document.getElementById("projectNotFound");
const projectTitle = document.getElementById("projectTitle");
const projectDescription = document.getElementById("projectDescription");
const projectCategory = document.getElementById("projectCategory");
const projectCity = document.getElementById("projectCity");
const projectCityCopy = document.getElementById("projectCityCopy");
const projectDate = document.getElementById("projectDate");
const projectBudget = document.getElementById("projectBudget");
const projectDeadline = document.getElementById("projectDeadline");
const projectPhone = document.getElementById("projectPhone");
const contactBox = document.getElementById("contactBox");
const offerForm = document.getElementById("offerForm");
const toast = document.getElementById("toast");

// دریافت شناسه پروژه از آدرس
const params = new URLSearchParams(window.location.search);
const projectId = params.get("id");

// دریافت پروژه‌های ذخیره‌شده
function getProjects() {
  try {
    const projects = JSON.parse(
      localStorage.getItem("irannai_projects") || "[]"
    );

    return Array.isArray(projects) ? projects : [];
  } catch (error) {
    console.error("خطا در خواندن پروژه‌ها:", error);
    return [];
  }
}

// نمایش پیام
function showMessage(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// فرمت بودجه
function formatBudget(amount) {
  const number = Number(amount);

  if (!Number.isFinite(number) || number <= 0) {
    return "توافقی";
  }

  return number.toLocaleString("fa-IR") + " تومان";
}

// تبدیل تاریخ
function formatDate(date) {
  if (!date) return "نامشخص";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "نامشخص";
  }

  return parsedDate.toLocaleDateString("fa-IR");
}

// نمایش اطلاعات پروژه
function renderProject(project) {
  projectTitle.textContent = project.title || "بدون عنوان";

  projectDescription.textContent =
    project.description || "توضیحاتی ثبت نشده است.";

  projectCategory.textContent = project.category || "نامشخص";

  projectCity.textContent = project.city || "نامشخص";

  if (projectCityCopy) {
    projectCityCopy.textContent = project.city || "نامشخص";
  }

  projectDate.textContent = formatDate(project.createdAt);

  projectBudget.textContent = formatBudget(project.budget);

  projectDeadline.textContent = project.deadline || "توافقی";

  // نمایش شماره تماس فقط با اجازه کارفرما
  if (project.showPhone && project.phone) {
    contactBox.hidden = false;
    projectPhone.textContent = project.phone;
  } else {
    contactBox.hidden = true;
  }
}

// پیدا کردن پروژه
function loadProject() {
  const projects = getProjects();

  const project = projects.find(
    item => String(item.id) === String(projectId)
  );

  if (!project) {
    projectDetails.hidden = true;
    projectNotFound.hidden = false;
    return;
  }

  projectDetails.hidden = false;
  projectNotFound.hidden = true;

  renderProject(project);
}

// دریافت پیشنهادهای قبلی
function getOffers() {
  try {
    const offers = JSON.parse(
      localStorage.getItem("irannai_offers") || "[]"
    );

    return Array.isArray(offers) ? offers : [];
  } catch (error) {
    return [];
  }
}

// ثبت پیشنهاد مجری
if (offerForm) {
  offerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const freelancerName =
      document.getElementById("freelancerName").value.trim();

    const offerPrice =
      Number(document.getElementById("offerPrice").value);

    const offerDuration =
      Number(document.getElementById("offerDuration").value);

    const offerDescription =
      document.getElementById("offerDescription").value.trim();

    if (!freelancerName || !offerDescription) {
      showMessage("لطفاً اطلاعات پیشنهاد را کامل کنید.");
      return;
    }

    if (!Number.isFinite(offerPrice) || offerPrice <= 0) {
      showMessage("مبلغ پیشنهادی معتبر نیست.");
      return;
    }

    if (!Number.isInteger(offerDuration) || offerDuration <= 0) {
      showMessage("زمان تحویل باید بیشتر از صفر باشد.");
      return;
    }

    const projects = getProjects();

    const projectExists = projects.some(
      item => String(item.id) === String(projectId)
    );

    if (!projectExists) {
      showMessage("پروژه موردنظر پیدا نشد.");
      return;
    }

    const offers = getOffers();

    const newOffer = {
      id: Date.now(),
      projectId: projectId,
      freelancerName: freelancerName,
      price: offerPrice,
      duration: offerDuration,
      description: offerDescription,
      createdAt: new Date().toISOString(),
      status: "در انتظار بررسی"
    };

    offers.push(newOffer);

    try {
      localStorage.setItem("irannai_offers", JSON.stringify(offers));
    } catch (error) {
      showMessage("ذخیره پیشنهاد انجام نشد.");
      return;
    }

    offerForm.reset();

    showMessage("پیشنهاد شما با موفقیت ثبت شد.");
  });
}

// اجرای صفحه
if (projectDetails && projectNotFound) {
  loadProject();
}
