const body = document.body;
const intro = document.querySelector(".intro");
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const typingTarget = document.querySelector(".typing");

if (intro) {
  body.classList.add("intro-active");

  window.addEventListener("load", () => {
    window.setTimeout(() => {
      intro.classList.add("is-finished");
      body.classList.remove("intro-active");
    }, 1650);
  });
}

window.addEventListener("scroll", () => {
  header?.classList.toggle("scrolled", window.scrollY > 30);
}, { passive: true });

menuButton?.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!open));
  nav?.classList.toggle("is-open", !open);
  body.style.overflow = open ? "" : "hidden";
});

nav?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    menuButton?.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    body.style.overflow = "";
  });
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px" });

document.querySelectorAll(".reveal").forEach(element => observer.observe(element));

if (typingTarget) {
  const text = typingTarget.dataset.text || "";
  let index = 0;
  const type = () => {
    if (index < text.length) {
      typingTarget.textContent += text.charAt(index++);
      window.setTimeout(type, 42 + Math.random() * 35);
    }
  };
  window.setTimeout(type, 1800);
}

document.querySelectorAll(".copy-button").forEach(button => {
  button.addEventListener("click", async () => {
    const command = button.dataset.copy || "";
    try {
      await navigator.clipboard.writeText(command);
      button.textContent = "Copiado ✓";
      window.setTimeout(() => button.textContent = "Copiar", 1800);
    } catch {
      button.textContent = "Selecione";
    }
  });
});

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const orbit = document.querySelector(".hero-orbit");
window.addEventListener("pointermove", event => {
  if (!orbit || window.innerWidth < 760) return;
  const x = (event.clientX / window.innerWidth - .5) * 18;
  const y = (event.clientY / window.innerHeight - .5) * 18;
  orbit.style.translate = `${x}px ${y}px`;
}, { passive: true });
