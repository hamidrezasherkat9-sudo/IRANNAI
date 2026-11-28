
"use strict";

const USERS_KEY = "irannai_users";
const CURRENT_USER_KEY = "irannai_current_user";

const authForm = document.getElementById("authForm");
const registerTab = document.getElementById("registerTab");
const loginTab = document.getElementById("loginTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const nameGroup = document.getElementById("nameGroup");
const fullNameInput = document.getElementById("fullName");
const phoneInput = document.getElementById("phone");
const passwordInput = document.getElementById("password");

const accountFields = document.getElementById("accountFields");
const roleStep = document.getElementById("roleStep");

const continueButton = document.getElementById("continueButton");
const backButton = document.getElementById("backButton");
const authMessage = document.getElementById("authMessage");

let currentMode = "register";
let pendingAccount = null;

/* خواندن کاربران */

function getUsers() {
    try {
        const users = JSON.parse(
            localStorage.getItem(USERS_KEY) || "[]"
        );

        return Array.isArray(users) ? users : [];
    } catch (error) {
        return [];
    }
}

/* ذخیره کاربران */

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/* هش کردن رمز برای پیش‌نمایش */

async function hashPassword(password) {
    if (!window.crypto?.subtle) {
        throw new Error("برای اجرای این بخش از Live Server استفاده کن.");
    }

    const data = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

/* پیام */

function showMessage(message, type = "error") {
    authMessage.textContent = message;
    authMessage.className =
        "auth-message " + (type === "success" ? "success" : "");
}

function clearMessage() {
    authMessage.textContent = "";
    authMessage.className = "auth-message";
}

/* اعتبارسنجی */

function validateAccountInfo() {
    const name = fullNameInput.value.trim();
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;

    if (currentMode === "register" && name.length < 3) {
        showMessage("لطفاً نام و نام خانوادگی خود را وارد کن.");
        fullNameInput.focus();
        return false;
    }

    if (!/^09\d{9}$/.test(phone)) {
        showMessage("شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد.");
        phoneInput.focus();
        return false;
    }

    if (password.length < 6) {
        showMessage("رمز عبور باید حداقل ۶ کاراکتر داشته باشد.");
        passwordInput.focus();
        return false;
    }

    return true;
}

/* تغییر حالت ثبت‌نام و ورود */

function setMode(mode) {
    currentMode = mode;
    pendingAccount = null;

    authForm.reset();

    accountFields.hidden = false;
    roleStep.hidden = true;

    clearMessage();

    const isRegister = mode === "register";

    registerTab.classList.toggle("active", isRegister);
    loginTab.classList.toggle("active", !isRegister);

    nameGroup.hidden = !isRegister;

    formTitle.textContent = isRegister
        ? "ساخت حساب کاربری"
        : "خوش آمدید";

    formSubtitle.textContent = isRegister
        ? "اطلاعات خود را وارد کنید تا به خانواده IRANNAI بپیوندید."
        : "برای ورود به حساب کاربری، اطلاعات خود را وارد کنید.";

    continueButton.innerHTML = isRegister
        ? 'ادامه ثبت‌نام <span>←</span>'
        : 'ورود به حساب <span>←</span>';

    passwordInput.autocomplete = isRegister
        ? "new-password"
        : "current-password";
}

/* نمایش مرحله انتخاب نقش */

async function continueRegistration() {
    if (!validateAccountInfo()) return;

    const phone = phoneInput.value.trim();
    const users = getUsers();

    const existingUser = users.find(user => user.phone === phone);

    if (existingUser) {
        showMessage("این شماره قبلاً ثبت‌نام کرده است. از بخش ورود استفاده کن.");
        return;
    }

    try {
        const passwordHash = await hashPassword(passwordInput.value);

        pendingAccount = {
            id: "user_" + Date.now(),
            name: fullNameInput.value.trim(),
            phone,
            passwordHash,
            role: null,
            createdAt: new Date().toISOString()
        };

        clearMessage();

        accountFields.hidden = true;
        roleStep.hidden = false;

        formTitle.textContent = "انتخاب نوع حساب";
        formSubtitle.textContent =
            "یک قدم تا شروع فعالیت در IRANNAI فاصله داری.";

    } catch (error) {
        showMessage(error.message || "خطا در آماده‌سازی ثبت‌نام.");
    }
}

/* تکمیل ثبت‌نام و انتخاب نقش */

async function selectRole(role) {
    if (!pendingAccount) {
        showMessage("اطلاعات ثبت‌نام پیدا نشد. دوباره تلاش کن.");
        setMode("register");
        return;
    }

    if (!["employer", "freelancer"].includes(role)) {
        showMessage("نوع حساب معتبر نیست.");
        return;
    }

    const users = getUsers();

    const duplicate = users.some(
        user => user.phone === pendingAccount.phone
    );

    if (duplicate) {
        showMessage("این شماره قبلاً ثبت‌نام کرده است.");
        return;
    }

    pendingAccount.role = role;

    users.push(pendingAccount);
    saveUsers(users);

    localStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify({
            id: pendingAccount.id,
            name: pendingAccount.name,
            phone: pendingAccount.phone,
            role: pendingAccount.role
        })
    );

    showMessage("حساب نمایشی ساخته شد. در حال ورود...", "success");

    redirectByRole(role);
}

/* ورود کاربران */

async function login() {
    if (!validateAccountInfo()) return;

    const phone = phoneInput.value.trim();
    const password = passwordInput.value;

    const users = getUsers();

    const user = users.find(item => item.phone === phone);

    if (!user) {
        showMessage("حسابی با این شماره پیدا نشد. ابتدا ثبت‌نام کن.");
        return;
    }

    try {
        const passwordHash = await hashPassword(password);

        if (user.passwordHash !== passwordHash) {
            showMessage("رمز عبور اشتباه است.");
            return;
        }

        if (!["employer", "freelancer"].includes(user.role)) {
            showMessage("نوع حساب این کاربر مشخص نیست.");
            return;
        }

        localStorage.setItem(
            CURRENT_USER_KEY,
            JSON.stringify({
                id: user.id,
                name: user.name,
                phone: user.phone,
                role: user.role
            })
        );

        showMessage("ورود موفقیت‌آمیز بود. در حال انتقال...", "success");

        redirectByRole(user.role);

    } catch (error) {
        showMessage(error.message || "خطا در ورود به حساب.");
    }
}

/* هدایت بر اساس نقش */

function redirectByRole(role) {
    const destination = role === "employer"
        ? "employer-dashboard.html"
        : "freelancer-dashboard.html";

    setTimeout(() => {
        window.location.href = destination;
    }, 700);
}

/* ارسال فرم */

authForm.addEventListener("submit", event => {
    event.preventDefault();

    if (currentMode === "register") {
        continueRegistration();
    } else {
        login();
    }
});

/* انتخاب نقش */

document.querySelectorAll(".role-card").forEach(button => {
    button.addEventListener("click", () => {
        selectRole(button.dataset.role);
    });
});

/* دکمه بازگشت */

backButton.addEventListener("click", () => {
    accountFields.hidden = false;
    roleStep.hidden = true;

    formTitle.textContent = "ساخت حساب کاربری";
    formSubtitle.textContent =
        "اطلاعات خود را وارد کنید تا به خانواده IRANNAI بپیوندید.";

    clearMessage();
});

/* تب‌ها */

registerTab.addEventListener("click", () => {
    setMode("register");
});

loginTab.addEventListener("click", () => {
    setMode("login");
});

/* شروع */

const urlParams = new URLSearchParams(window.location.search);
const requestedMode = urlParams.get("mode");

if (requestedMode === "login") {
    setMode("login");
} else {
    setMode("register");
}