
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const PROJECTS_KEY = "irannai_projects";

    const projectList = document.getElementById("designProjectList");
    const emptyState = document.getElementById("designProjectEmpty");
    const searchInput = document.getElementById("designProjectSearch");
    const sortSelect = document.getElementById("designProjectSort");
    const projectCount = document.getElementById("designProjectCount");
    const toast = document.getElementById("designToast");

    let searchTerm = "";
    let sortMode = "newest";

    function getProjects() {
        try {
            const projects = JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]");
            return Array.isArray(projects) ? projects : [];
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
            element.textContent = text;
        }

        return element;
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

    function showToast(message) {
        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(showToast.timer);

        showToast.timer = setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);
    }

    function createProjectCard(project) {
        const card = createElement("article", "design-project-card");

        const top = createElement("div", "design-project-card-top");

        const category = createElement(
            "span",
            "design-project-category",
            "طراحی گرافیک و UI/UX"
        );

        const date = createElement(
            "span",
            "design-project-date",
            formatDate(project.createdAt)
        );

        top.append(category, date);

        const title = createElement(
            "h3",
            "design-project-title",
            project.title || "پروژه بدون عنوان"
        );

        const description = createElement(
            "p",
            "design-project-description",
            project.description || "توضیحاتی برای این پروژه ثبت نشده است."
        );

        const meta = createElement("div", "design-project-meta");

        const metaItems = [
            {
                label: "بودجه پیشنهادی",
                value: formatBudget(project.budget)
            },
            {
                label: "محل پروژه",
                value: project.city || "غیرمشخص"
            },
            {
                label: "مهلت انجام",
                value: project.deadline || "توافقی"
            }
        ];

        metaItems.forEach(item => {
            const wrapper = createElement("div", "design-project-meta-item");

            wrapper.append(
                createElement("span", "design-meta-label", item.label),
                createElement("strong", "design-meta-value", item.value)
            );

            meta.appendChild(wrapper);
        });

        const footer = createElement("div", "design-project-card-footer");

        const status = createElement(
            "span",
            "design-project-status",
            project.status || "آماده دریافت پیشنهاد"
        );

        const detailsButton = createElement(
            "a",
            "design-project-details-btn",
            "مشاهده جزئیات پروژه ←"
        );

        detailsButton.href =
            "project-details.html?id=" + encodeURIComponent(project.id);

        footer.append(status, detailsButton);

        card.append(top, title, description, meta, footer);

        return card;
    }

    function getDesignProjects() {
        return getProjects().filter(project =>
            project.category === "طراحی گرافیک و UI/UX"
        );
    }

    function renderProjects() {
        if (!projectList) return;

        const allProjects = getDesignProjects();

        let filteredProjects = allProjects.filter(project => {
            const title = String(project.title || "").toLowerCase();
            const description = String(project.description || "").toLowerCase();

            return (
                title.includes(searchTerm) ||
                description.includes(searchTerm)
            );
        });

        if (sortMode === "newest") {
            filteredProjects.sort(
                (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
            );
        } else if (sortMode === "budget-high") {
            filteredProjects.sort(
                (a, b) => Number(b.budget || 0) - Number(a.budget || 0)
            );
        } else if (sortMode === "budget-low") {
            filteredProjects.sort(
                (a, b) => Number(a.budget || 0) - Number(b.budget || 0)
            );
        }

        projectList.replaceChildren();

        filteredProjects.forEach(project => {
            projectList.appendChild(createProjectCard(project));
        });

        if (projectCount) {
            projectCount.textContent = new Intl.NumberFormat("fa-IR").format(
                allProjects.length
            );
        }

        if (emptyState) {
            emptyState.hidden = filteredProjects.length !== 0;

            const emptyTitle = emptyState.querySelector("h3");
            const emptyDescription = emptyState.querySelector("p");

            if (allProjects.length > 0 && filteredProjects.length === 0) {
                if (emptyTitle) {
                    emptyTitle.textContent = "پروژه‌ای با این مشخصات پیدا نشد.";
                }

                if (emptyDescription) {
                    emptyDescription.textContent =
                        "عبارت جست‌وجو را تغییر بده و دوباره امتحان کن.";
                }
            } else {
                if (emptyTitle) {
                    emptyTitle.textContent = "هنوز پروژه‌ای ثبت نشده است.";
                }

                if (emptyDescription) {
                    emptyDescription.textContent =
                        "به‌محض ثبت پروژه جدید در حوزه طراحی گرافیک و UI/UX، اینجا نمایش داده خواهد شد.";
                }
            }
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", event => {
            searchTerm = event.target.value.trim().toLowerCase();
            renderProjects();
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener("change", event => {
            sortMode = event.target.value;
            renderProjects();
        });
    }

    window.addEventListener("storage", event => {
        if (event.key === PROJECTS_KEY) {
            renderProjects();
        }
    });

    renderProjects();

    window.renderDesignProjects = renderProjects;

    console.log("IRANNAI Design Projects: Ready");
});
