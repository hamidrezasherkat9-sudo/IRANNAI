
"use strict";

/* =========================================
   IRANNAI - BUSINESS PROJECTS
========================================= */

const PROJECTS_KEY = "irannai_projects";

const projectList = document.getElementById("businessProjectList");
const projectEmpty = document.getElementById("businessProjectEmpty");
const projectSearch = document.getElementById("businessProjectSearch");
const projectSort = document.getElementById("businessProjectSort");
const projectCount = document.getElementById("businessProjectCount");
const toast = document.getElementById("businessToast");

const TARGET_CATEGORY = "خدمات اداری و کسب‌وکار";

/* =========================================
   HELPERS
========================================= */

function getProjects() {
    try {
        const savedProjects = JSON.parse(
            localStorage.getItem(PROJECTS_KEY) || "[]"
        );

        return Array.isArray(savedProjects) ? savedProjects : [];
    } catch (error) {
        console.error("خطا در خواندن پروژه‌ها:", error);
        return [];
    }
}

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

function formatBudget(value) {
    const budget = Number(value);

    if (!Number.isFinite(budget) || budget <= 0) {
        return "توافقی";
    }

    return budget.toLocaleString("fa-IR") + " تومان";
}

function formatDate(value) {
    if (!value) {
        return "نامشخص";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "نامشخص";
    }

    return date.toLocaleDateString("fa-IR");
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

/* =========================================
   PROJECT CARD
========================================= */

function createProjectCard(project) {
    const card = createElement(
        "article",
        "business-project-card"
    );

    const top = createElement(
        "div",
        "business-project-card-top"
    );

    const category = createElement(
        "span",
        "business-project-category",
        TARGET_CATEGORY
    );

    const date = createElement(
        "span",
        "business-project-date",
        formatDate(project.createdAt)
    );

    top.append(category, date);

    const title = createElement(
        "h3",
        "business-project-title",
        project.title || "پروژه بدون عنوان"
    );

    const description = createElement(
        "p",
        "business-project-description",
        project.description || "توضیحاتی برای این پروژه ثبت نشده است."
    );

    const meta = createElement(
        "div",
        "business-project-meta"
    );

    const budgetItem = createMetaItem(
        "بودجه پیشنهادی",
        formatBudget(project.budget)
    );

    const cityItem = createMetaItem(
        "موقعیت",
        project.city || "نامشخص"
    );

    const deadlineItem = createMetaItem(
        "مهلت تحویل",
        project.deadline || "توافقی"
    );

    meta.append(budgetItem, cityItem, deadlineItem);

    const footer = createElement(
        "div",
        "business-project-card-footer"
    );

    const status = createElement(
        "span",
        "business-project-status",
        "آماده دریافت پیشنهاد"
    );

    const detailsLink = createElement(
        "a",
        "business-project-details-btn",
        "مشاهده جزئیات ←"
    );

    detailsLink.href =
        "project-details.html?id=" + encodeURIComponent(project.id);

    footer.append(status, detailsLink);

    card.append(top, title, description, meta, footer);

    return card;
}

function createMetaItem(label, value) {
    const item = createElement(
        "div",
        "business-project-meta-item"
    );

    const labelElement = createElement(
        "span",
        "business-meta-label",
        label
    );

    const valueElement = createElement(
        "strong",
        "business-meta-value",
        value
    );

    item.append(labelElement, valueElement);

    return item;
}

/* =========================================
   FILTER AND SORT
========================================= */

function getBusinessProjects() {
    return getProjects().filter(project => {
        return project.category === TARGET_CATEGORY;
    });
}

function filterAndSortProjects(projects) {
    const searchTerm = projectSearch
        ? projectSearch.value.trim().toLowerCase()
        : "";

    const sortValue = projectSort
        ? projectSort.value
        : "newest";

    let filteredProjects = projects.filter(project => {
        const searchableText = [
            project.title,
            project.description,
            project.city
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        return searchableText.includes(searchTerm);
    });

    if (sortValue === "newest") {
        filteredProjects.sort((a, b) => {
            return Number(b.id) - Number(a.id);
        });
    }

    if (sortValue === "budget-high") {
        filteredProjects.sort((a, b) => {
            return Number(b.budget || 0) - Number(a.budget || 0);
        });
    }

    if (sortValue === "budget-low") {
        filteredProjects.sort((a, b) => {
            return Number(a.budget || 0) - Number(b.budget || 0);
        });
    }

    return filteredProjects;
}

/* =========================================
   RENDER PROJECTS
========================================= */

function renderBusinessProjects() {
    if (!projectList || !projectEmpty) {
        console.warn("عناصر نمایش پروژه در صفحه پیدا نشدند.");
        return;
    }

    const allBusinessProjects = getBusinessProjects();

    if (projectCount) {
        projectCount.textContent =
            allBusinessProjects.length.toLocaleString("fa-IR");
    }

    const visibleProjects = filterAndSortProjects(
        allBusinessProjects
    );

    projectList.innerHTML = "";

    visibleProjects.forEach(project => {
        projectList.appendChild(
            createProjectCard(project)
        );
    });

    if (visibleProjects.length === 0) {
        projectEmpty.hidden = false;

        const emptyTitle = projectEmpty.querySelector("h3");
        const emptyDescription = projectEmpty.querySelector("p");

        if (allBusinessProjects.length > 0) {
            if (emptyTitle) {
                emptyTitle.textContent = "پروژه‌ای با این مشخصات پیدا نشد.";
            }

            if (emptyDescription) {
                emptyDescription.textContent =
                    "عبارت جست‌وجو را تغییر بده و دوباره امتحان کن.";
            }
        } else {
            if (emptyTitle) {
                emptyTitle.textContent =
                    "هنوز پروژه‌ای در این بخش ثبت نشده است.";
            }

            if (emptyDescription) {
                emptyDescription.textContent =
                    "با ثبت اولین پروژه کسب‌وکار، فرصت همکاری در این قسمت نمایش داده می‌شود.";
            }
        }
    } else {
        projectEmpty.hidden = true;
    }
}

/* =========================================
   EVENT LISTENERS
========================================= */

if (projectSearch) {
    projectSearch.addEventListener(
        "input",
        renderBusinessProjects
    );
}

if (projectSort) {
    projectSort.addEventListener(
        "change",
        renderBusinessProjects
    );
}

window.addEventListener("storage", event => {
    if (event.key === PROJECTS_KEY) {
        renderBusinessProjects();
    }
});

/* =========================================
   INITIALIZE
========================================= */

window.renderBusinessProjects = renderBusinessProjects;

renderBusinessProjects();
