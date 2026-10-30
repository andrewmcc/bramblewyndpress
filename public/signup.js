document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

const SUCCESS = "Thank you, you're on the list. We'll be in touch when our first books are ready.";
const FAILURE = "Something went wrong. Please try again in a moment.";

if (new URLSearchParams(location.search).get("signup") === "error") {
  document.querySelectorAll("[data-signup] .status").forEach((el) => {
    el.textContent = FAILURE;
    el.classList.add("error");
  });
}

document.querySelectorAll("[data-signup]").forEach((form) => {
  const status = form.querySelector(".status");
  const button = form.querySelector("button");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    status.classList.remove("error");
    button.disabled = true;

    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          email: form.elements.email.value,
          company: form.elements.company.value,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || FAILURE);
      form.classList.add("done");
      status.textContent = SUCCESS;
    } catch (err) {
      status.textContent = err.message || FAILURE;
      status.classList.add("error");
    } finally {
      button.disabled = false;
    }
  });
});
