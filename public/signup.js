document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

const SUCCESS = "Thank you. You're on the list, and you'll be first to see what we're publishing.";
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

// Fade sections in as they scroll into view.
const revealables = document.querySelectorAll("[data-reveal], .shelf");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );
  revealables.forEach((el) => io.observe(el));
} else {
  revealables.forEach((el) => el.classList.add("in"));
}
