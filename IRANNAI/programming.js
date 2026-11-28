
"use strict";

document.addEventListener("DOMContentLoaded", function () {

    const PROJECTS_KEY = "irannai_projects";

    const projectList = document.getElementById("programmingProjectList");
    const emptyState = document.getElementById("programmingProjectEmpty");
    const searchInput = document.getElementById("programmingProjectSearch");
    const sortSelect = document.getElementById("programmingProjectSort");
    const projectCount = document.getElementById("programmingProjectCount");
    const toast = document.getElementById("programmingToast");

    let projects = [];

    function showToast(message) {
        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(showToast.timer);

        showToast.timer = setTimeout(function () {
            toast.classList.remove("show");
        }, 3000);
    }

    function getProjects() {
        try {
            const saved = JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]");
            return Array.isArray(saved) ? saved : [];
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

        return budget.toLocaleString("fa-IR") + " تومان";
    }

    function formatDate(date) {
        if (!date) return "تاریخ نامشخص";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "تاریخ نامشخص";
        }

        return parsedDate.toLocaleDateString("fa-IR");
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

    function createProjectCard(project) {

        const card = createElement("article", "programming-project-card");

        const top = createElement("div", "programming-project-card-top");

        const category = createElement(
            "span",
            "programming-project-category",
            project.category || "برنامه‌نویسی"
        );

        const date = createElement(
            "span",
            "programming-project-date",
            formatDate(project.createdAt)
        );

        top.append(category, date);

        const title = createElement(
            "h3",
            "programming-project-title",
            project.title || "پروژه بدون عنوان"
        );

        const description = createElement(
            "p",
            "programming-project-description",
            project.description || "توضیحاتی برای این پروژه ثبت نشده است."
        );

        const meta = createElement("div", "programming-project-meta");

        const budgetItem = createElement("div", "programming-project-meta-item");
        budgetItem.append(
            createElement("span", "programming-meta-label", "بودجه پیشنهادی"),
            createElement("strong", "programming-meta-value", formatBudget(project.budget))
        );

        const cityItem = createElement("div", "programming-project-meta-item");
        cityItem.append(
            createElement("span", "programming-meta-label", "موقعیت"),
            createElement("strong", "programming-meta-value", project.city || "غیرمشخص")
        );

        const deadlineItem = createElement("div", "programming-project-meta-item");
        deadlineItem.append(
            createElement("span", "programming-meta-label", "مهلت انجام"),
            createElement("strong", "programming-meta-value", project.deadline || "توافقی")
        );

        meta.append(budgetItem, cityItem, deadlineItem);

        const footer = createElement("div", "programming-project-card-footer");

        const status = createElement(
            "span",
            "programming-project-status",
            project.status || "آماده دریافت پیشنهاد"
        );

        const detailsLink = createElement(
            "a",
            "programming-project-details-btn",
            "مشاهده جزئیات پروژه ←"
        );

        detailsLink.href = "project-details.html?id=" + encodeURIComponent(project.id);

        footer.append(status, detailsLink);

        card.append(top, title, description, meta, footer);

        return card;
    }

    function getProgrammingProjects() {

        return projects.filter(function (project) {
            return project &&
                project.category === "برنامه‌نویسی";
        });
    }

    function renderProjects() {

        if (!projectList || !emptyState) return;

        const searchTerm = searchInput
            ? searchInput.value.trim().toLocaleLowerCase("fa")
            : "";

        let filteredProjects = getProgrammingProjects();

        if (searchTerm) {
            filteredProjects = filteredProjects.filter(function (project) {

                const title = (project.title || "").toLocaleLowerCase("fa");
                const description = (project.description || "").toLocaleLowerCase("fa");

                return title.includes(searchTerm) ||
                    description.includes(searchTerm);
            });
        }

        const sortMode = sortSelect ? sortSelect.value : "newest";

        if (sortMode === "newest") {
            filteredProjects.sort(function (a, b) {
                return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            });
        }

        if (sortMode === "budget-high") {
            filteredProjects.sort(function (a, b) {
                return Number(b.budget || 0) - Number(a.budget || 0);
            });
        }

        if (sortMode === "budget-low") {
            filteredProjects.sort(function (a, b) {
                return Number(a.budget || 0) - Number(b.budget || 0);
            });
        }

        projectList.replaceChildren();

        filteredProjects.forEach(function (project) {
            projectList.appendChild(createProjectCard(project));
        });

        if (projectCount) {
            projectCount.textContent = getProgrammingProjects().length.toLocaleString("fa-IR");
        }

        emptyState.hidden = filteredProjects.length !== 0;
    }

    function loadProjects() {
        projects = getProjects();
        renderProjects();
    }

    if (searchInput) {
        searchInput.addEventListener("input", renderProjects);
    }

    if (sortSelect) {
        sortSelect.addEventListener("change", renderProjects);
    }

    window.addEventListener("storage", function (event) {
        if (event.key === PROJECTS_KEY) {
            loadProjects();
        }
    });

    loadProjects();

});
