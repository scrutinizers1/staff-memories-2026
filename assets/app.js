(() => {
  "use strict";

  const buttons = [...document.querySelectorAll(".photo-button")];
  const photos = buttons.map((button) => {
    const img = button.querySelector("img");
    return {
      full: button.dataset.full,
      original: button.dataset.original,
      alt: img ? img.alt : "",
      number: button.querySelector(".photo-number")?.textContent.trim() || "",
    };
  });

  const dialog = document.getElementById("lightbox");
  const image = document.getElementById("lightboxImage");
  const caption = document.getElementById("lightboxCaption");
  const original = document.getElementById("lightboxOriginal");
  const counter = document.getElementById("lightboxCounter");
  const closeButton = document.getElementById("lightboxClose");
  const prevButton = document.getElementById("lightboxPrev");
  const nextButton = document.getElementById("lightboxNext");
  const toast = document.getElementById("toast");

  let current = 0;
  let toastTimer = 0;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  function render(index) {
    if (!photos.length) return;
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    image.src = photo.full;
    image.alt = photo.alt;
    caption.textContent = `Memory ${String(current + 1).padStart(2, "0")}`;
    original.href = photo.original;
    const filename = photo.original.split("/").pop();
    original.setAttribute("download", filename);
    counter.textContent = `${current + 1} / ${photos.length}`;
    dialog.dataset.index = String(current);
  }

  function open(index) {
    render(index);
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    document.body.classList.add("lightbox-open");
    closeButton.focus();
  }

  function close() {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    document.body.classList.remove("lightbox-open");
  }

  function step(direction) {
    render(current + direction);
  }

  buttons.forEach((button, index) => {
    button.addEventListener("click", () => open(index));
  });

  closeButton.addEventListener("click", close);
  prevButton.addEventListener("click", () => step(-1));
  nextButton.addEventListener("click", () => step(1));

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });

  dialog.addEventListener("close", () => {
    document.body.classList.remove("lightbox-open");
  });

  document.addEventListener("keydown", (event) => {
    if (!dialog.open) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  });

  // Basic swipe support on the photo itself.
  let touchStartX = null;
  image.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });
  image.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(delta) > 45) step(delta > 0 ? -1 : 1);
  }, { passive: true });

  async function copyLink() {
    const url = window.location.href.split("#")[0];
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied");
    } catch {
      const helper = document.createElement("textarea");
      helper.value = url;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      try {
        document.execCommand("copy");
        showToast("Link copied");
      } catch {
        showToast(url);
      }
      helper.remove();
    }
  }

  async function share() {
    const url = window.location.href.split("#")[0];
    const data = {
      title: "Staff Recognition Memories 2026",
      text: "A little gallery of moments worth keeping.",
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch (error) {
        if (error && error.name !== "AbortError") copyLink();
      }
    } else {
      copyLink();
    }
  }

  document.getElementById("shareTop")?.addEventListener("click", share);
  document.getElementById("shareBottom")?.addEventListener("click", share);
})();
