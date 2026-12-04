// Yhteydenottolomakkeen lähetys Web3Formsin kautta (viestit tulevat sähköpostiin).
// Avain on config.js:ssä (WEB3FORMS_CONFIG).
(function () {
  const form = document.getElementById("contact-form");
  const submitBtn = document.getElementById("contact-submit");
  const successBox = document.getElementById("contact-success");
  const errorBox = document.getElementById("contact-error");

  function showSuccess() {
    form.style.display = "none";
    successBox.style.display = "block";
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.style.display = "block";
    submitBtn.disabled = false;
    submitBtn.textContent = "Lähetä viesti";
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    errorBox.style.display = "none";
    submitBtn.disabled = true;
    submitBtn.textContent = "Lähetetään…";

    const formData = new FormData(form);

    // Roskapostiansa: jos piilotettu ruutu on rastitettu, lähettäjä on botti.
    // Näytetään kiitos, mutta mitään ei lähetetä.
    if (formData.get("botcheck")) {
      showSuccess();
      return;
    }

    const key = typeof WEB3FORMS_CONFIG !== "undefined" ? WEB3FORMS_CONFIG.accessKey : "";
    if (!key || key.startsWith("VAIHDA")) {
      showError("Lomake ei ole vielä käytössä. Yritä myöhemmin uudelleen.");
      return;
    }

    const data = {};
    formData.forEach((value, key) => {
      if (key !== "botcheck") data[key] = value;
    });

    const payload = {
      access_key: key,
      subject: `Kohoraa: ${data.aihe || "Yhteydenotto"}${data.ottelu ? " – " + data.ottelu : ""}`,
      from_name: "Kohoraa-sivusto",
      replyto: data.sahkoposti || "",
      ...data
    };

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.success) {
        throw new Error(result.message || `HTTP ${res.status}`);
      }
      showSuccess();
    } catch (err) {
      console.error(err);
      showError("Viestin lähetys epäonnistui. Yritä hetken kuluttua uudelleen.");
    }
  });
})();
