
"use strict";

/* =====================================
   IRANNAI - Freelancer Dashboard
   Step 1: Project Discovery
===================================== */

const PROJECTS_KEY = "irannai_projects";

const projectList = document.getElementById("availableProjectList");
const projectEmpty = document.getElementById("availableProjectEmpty");

const searchInput = document.getElementById("projectSearch");
const categorySelect = document.getElementById("projectCategory");

const toast = document.getElementById("freelancerToast");

/* خواندن پروژه‌ها */

function getProjects() {
    try {
        const projects = JSON.parse(
            localStorage.getItem(PROJECTS_KEY) || "[]"
        );

        return Array.isArray(projects) ? projects : [];
    } catch (error) {
        console.error("خطا در خواندن پروژه‌ها:", error);
        return [];
    }
}

/* ساخت امن عناصر */

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined && text !== null) {
        element.textContent = String(text);
    }

    return element;
}

/* فرمت بودجه */

function formatBudget(value) {
    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {
        return "توافقی";
    }

    const amount = Number(value);

    if (!Number.isFinite(amount)) {
        return "توافقی";
    }

    return amount.toLocaleString("fa-IR") + " تومان";
}

/* پیام نمایشی */

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

/* ساخت کارت پروژه */

function createProjectCard(project) {
    const card = createElement(
        "article",
        "freelancer-project-card"
    );

    const top = createElement(
        "div",
        "freelancer-project-top"
    );

    const title = createElement(
        "h3",
        "",
        project.title || "پروژه بدون عنوان"
    );

    const category = createElement(
        "span",
        "project-category-badge",
        project.category || "دسته‌بندی نشده"
    );

    top.append(title, category);

    const description = createElement(
        "p",
        "",
        project.description || "توضیحی برای این پروژه ثبت نشده است."
    );

    const meta = createElement(
        "div",
        "freelancer-project-meta"
    );

    const budget = createElement(
        "span",
        "",
        "بودجه: " + formatBudget(project.budget)
    );

    const city = createElement(
        "span",
        "",
        "موقعیت: " + (project.city || "نامشخص")
    );

    const deadline = createElement(
        "span",
        "",
        "مهلت انجام: " + (project.deadline || "تعیین نشده")
    );

    meta.append(budget, city, deadline);

    const actions = createElement(
        "div",
        "freelancer-project-actions"
    );

    const detailsLink = createElement(
        "a",
        "details-button",
        "مشاهده جزئیات"
    );

    detailsLink.href =
        "project-details.html?id=" +
        encodeURIComponent(project.id);

    const offerLink = createElement(
        "a",
        "details-button send-offer-button",
        "ارسال پیشنهاد همکاری"
    );

    offerLink.href =
        "project-details.html?id=" +
        encodeURIComponent(project.id) +
        "#offerForm";

    actions.append(detailsLink, offerLink);

    card.append(top, description, meta, actions);

    return card;
}

/* پیام خالی */

function showEmptyMessage(message) {
    if (!projectList) return;

    projectList.replaceChildren();

    const empty = createElement(
        "div",
        "empty-state"
    );

    const icon = createElement(
        "div",
        "empty-icon",
        "⌕"
    );

    const heading = createElement(
        "h3",
        "",
        message
    );

    const description = createElement(
        "p",
        "",
        "عبارت جست‌وجو یا دسته‌بندی را تغییر بده."
    );

    empty.append(icon, heading, description);
    projectList.appendChild(empty);
}

/* نمایش پروژه‌ها */

function renderProjects() {
    if (!projectList) return;

    const projects = getProjects();

    const searchTerm = searchInput
        ? searchInput.value.trim().toLocaleLowerCase("fa")
        : "";

    const selectedCategory = categorySelect
        ? categorySelect.value
        : "all";

    const filteredProjects = projects.filter(project => {
        const title = String(project.title || "")
            .toLocaleLowerCase("fa");

        const description = String(project.description || "")
            .toLocaleLowerCase("fa");

        const category = String(project.category || "");

        const matchesSearch =
            !searchTerm ||
            title.includes(searchTerm) ||
            description.includes(searchTerm) ||
            category.toLocaleLowerCase("fa").includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all" ||
            category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    projectList.replaceChildren();

    if (projectEmpty) {
        projectEmpty.hidden = true;
    }

    if (filteredProjects.length === 0) {
        showEmptyMessage(
            projects.length === 0
                ? "هنوز پروژه‌ای ثبت نشده است"
                : "پروژه‌ای با این مشخصات پیدا نشد"
        );
        return;
    }

    filteredProjects
        .slice()
        .reverse()
        .forEach(project => {
            projectList.appendChild(
                createProjectCard(project)
            );
        });
}

/* جست‌وجو */

if (searchInput) {
    searchInput.addEventListener("input", renderProjects);
}

/* فیلتر دسته‌بندی */

if (categorySelect) {
    categorySelect.addEventListener("change", renderProjects);
}

/* فعال شدن حالت انتخاب‌شده منو */

document.querySelectorAll(".sidebar-nav .nav-link").forEach(link => {
    link.addEventListener("click", () => {
        document.querySelectorAll(".sidebar-nav .nav-link")
            .forEach(item => item.classList.remove("active"));

        link.classList.add("active");
    });
});

/* دکمه اعلان‌ها */

const notificationButton = document.getElementById(
    "notificationButton"
);

if (notificationButton) {
    notificationButton.addEventListener("click", () => {
        document.getElementById("notifications")
            ?.scrollIntoView({ behavior: "smooth" });
    });
}

/* تغییر اطلاعات در تب دیگر */

window.addEventListener("storage", event => {
    if (event.key === PROJECTS_KEY) {
        renderProjects();
    }
});

/* شروع */

renderProjects();
