
"use strict";

/* =====================================
   IRANNAI - Employer Dashboard
===================================== */

const PROJECTS_KEY = "irannai_projects";
const OFFERS_KEY = "irannai_offers";

const projectList = document.getElementById("employerProjectList");
const offerList = document.getElementById("employerOfferList");

const projectEmpty = document.getElementById("projectEmpty");
const offerEmpty = document.getElementById("offerEmpty");

const totalProjectsEl = document.getElementById("totalProjects");
const totalOffersEl = document.getElementById("totalOffers");
const pendingOffersEl = document.getElementById("pendingOffers");
const acceptedOffersEl = document.getElementById("acceptedOffers");

const sidebarOfferCount = document.getElementById("sidebarOfferCount");
const offerSectionCount = document.getElementById("offerSectionCount");

const toast = document.getElementById("dashboardToast");

/* دریافت اطلاعات */

function getProjects() {
    try {
        const data = JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function getOffers() {
    try {
        const data = JSON.parse(localStorage.getItem(OFFERS_KEY) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

/* ذخیره اطلاعات */

function saveOffers(offers) {
    localStorage.setItem(OFFERS_KEY, JSON.stringify(offers));
}

/* ابزارهای نمایشی */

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
    const amount = Number(value);

    if (!Number.isFinite(amount)) {
        return "توافقی";
    }

    return amount.toLocaleString("fa-IR") + " تومان";
}

function formatDate(value) {
    if (!value) return "ثبت نشده";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleDateString("fa-IR");
}

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    window.clearTimeout(showToast.timer);

    showToast.timer = window.setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

/* وضعیت پیشنهاد */

function getOfferStatus(offer) {
    return offer.status || "در انتظار بررسی";
}

/* ساخت کارت پروژه */

function createProjectCard(project, offers) {
    const card = createElement("article", "employer-project-card");

    const relatedOffers = offers.filter(
        offer => String(offer.projectId) === String(project.id)
    );

    const top = createElement("div", "project-card-top");

    const title = createElement("h3", "", project.title || "پروژه بدون عنوان");
    const status = createElement(
        "span",
        "project-status",
        project.status || "ثبت‌شده"
    );

    top.append(title, status);

    const description = createElement(
        "p",
        "project-description",
        project.description || "توضیحی برای این پروژه ثبت نشده است."
    );

    const details = createElement("div", "project-details-row");

    const category = createElement(
        "span",
        "project-detail-item",
        "دسته‌بندی: " + (project.category || "نامشخص")
    );

    const city = createElement(
        "span",
        "project-detail-item",
        "شهر: " + (project.city || "نامشخص")
    );

    const budget = createElement(
        "span",
        "project-detail-item",
        "بودجه: " + formatBudget(project.budget)
    );

    const deadline = createElement(
        "span",
        "project-detail-item",
        "مهلت: " + (project.deadline || "تعیین نشده")
    );

    details.append(category, city, budget, deadline);

    const footer = createElement("div", "project-card-footer");

    const offerCount = createElement(
        "span",
        "project-offer-count",
        relatedOffers.length.toLocaleString("fa-IR") + " پیشنهاد همکاری"
    );

    const detailsLink = createElement("a", "details-button", "مشاهده پروژه");
    detailsLink.href =
        "project-details.html?id=" + encodeURIComponent(project.id);

    footer.append(offerCount, detailsLink);

    card.append(top, description, details, footer);

    return card;
}

/* ساخت کارت پیشنهاد */

function createOfferCard(offer, project) {
    const card = createElement("article", "offer-item");

    const header = createElement("div", "offer-header");

    const freelancerInfo = createElement("div", "freelancer-info");

    const avatar = createElement(
        "div",
        "freelancer-avatar",
        (offer.freelancerName || "م").trim().charAt(0)
    );

    const nameWrapper = createElement("div");
    const name = createElement(
        "h3",
        "",
        offer.freelancerName || "مجری ناشناس"
    );

    const projectName = createElement(
        "p",
        "",
        "برای پروژه: " + (project.title || "پروژه بدون عنوان")
    );

    nameWrapper.append(name, projectName);
    freelancerInfo.append(avatar, nameWrapper);

    const statusText = getOfferStatus(offer);

    const status = createElement(
        "span",
        "offer-status",
        statusText
    );

    header.append(freelancerInfo, status);

    const meta = createElement("div", "offer-meta");

    meta.append(
        createElement(
            "span",
            "",
            "مبلغ پیشنهادی: " + formatBudget(offer.price)
        ),
        createElement(
            "span",
            "",
            "زمان تحویل: " + (offer.duration || "تعیین نشده")
        ),
        createElement(
            "span",
            "",
            "تاریخ: " + formatDate(offer.createdAt)
        )
    );

    const description = createElement(
        "p",
        "offer-description",
        offer.description || "توضیحی ثبت نشده است."
    );

    const actions = createElement("div", "offer-actions");

    if (statusText === "در انتظار بررسی") {
        const acceptButton = createElement(
            "button",
            "accept-button",
            "پذیرش پیشنهاد"
        );

        acceptButton.type = "button";
        acceptButton.addEventListener("click", () => {
            updateOfferStatus(offer.id, "پذیرفته‌شده");
        });

        const rejectButton = createElement(
            "button",
            "reject-button",
            "رد پیشنهاد"
        );

        rejectButton.type = "button";
        rejectButton.addEventListener("click", () => {
            updateOfferStatus(offer.id, "رد شده");
        });

        actions.append(acceptButton, rejectButton);
    }

    const detailsButton = createElement(
        "a",
        "details-button",
        "مشاهده پروژه"
    );

    detailsButton.href =
        "project-details.html?id=" + encodeURIComponent(project.id);

    actions.append(detailsButton);

    card.append(header, meta, description, actions);

    return card;
}

/* تغییر وضعیت پیشنهاد */

function updateOfferStatus(offerId, newStatus) {
    const offers = getOffers();

    const offer = offers.find(
        item => String(item.id) === String(offerId)
    );

    if (!offer) {
        showToast("پیشنهاد موردنظر پیدا نشد.");
        return;
    }

    offer.status = newStatus;

    saveOffers(offers);

    showToast(
        newStatus === "پذیرفته‌شده"
            ? "پیشنهاد همکاری پذیرفته شد."
            : "پیشنهاد همکاری رد شد."
    );

    renderDashboard();
}

/* به‌روزرسانی آمار */

function updateStatistics(projects, offers) {
    const pending = offers.filter(
        offer => getOfferStatus(offer) === "در انتظار بررسی"
    );

    const accepted = offers.filter(
        offer => getOfferStatus(offer) === "پذیرفته‌شده"
    );

    if (totalProjectsEl) {
        totalProjectsEl.textContent =
            projects.length.toLocaleString("fa-IR");
    }

    if (totalOffersEl) {
        totalOffersEl.textContent =
            offers.length.toLocaleString("fa-IR");
    }

    if (pendingOffersEl) {
        pendingOffersEl.textContent =
            pending.length.toLocaleString("fa-IR");
    }

    if (acceptedOffersEl) {
        acceptedOffersEl.textContent =
            accepted.length.toLocaleString("fa-IR");
    }

    if (sidebarOfferCount) {
        sidebarOfferCount.textContent =
            offers.length.toLocaleString("fa-IR");
    }

    if (offerSectionCount) {
        offerSectionCount.textContent =
            offers.length.toLocaleString("fa-IR");
    }
}

/* نمایش پروژه‌ها */

function renderProjects(projects, offers) {
    if (!projectList) return;

    projectList.replaceChildren();

    if (projectEmpty) {
        projectEmpty.hidden = projects.length > 0;
    }

    projects
        .slice()
        .reverse()
        .forEach(project => {
            projectList.appendChild(
                createProjectCard(project, offers)
            );
        });
}

/* نمایش پیشنهادها */

function renderOffers(projects, offers) {
    if (!offerList) return;

    offerList.replaceChildren();

    const projectIds = new Set(
        projects.map(project => String(project.id))
    );

    const relatedOffers = offers
        .filter(offer => projectIds.has(String(offer.projectId)))
        .slice()
        .reverse();

    if (offerEmpty) {
        offerEmpty.hidden = relatedOffers.length > 0;
    }

    relatedOffers.forEach(offer => {
        const project = projects.find(
            item => String(item.id) === String(offer.projectId)
        );

        if (!project) return;

        offerList.appendChild(
            createOfferCard(offer, project)
        );
    });
}

/* اجرای اصلی داشبورد */

function renderDashboard() {
    const projects = getProjects();

    const projectIds = new Set(
        projects.map(project => String(project.id))
    );

    const offers = getOffers().filter(
        offer => projectIds.has(String(offer.projectId))
    );

    updateStatistics(projects, offers);
    renderProjects(projects, offers);
    renderOffers(projects, offers);
}

/* تازه‌سازی هنگام تغییر اطلاعات */

window.addEventListener("storage", event => {
    if (
        event.key === PROJECTS_KEY ||
        event.key === OFFERS_KEY
    ) {
        renderDashboard();
    }
});

/* شروع */

renderDashboard();
