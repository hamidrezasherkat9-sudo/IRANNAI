
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const PROJECTS_KEY = "irannai_projects";

    const projectList = document.getElementById("seoProjectList");
    const emptyState = document.getElementById("seoProjectEmpty");
    const searchInput = document.getElementById("seoProjectSearch");
    const sortSelect = document.getElementById("seoProjectSort");
    const projectCount = document.getElementById("seoProjectCount");
    const toast = document.getElementById("seoToast");

    let allSeoProjects = [];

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

        return budget.toLocaleString("fa-IR") + " تومان";
    }

    function formatDate(dateValue) {
        if (!dateValue) {
            return "نامشخص";
        }

        const date = new Date(dateValue);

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

    function createProjectCard(project) {

        const card = createElement(
            "article",
            "seo-project-card"
        );

        const top = createElement(
            "div",
            "seo-project-card-top"
        );

        const category = createElement(
            "span",
            "seo-project-category",
            "سئو و بازاریابی"
        );

        const date = createElement(
            "span",
            "seo-project-date",
            formatDate(project.createdAt)
        );

        top.append(category, date);

        const title = createElement(
            "h3",
            "seo-project-title",
            project.title || "پروژه بدون عنوان"
        );

        const description = createElement(
            "p",
            "seo-project-description",
            project.description || "توضیحاتی برای این پروژه ثبت نشده است."
        );

        const meta = createElement(
            "div",
            "seo-project-meta"
        );

        const metaItems = [
            {
                label: "بودجه پیشنهادی",
                value: formatBudget(project.budget)
            },
            {
                label: "موقعیت",
                value: project.city || "نامشخص"
            },
            {
                label: "مهلت تحویل",
                value: project.deadline || "توافقی"
            }
        ];

        metaItems.forEach(item => {

            const wrapper = createElement(
                "div",
                "seo-project-meta-item"
            );

            const label = createElement(
                "span",
                "seo-meta-label",
                item.label
            );

            const value = createElement(
                "strong",
                "seo-meta-value",
                item.value
            );

            wrapper.append(label, value);
            meta.appendChild(wrapper);

        });

        const footer = createElement(
            "div",
            "seo-project-card-footer"
        );

        const status = createElement(
            "span",
            "seo-project-status",
            "آماده دریافت پیشنهاد"
        );

        const detailsButton = createElement(
            "a",
            "seo-project-details-btn",
            "مشاهده جزئیات ←"
        );

        detailsButton.href =
            "project-details.html?id=" +
            encodeURIComponent(project.id);

        footer.append(status, detailsButton);

        card.append(
            top,
            title,
            description,
            meta,
            footer
        );

        return card;
    }

    function getSeoProjects() {

        return getProjects().filter(project => {
            return project.category === "سئو و بازاریابی";
        });

    }

    function renderProjects() {

        if (!projectList || !emptyState) {
            console.error("عناصر نمایش پروژه در seo.html پیدا نشدند.");
            return;
        }

        const searchTerm = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        let projects = [...allSeoProjects];

        if (searchTerm) {

            projects = projects.filter(project => {

                const title = String(project.title || "").toLowerCase();
                const description = String(project.description || "").toLowerCase();

                return (
                    title.includes(searchTerm) ||
                    description.includes(searchTerm)
                );

            });

        }

        const sortMode = sortSelect ? sortSelect.value : "newest";

        if (sortMode === "budget-high") {

            projects.sort((a, b) => {
                return Number(b.budget || 0) - Number(a.budget || 0);
            });

        } else if (sortMode === "budget-low") {

            projects.sort((a, b) => {
                return Number(a.budget || 0) - Number(b.budget || 0);
            });

        } else {

            projects.sort((a, b) => {
                return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            });

        }

        projectList.replaceChildren();

        projects.forEach(project => {
            projectList.appendChild(createProjectCard(project));
        });

        emptyState.hidden = projects.length > 0;

        if (projectCount) {
            projectCount.textContent =
                allSeoProjects.length.toLocaleString("fa-IR");
        }

    }

    function showToast(message) {

        if (!toast) {
            return;
        }

        toast.textContent = message;
        toast.classList.add("show");

        window.setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);

    }

    function loadProjects() {

        allSeoProjects = getSeoProjects();

        renderProjects();

    }

    if (searchInput) {
        searchInput.addEventListener("input", renderProjects);
    }

    if (sortSelect) {
        sortSelect.addEventListener("change", renderProjects);
    }

    window.addEventListener("storage", event => {

        if (event.key === PROJECTS_KEY) {
            loadProjects();
        }

    });

    loadProjects();

});
