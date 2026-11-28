
"use strict";

/* =========================================
   IRANNAI - WEB DESIGN CATEGORY
========================================= */

const PROJECTS_KEY = "irannai_projects";

const projectList = document.getElementById("webProjectList");
const projectEmpty = document.getElementById("webProjectEmpty");

const projectSearch = document.getElementById("webProjectSearch");
const projectSort = document.getElementById("webProjectSort");
const projectBudget = document.getElementById("webProjectBudget");

const projectCount = document.getElementById("webProjectCount");
const toast = document.getElementById("webToast");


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


function formatBudget(amount) {
    const budget = Number(amount);

    if (!Number.isFinite(budget) || budget <= 0) {
        return "توافقی";
    }

    return new Intl.NumberFormat("fa-IR").format(budget) + " تومان";
}


function formatDate(dateValue) {
    if (!dateValue) {
        return "تاریخ نامشخص";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "تاریخ نامشخص";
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

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}


/* =========================================
   CATEGORY FILTER
========================================= */

function getWebDesignProjects() {
    return getProjects().filter(project => {
        return project.category === "طراحی سایت";
    });
}


/* =========================================
   PROJECT CARD
========================================= */

function createProjectCard(project) {
    const card = createElement("article", "web-project-card");

    const top = createElement("div", "web-project-card-top");

    const category = createElement(
        "span",
        "web-project-category",
        "طراحی سایت"
    );

    const date = createElement(
        "span",
        "web-project-date",
        formatDate(project.createdAt)
    );

    top.append(category, date);


    const title = createElement(
        "h3",
        "web-project-title",
        project.title || "پروژه بدون عنوان"
    );


    const description = createElement(
        "p",
        "web-project-description",
        project.description || "توضیحاتی برای این پروژه ثبت نشده است."
    );


    const meta = createElement("div", "web-project-meta");

    const budget = createElement("div", "web-project-meta-item");
    budget.append(
        createElement("span", "web-meta-label", "بودجه"),
        createElement(
            "strong",
            "web-meta-value",
            formatBudget(project.budget)
        )
    );

    const city = createElement("div", "web-project-meta-item");
    city.append(
        createElement("span", "web-meta-label", "موقعیت"),
        createElement(
            "strong",
            "web-meta-value",
            project.city || "نامشخص"
        )
    );

    const deadline = createElement("div", "web-project-meta-item");
    deadline.append(
        createElement("span", "web-meta-label", "مهلت انجام"),
        createElement(
            "strong",
            "web-meta-value",
            project.deadline || "توافقی"
        )
    );

    meta.append(budget, city, deadline);


    const footer = createElement("div", "web-project-card-footer");

    const projectStatus = createElement(
        "span",
        "web-project-status",
        project.status || "در انتظار پیشنهاد"
    );

    const detailsLink = createElement(
        "a",
        "web-project-details-btn",
        "مشاهده جزئیات پروژه ←"
    );

    detailsLink.href =
        "project-details.html?id=" + encodeURIComponent(project.id);


    footer.append(projectStatus, detailsLink);

    card.append(top, title, description, meta, footer);

    return card;
}


/* =========================================
   BUDGET FILTER
========================================= */

function matchesBudget(project, selectedBudget) {
    if (selectedBudget === "all") {
        return true;
    }

    const budget = Number(project.budget);

    if (!Number.isFinite(budget) || budget <= 0) {
        return selectedBudget === "all";
    }

    if (selectedBudget === "low") {
        return budget < 5000000;
    }

    if (selectedBudget === "medium") {
        return budget >= 5000000 && budget <= 20000000;
    }

    if (selectedBudget === "high") {
        return budget > 20000000;
    }

    return true;
}


/* =========================================
   SEARCH AND SORT
========================================= */

function getFilteredProjects() {
    let projects = getWebDesignProjects();

    const searchText = projectSearch
        ? projectSearch.value.trim().toLowerCase()
        : "";

    const selectedBudget = projectBudget
        ? projectBudget.value
        : "all";

    const selectedSort = projectSort
        ? projectSort.value
        : "newest";


    if (searchText) {
        projects = projects.filter(project => {
            const title = String(project.title || "").toLowerCase();
            const description = String(project.description || "").toLowerCase();

            return (
                title.includes(searchText) ||
                description.includes(searchText)
            );
        });
    }


    projects = projects.filter(project => {
        return matchesBudget(project, selectedBudget);
    });


    if (selectedSort === "newest") {
        projects.sort((a, b) => {
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });
    }

    if (selectedSort === "budget-high") {
        projects.sort((a, b) => {
            return Number(b.budget || 0) - Number(a.budget || 0);
        });
    }

    if (selectedSort === "budget-low") {
        projects.sort((a, b) => {
            return Number(a.budget || 0) - Number(b.budget || 0);
        });
    }

    return projects;
}


/* =========================================
   RENDER PROJECTS
========================================= */

function renderProjects() {
    if (!projectList || !projectEmpty) {
        console.error("عناصر فهرست پروژه‌ها پیدا نشدند.");
        return;
    }

    const allProjects = getWebDesignProjects();
    const filteredProjects = getFilteredProjects();

    if (projectCount) {
        projectCount.textContent =
            new Intl.NumberFormat("fa-IR").format(allProjects.length);
    }

    projectList.replaceChildren();

    if (filteredProjects.length === 0) {
        projectEmpty.hidden = false;

        if (allProjects.length > 0) {
            const emptyTitle = projectEmpty.querySelector("h3");
            const emptyDescription = projectEmpty.querySelector("p");

            if (emptyTitle) {
                emptyTitle.textContent = "پروژه‌ای با این مشخصات پیدا نشد.";
            }

            if (emptyDescription) {
                emptyDescription.textContent =
                    "عبارت جست‌وجو یا فیلتر بودجه را تغییر دهید.";
            }
        } else {
            const emptyTitle = projectEmpty.querySelector("h3");
            const emptyDescription = projectEmpty.querySelector("p");

            if (emptyTitle) {
                emptyTitle.textContent =
                    "هنوز پروژه‌ای در این دسته ثبت نشده است.";
            }

            if (emptyDescription) {
                emptyDescription.textContent =
                    "به‌محض ثبت پروژه جدید در حوزه طراحی سایت، اینجا نمایش داده خواهد شد.";
            }
        }

        return;
    }

    projectEmpty.hidden = true;

    const fragment = document.createDocumentFragment();

    filteredProjects.forEach(project => {
        fragment.appendChild(createProjectCard(project));
    });

    projectList.appendChild(fragment);
}


/* =========================================
   EVENT LISTENERS
========================================= */

if (projectSearch) {
    projectSearch.addEventListener("input", renderProjects);
}

if (projectSort) {
    projectSort.addEventListener("change", renderProjects);
}

if (projectBudget) {
    projectBudget.addEventListener("change", renderProjects);
}


/* =========================================
   STORAGE UPDATES
========================================= */

window.addEventListener("storage", event => {
    if (event.key === PROJECTS_KEY) {
        renderProjects();
    }
});


/* =========================================
   INITIALIZE
========================================= */

renderProjects();
