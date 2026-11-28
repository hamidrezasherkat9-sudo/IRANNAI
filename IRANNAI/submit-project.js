
const form = document.getElementById("projectForm");
const message = document.getElementById("formMessage");
const phoneInput = document.getElementById("phone");
const showPhone = document.getElementById("showPhone");

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const data = new FormData(form);
  const phone = String(data.get("phone") || "").trim();

  if (showPhone.checked && !phone) {
    message.textContent = "برای نمایش عمومی شماره، ابتدا شماره تماس را وارد کن.";
    phoneInput.focus();
    return;
  }

  const project = {
    id: Date.now(),
    title: String(data.get("title")).trim(),
    description: String(data.get("description")).trim(),
    category: data.get("category"),
    budget: Number(data.get("budget")),
    deadline: data.get("deadline"),
    city: String(data.get("city") || "").trim(),
    phone: phone,
    showPhone: showPhone.checked,
    createdAt: new Date().toISOString(),
    status: "پیش‌نویس نمایشی"
  };

  try {
    const savedProjects = JSON.parse(
      localStorage.getItem("irannai_projects") || "[]"
    );

    savedProjects.unshift(project);

    localStorage.setItem(
      "irannai_projects",
      JSON.stringify(savedProjects)
    );

    message.textContent = "پروژه با موفقیت در پیش‌نمایش ذخیره شد.";
    form.reset();
  } catch (error) {
    message.textContent = "ذخیره‌سازی انجام نشد. فضای ذخیره مرورگر را بررسی کن.";
  }
});
