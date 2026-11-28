
"use strict";

const PROJECTS_KEY = "irannai_projects";

const projectList = document.getElementById("architectureProjectList");
const projectEmpty = document.getElementById("architectureProjectEmpty");
const projectSearch = document.getElementById("architectureProjectSearch");
const projectSort = document.getElementById("architectureProjectSort");
const projectCount = document.getElementById("architectureProjectCount");
const toast = document.getElementById("architectureToast");

let allProjects = [];

function getProjects() {
    try {
        const saved = JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("خطا در خواندن پروژه‌ها:", error);
        return [];
    }
}

function formatBudget(value) {
    const budget = Number(value);

    if (!Number.isFinite(budget) || budget <= 0) {
        return "توافقی";
    }

    return new Intl.NumberFormat("fa-IR").format(budget) + " تومان";
}

function formatDate(value) {
    if (!value) return "نامشخص";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "نامشخص";
    }

    return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric"
    }).format(date);
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined && text !== null) {
        element.textContent = text;
    }

    return element;
}

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timeout);

    showToast.timeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function createProjectCard(project) {
    const card = createElement("article", "architecture-project-card");

    const top = createElement("div", "architecture-project-card-top");

    const category = createElement(
        "span",
        "architecture-project-category",
        "معماری و طراحی داخلی"
    );

    const date = createElement(
        "span",
        "architecture-project-date",
        formatDate(project.createdAt)
    );

    top.append(category, date);

    const title = createElement(
        "h3",
        "architecture-project-title",
        project.title || "بدون عنوان"
    );

    const description = createElement(
        "p",
        "architecture-project-description",
        project.description || "توضیحاتی برای این پروژه ثبت نشده است."
    );

    const meta = createElement("div", "architecture-project-meta");

    const budgetItem = createElement("div", "architecture-project-meta-item");
    const budgetLabel = createElement("span", "architecture-meta-label", "بودجه پروژه");
    const budgetValue = createElement(
        "strong",
        "architecture-meta-value",
        formatBudget(project.budget)
    );
    budgetItem.append(budgetLabel, budgetValue);

    const cityItem = createElement("div", "architecture-project-meta-item");
    const cityLabel = createElement("span", "architecture-meta-label", "موقعیت");
    const cityValue = createElement(
        "strong",
        "architecture-meta-value",
        project.city || "غیرمشخص"
    );
    cityItem.append(cityLabel, cityValue);

    const deadlineItem = createElement("div", "architecture-project-meta-item");
    const deadlineLabel = createElement("span", "architecture-meta-label", "زمان تحویل");
    const deadlineValue = createElement(
        "strong",
        "architecture-meta-value",
        project.deadline || "توافقی"
    );
    deadlineItem.append(deadlineLabel, deadlineValue);

    meta.append(budgetItem, cityItem, deadlineItem);

    const footer = createElement("div", "architecture-project-card-footer");

    const status = createElement(
        "span",
        "architecture-project-status",
        project.status || "آماده همکاری"
    );

    const detailsLink = createElement(
        "a",
        "architecture-project-details-btn",
        "مشاهده جزئیات ←"
    );

    detailsLink.href = `project-details.html?id=${encodeURIComponent(project.id)}`;

    footer.append(status, detailsLink);

    card.append(top, title, description, meta, footer);

    return card;
}

function renderProjects() {
    if (!projectList) return;

    const searchTerm = projectSearch
        ? projectSearch.value.trim().toLowerCase()
        : "";

    const sortType = projectSort ? projectSort.value : "newest";

    let filteredProjects = allProjects.filter(project => {
        const matchesCategory =
            project.category === "معماری و طراحی داخلی";

        const searchableText = [
            project.title,
            project.description,
            project.city
        ].join(" ").toLowerCase();

        return matchesCategory && searchableText.includes(searchTerm);
    });

    if (sortType === "budget-high") {
        filteredProjects.sort(
            (a, b) => Number(b.budget || 0) - Number(a.budget || 0)
        );
    } else if (sortType === "budget-low") {
        filteredProjects.sort(
            (a, b) => Number(a.budget || 0) - Number(b.budget || 0)
        );
    } else {
        filteredProjects.sort(
            (a, b) =>
                new Date(b.createdAt || 0).getTime() -
                new Date(a.createdAt || 0).getTime()
        );
    }

    projectList.innerHTML = "";

    filteredProjects.forEach(project => {
        projectList.appendChild(createProjectCard(project));
    });

    if (projectCount) {
        const total = allProjects.filter(
            project => project.category === "معماری و طراحی داخلی"
        ).length;

        projectCount.textContent = new Intl.NumberFormat("fa-IR").format(total);
    }

    if (projectEmpty) {
        projectEmpty.hidden = filteredProjects.length > 0;
    }
}

function loadProjects() {
    allProjects = getProjects();
    renderProjects();
}

if (projectSearch) {
    projectSearch.addEventListener("input", renderProjects);
}

if (projectSort) {
    projectSort.addEventListener("change", renderProjects);
}

window.addEventListener("storage", event => {
    if (event.key === PROJECTS_KEY) {
        loadProjects();
    }
});

window.renderArchitectureProjects = loadProjects;

loadProjects();
