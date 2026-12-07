(function () {
  function currentHeader() {
    return document.querySelector(".site-header");
  }

  function setMenu(open) {
    var header = currentHeader();
    if (!header) return;
    var toggle = header.querySelector(".nav-toggle");
    header.classList.toggle("is-open", open);
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    var label = toggle.querySelector(".sr-only");
    if (label) label.textContent = open ? "Close menu" : "Open menu";
  }

  document.addEventListener("click", function (event) {
    var header = currentHeader();
    if (!header) return;
    var toggle = event.target.closest && event.target.closest(".nav-toggle");
    if (toggle && header.contains(toggle)) {
      setMenu(!header.classList.contains("is-open"));
      return;
    }
    if (header.classList.contains("is-open") && event.target.closest && event.target.closest("#site-nav a")) {
      setMenu(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (viewer.open) viewer.close();
      setMenu(false);
    }
    if ((event.key === "Enter" || event.key === " ") && event.target.closest && event.target.closest("main img")) {
      event.preventDefault();
      openViewer(event.target.closest("main img"));
    }
  });

  var params = new URLSearchParams(window.location.search);
  var interest = params.get("interest");

  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || form.id !== "consult-form") return;
    event.preventDefault();

    if (form.elements.company_website && form.elements.company_website.value) {
      showSuccess(form);
      return;
    }

    var name = form.elements.name;
    var email = form.elements.email;
    var phone = form.elements.phone;
    var company = form.elements.company;
    var service = form.elements.interest;
    var message = form.elements.message;
    var valid = true;

    function fieldError(el, text) {
      var slot = document.getElementById(el.id + "-error");
      if (text) {
        el.setAttribute("aria-invalid", "true");
        if (slot) {
          slot.hidden = false;
          slot.textContent = text;
        }
      } else {
        el.removeAttribute("aria-invalid");
        if (slot) {
          slot.hidden = true;
          slot.textContent = "";
        }
      }
    }

    function requireText(el, label) {
      if (!el.value.trim()) {
        fieldError(el, "Enter your " + label + ".");
        valid = false;
      } else fieldError(el, "");
    }

    requireText(name, "name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      fieldError(email, "Enter a valid email address.");
      valid = false;
    } else fieldError(email, "");

    if (phone.value.replace(/\D/g, "").length < 8) {
      fieldError(phone, "Enter a phone number we can reach.");
      valid = false;
    } else fieldError(phone, "");

    if (!service.value) {
      fieldError(service, "Select a service.");
      valid = false;
    } else fieldError(service, "");

    requireText(message, "message");

    var summary = document.getElementById("form-error");
    if (!valid) {
      if (summary) {
        summary.hidden = false;
        summary.textContent = "Check the highlighted fields, then submit again.";
      }
      var firstInvalid = form.querySelector("[aria-invalid='true']");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (summary) summary.hidden = true;

    var lines = [
      "Name: " + name.value.trim(),
      "Company: " + (company.value.trim() || "—"),
      "Email: " + email.value.trim(),
      "Phone: " + phone.value.trim(),
      "Service: " + service.value,
      "",
      message.value.trim()
    ];
    var mail = document.createElement("a");
    mail.href = "mailto:k.arulthamizh@ka2global.com?subject=" +
      encodeURIComponent("Consultation enquiry — " + name.value.trim()) +
      "&body=" + encodeURIComponent(lines.join("\r\n"));
    document.body.appendChild(mail);
    mail.click();
    mail.remove();
    showSuccess(form);
  });

  function showSuccess(form) {
    form.hidden = true;
    var success = document.getElementById("form-success");
    if (success) {
      success.hidden = false;
      success.focus();
    }
  }

  function applyInterest() {
    if (!interest) return;
    var select = document.getElementById("interest");
    if (!select) return;
    Array.prototype.forEach.call(select.options, function (option) {
      if (option.value === interest) select.value = interest;
    });
  }

  applyInterest();

  var viewer = document.createElement("dialog");
  viewer.className = "viewer";
  viewer.innerHTML = '<figure><button type="button" class="viewer-close">Close</button><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(viewer);
  var viewerImg = viewer.querySelector("img");
  var viewerCap = viewer.querySelector("figcaption");

  function captionFor(img) {
    var figure = img.closest("figure");
    if (figure) {
      var cap = figure.querySelector("figcaption");
      if (cap && cap.textContent.trim()) return cap.textContent.trim();
    }
    var card = img.closest("article, a, li");
    if (card) {
      var heading = card.querySelector("h2, h3");
      var copy = card.querySelector("p");
      var label = card.querySelector("span");
      if (heading && copy && !copy.classList.contains("lede")) {
        return heading.textContent.trim() + ". " + copy.textContent.trim();
      }
      if (heading) return heading.textContent.trim();
      if (label) return label.textContent.trim();
    }
    return img.alt || "";
  }

  function openViewer(img) {
    if (!img || img.closest(".viewer")) return;
    viewerImg.src = img.currentSrc || img.src;
    viewerImg.alt = img.alt || "";
    viewerCap.textContent = captionFor(img);
    if (!viewer.open) viewer.showModal();
  }

  Array.prototype.forEach.call(document.querySelectorAll("main img"), function (img) {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", img.alt ? "View larger: " + img.alt : "View larger");
  });

  document.addEventListener("click", function (event) {
    var img = event.target.closest && event.target.closest("main img");
    if (!img || img.closest(".viewer")) return;
    event.preventDefault();
    event.stopPropagation();
    openViewer(img);
  }, true);

  viewer.addEventListener("click", function (event) {
    if (event.target === viewer || (event.target.closest && event.target.closest(".viewer-close"))) viewer.close();
  });
})();
