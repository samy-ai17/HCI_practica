document.addEventListener("DOMContentLoaded", () => {
  const announcer = document.getElementById("live-announcer");

  function announce(message) {
    if (!announcer) return;
    announcer.textContent = "";
    requestAnimationFrame(() => {
      announcer.textContent = message;
    });
  }

  // =========================================================
  // COMÚN: Menú móvil accesible y desplegables "¿Por qué...?" / "¿Qué significa...?"
  // =========================================================
  const navToggle = document.querySelector(".nav-toggle");
  const mainNav = document.getElementById("main-nav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      mainNav.classList.toggle("is-open", !expanded);
    });
  }

  const whyButtons = document.querySelectorAll(".btn-toggle-why");

  whyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const panelId = btn.getAttribute("aria-controls");
      const panel = document.getElementById(panelId);
      if (!panel) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      panel.hidden = isExpanded;
    });
  });

  // =========================================================
  // SEGMENTO 1 (index.html): Estudiante egresado
  // =========================================================
  const interestCheckboxes = Array.from(
    document.querySelectorAll('input[name="interes"]')
  );
  const suggestionCards = Array.from(
    document.querySelectorAll(".suggestion-card[data-category]")
  );
  const emptyFilterMsg = document.getElementById("empty-filter-msg");

  if (interestCheckboxes.length > 0 && suggestionCards.length > 0) {
    function filterByInterests() {
      const activeInterests = interestCheckboxes
        .filter((cb) => cb.checked)
        .map((cb) => cb.value);

      let visibleCount = 0;

      suggestionCards.forEach((card) => {
        const cat = card.dataset.category;
        const shouldShow = activeInterests.includes(cat);
        card.hidden = !shouldShow;
        if (shouldShow) visibleCount++;
      });

      if (emptyFilterMsg) {
        emptyFilterMsg.hidden = visibleCount > 0;
      }
    }

    interestCheckboxes.forEach((cb) => {
      cb.addEventListener("change", filterByInterests);
    });

    const savedCounter = document.getElementById("saved-counter");
    const undoBanner = document.getElementById("undo-banner");
    const undoText = document.getElementById("undo-text");
    const btnUndoGlobal = document.getElementById("btn-undo-global");

    const cardState = new Map();
    let lastAction = null;

    function updateSavedCount() {
      let totalSaved = 0;
      cardState.forEach((status) => {
        if (status === "added") totalSaved++;
      });
      if (savedCounter) {
        savedCounter.textContent = String(totalSaved);
      }
    }

    function applyCardVisualState(cardId, state) {
      const card = document.querySelector(`.suggestion-card[data-id="${cardId}"]`);
      if (!card) return;

      const btnAdd = card.querySelector(".btn-add");
      const btnDiscard = card.querySelector(".btn-discard");
      const btnUndo = card.querySelector(".btn-undo-card");

      card.classList.remove("is-added", "is-discarded");

      if (state === "added") {
        card.classList.add("is-added");
        btnAdd.textContent = "Agregada";
        btnAdd.disabled = true;
        btnDiscard.disabled = false;
        btnUndo.disabled = false;
      } else if (state === "discarded") {
        card.classList.add("is-discarded");
        btnAdd.textContent = "Agregar";
        btnAdd.disabled = true;
        btnDiscard.disabled = true;
        btnUndo.disabled = false;
      } else {
        btnAdd.textContent = "Agregar";
        btnAdd.disabled = false;
        btnDiscard.disabled = false;
        btnUndo.disabled = true;
      }

      cardState.set(cardId, state);
      updateSavedCount();
    }

    function undoCard(cardId) {
      applyCardVisualState(cardId, "neutral");
      if (undoBanner) undoBanner.hidden = true;
      announce("Acción deshecha. La tarjeta volvió a su estado inicial.");
    }

    suggestionCards.forEach((card) => {
      const cardId = card.dataset.id;
      const title = card.querySelector("h3")?.textContent || "Sugerencia";
      const btnAdd = card.querySelector(".btn-add");
      const btnDiscard = card.querySelector(".btn-discard");
      const btnUndo = card.querySelector(".btn-undo-card");

      cardState.set(cardId, "neutral");

      btnAdd.addEventListener("click", () => {
        applyCardVisualState(cardId, "added");
        lastAction = { cardId, title, type: "added" };
        if (undoBanner && undoText) {
          undoText.textContent = `Agregaste "${title}" a tu ruta.`;
          undoBanner.hidden = false;
        }
        announce(`Sugerencia agregada a Guardados: ${title}`);
      });

      btnDiscard.addEventListener("click", () => {
        applyCardVisualState(cardId, "discarded");
        lastAction = { cardId, title, type: "discarded" };
        if (undoBanner && undoText) {
          undoText.textContent = `Descartaste "${title}".`;
          undoBanner.hidden = false;
        }
        announce(`Sugerencia descartada: ${title}`);
      });

      btnUndo.addEventListener("click", () => {
        undoCard(cardId);
      });
    });

    if (btnUndoGlobal) {
      btnUndoGlobal.addEventListener("click", () => {
        if (lastAction && lastAction.cardId) {
          undoCard(lastAction.cardId);
          lastAction = null;
        }
      });
    }
  }

  const timers = document.querySelectorAll(".countdown-timer");
  if (timers.length > 0) {
    function updateCountdowns() {
      const now = new Date();
      timers.forEach((timerEl) => {
        const targetDate = new Date(timerEl.dataset.deadline);
        const diffMs = targetDate - now;

        if (Number.isNaN(targetDate.getTime()) || diffMs <= 0) {
          timerEl.textContent = "Plazo finalizado";
          return;
        }

        const totalMinutes = Math.floor(diffMs / 60000);
        const days = Math.floor(totalMinutes / (60 * 24));
        const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
        const minutes = totalMinutes % 60;

        timerEl.textContent = `${days}d ${hours}h ${minutes}m`;
      });
    }

    updateCountdowns();
    setInterval(updateCountdowns, 30000);
  }

  const remindButtons = document.querySelectorAll(".btn-remind");
  remindButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const isPressed = btn.getAttribute("aria-pressed") === "true";
      const nextState = !isPressed;
      btn.setAttribute("aria-pressed", String(nextState));
      btn.textContent = nextState ? "Recordatorio activado" : "Recordarme";

      const cardTitle =
        btn.closest(".deadline-card")?.querySelector("h3")?.textContent || "evento";
      announce(
        nextState
          ? `Recordatorio activado para ${cardTitle}`
          : `Recordatorio desactivado para ${cardTitle}`
      );
    });
  });

  const actionForm = document.getElementById("graduate-action-form");
  const submitBtn = document.getElementById("btn-submit-form");
  const statusBox = document.getElementById("form-status-box");
  let formSubmitted = false;

  if (actionForm && submitBtn && statusBox) {
    actionForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (formSubmitted) return;

      if (!actionForm.checkValidity()) {
        actionForm.reportValidity();
        return;
      }

      formSubmitted = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "Recibida";

      const fields = actionForm.querySelectorAll("input, select, textarea");
      fields.forEach((field) => {
        field.disabled = true;
      });

      statusBox.hidden = false;
      announce("Solicitud recibida. Los reenvíos han sido bloqueados.");
    });
  }

  // =========================================================
  // SEGMENTO 2 (profesionales.html): Profesionales con experiencia
  // =========================================================
  const skillsContainer = document.getElementById("skills-checkbox-group");
  const addSkillForm = document.getElementById("add-skill-form");
  const newSkillInput = document.getElementById("new-skill-input");
  const sectorCards = Array.from(document.querySelectorAll(".sector-card"));
  const offerRows = Array.from(document.querySelectorAll(".offer-row"));
  const filterModalidad = document.getElementById("filter-modalidad");
  const filterSueldo = document.getElementById("filter-sueldo");
  const tableCountStatus = document.getElementById("table-count-status");

  const reqChecklist = document.getElementById("requirements-checklist");
  const reqSummary = document.getElementById("requirements-summary");
  const selectedOfferName = document.getElementById("selected-offer-name");
  const missingReqAlert = document.getElementById("missing-req-alert");
  const missingReqText = document.getElementById("missing-req-text");
  const btnApplyOffer = document.getElementById("btn-apply-offer");
  const btnApplyAnyway = document.getElementById("btn-apply-anyway");
  const applyConfirmation = document.getElementById("apply-confirmation");

  if (skillsContainer && sectorCards.length > 0) {
    function getActiveSkillSlugs() {
      return Array.from(
        skillsContainer.querySelectorAll('input[type="checkbox"]:checked')
      ).map((cb) => cb.value);
    }

    function recalculateSectorAffinities() {
      const activeSkills = getActiveSkillSlugs();

      sectorCards.forEach((card) => {
        const requiredSkills = (card.dataset.skills || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        const matchedCount = requiredSkills.filter((skill) =>
          activeSkills.includes(skill)
        ).length;

        const percent =
          requiredSkills.length > 0
            ? Math.round((matchedCount / requiredSkills.length) * 100)
            : 0;

        const percentEl = card.querySelector(".sector-percent");
        const progressEl = card.querySelector(".sector-progress");

        if (percentEl) percentEl.textContent = `${percent}%`;
        if (progressEl) {
          progressEl.value = percent;
          progressEl.textContent = `${percent}%`;
        }
      });
    }

    let currentMissingCount = 0;

    function updateSelectedOfferRequirements() {
      if (!reqChecklist || !reqSummary) return;

      const selectedRadio = document.querySelector(
        'input[name="selected_offer"]:checked'
      );
      const selectedRow = selectedRadio
        ? selectedRadio.closest(".offer-row")
        : offerRows[0];

      if (!selectedRow) return;

      offerRows.forEach((row) => {
        row.classList.toggle("is-selected", row === selectedRow);
      });

      const offerTitle = selectedRow.dataset.offerTitle || "";
      if (selectedOfferName) {
        selectedOfferName.textContent = offerTitle;
      }

      const reqSlugs = (selectedRow.dataset.reqSkills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const reqLabels = (selectedRow.dataset.reqLabels || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const activeSkills = getActiveSkillSlugs();
      let metCount = 0;

      reqChecklist.innerHTML = "";

      reqSlugs.forEach((slug, index) => {
        const label = reqLabels[index] || slug;
        const isMet = activeSkills.includes(slug);
        if (isMet) metCount++;

        const li = document.createElement("li");
        li.className = "req-item";

        const textSpan = document.createElement("span");
        textSpan.textContent = label;

        const statusSpan = document.createElement("span");
        statusSpan.className = `req-status ${isMet ? "is-met" : "is-missing"}`;
        statusSpan.textContent = isMet ? "Cumples" : "No cumples";

        li.appendChild(textSpan);
        li.appendChild(statusSpan);
        reqChecklist.appendChild(li);
      });

      currentMissingCount = reqSlugs.length - metCount;
      reqSummary.textContent = `Cumples ${metCount} de ${reqSlugs.length} requisitos`;

      if (missingReqAlert) {
        missingReqAlert.hidden = true;
      }
      if (applyConfirmation) {
        applyConfirmation.hidden = true;
      }
    }

    function refreshAllProfessionalViews() {
      recalculateSectorAffinities();
      updateSelectedOfferRequirements();
    }

    skillsContainer.addEventListener("change", (event) => {
      if (event.target.matches('input[type="checkbox"]')) {
        refreshAllProfessionalViews();
      }
    });

    if (addSkillForm && newSkillInput) {
      addSkillForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const rawLabel = newSkillInput.value.trim();
        if (!rawLabel) return;

        const slug = rawLabel
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-");

        const existing = skillsContainer.querySelector(`input[value="${slug}"]`);
        if (existing) {
          existing.checked = true;
          newSkillInput.value = "";
          refreshAllProfessionalViews();
          return;
        }

        const id = `skill-${slug}-${Date.now()}`;
        const labelEl = document.createElement("label");
        labelEl.className = "checkbox-item";
        labelEl.htmlFor = id;

        const inputEl = document.createElement("input");
        inputEl.type = "checkbox";
        inputEl.id = id;
        inputEl.name = "skill";
        inputEl.value = slug;
        inputEl.checked = true;

        const spanEl = document.createElement("span");
        spanEl.textContent = rawLabel;

        labelEl.appendChild(inputEl);
        labelEl.appendChild(spanEl);
        skillsContainer.appendChild(labelEl);

        newSkillInput.value = "";
        refreshAllProfessionalViews();
        announce(`Habilidad añadida y marcada: ${rawLabel}`);
      });
    }

    function filterOffersTable() {
      const modValue = filterModalidad ? filterModalidad.value : "todas";
      const minSalary = filterSueldo ? Number(filterSueldo.value) || 0 : 0;

      let visibleOffers = 0;

      offerRows.forEach((row) => {
        const rowMod = row.dataset.modalidad || "";
        const rowSalary = Number(row.dataset.salary) || 0;

        const matchesMod = modValue === "todas" || rowMod === modValue;
        const matchesSalary = rowSalary >= minSalary;
        const visible = matchesMod && matchesSalary;

        row.hidden = !visible;
        if (visible) visibleOffers++;
      });

      if (tableCountStatus) {
        tableCountStatus.textContent =
          visibleOffers === 0
            ? "Ninguna oferta coincide con los filtros"
            : `Mostrando ${visibleOffers} ${visibleOffers === 1 ? "oferta" : "ofertas"}`;
      }
    }

    if (filterModalidad) {
      filterModalidad.addEventListener("change", filterOffersTable);
    }

    if (filterSueldo) {
      filterSueldo.addEventListener("input", filterOffersTable);
    }

    offerRows.forEach((row) => {
      row.addEventListener("click", (event) => {
        const radio = row.querySelector('input[type="radio"]');
        if (radio && event.target !== radio) {
          radio.checked = true;
        }
        updateSelectedOfferRequirements();
      });
    });

    function finalizeProfessionalApplication(forced) {
      if (!applyConfirmation || !missingReqAlert) return;
      const offerTitle = selectedOfferName ? selectedOfferName.textContent : "la vacante";

      missingReqAlert.hidden = true;
      applyConfirmation.hidden = false;
      applyConfirmation.innerHTML = forced
        ? `Postulación enviada <strong>de todos modos</strong> para: <strong>${offerTitle}</strong>.`
        : `Postulación enviada con éxito para: <strong>${offerTitle}</strong>.`;

      announce(`Postulación registrada para ${offerTitle}`);
    }

    if (btnApplyOffer) {
      btnApplyOffer.addEventListener("click", () => {
        if (currentMissingCount > 0) {
          if (missingReqAlert && missingReqText) {
            missingReqText.textContent =
              currentMissingCount === 1
                ? "Alerta: Te falta cumplir 1 requisito para esta oferta. ¿Deseas continuar de todos modos?"
                : `Alerta: Te faltan cumplir ${currentMissingCount} requisitos para esta oferta. ¿Deseas continuar de todos modos?`;
            missingReqAlert.hidden = false;
            if (applyConfirmation) applyConfirmation.hidden = true;
            announce(missingReqText.textContent);
          }
        } else {
          finalizeProfessionalApplication(false);
        }
      });
    }

    if (btnApplyAnyway) {
      btnApplyAnyway.addEventListener("click", () => {
        finalizeProfessionalApplication(true);
      });
    }

    refreshAllProfessionalViews();
  }

  // =========================================================
  // SEGMENTO 3 (accesible.html): Profesionales con dificultades visuales
  // =========================================================
  const btnFontDec = document.getElementById("btn-font-decrease");
  const btnFontInc = document.getElementById("btn-font-increase");
  const btnHighContrast = document.getElementById("btn-high-contrast");
  const btnReadAloud = document.getElementById("btn-read-aloud");
  const a11yFeedback = document.getElementById("a11y-feedback");

  if (btnFontDec && btnFontInc && btnHighContrast && btnReadAloud) {
    let fontPercent = 100;

    function updateFontScale(newPercent) {
      fontPercent = Math.min(140, Math.max(85, newPercent));
      document.documentElement.style.setProperty("--font-scale", `${fontPercent}%`);
      if (a11yFeedback) {
        a11yFeedback.textContent = `Tamaño de texto: ${fontPercent}%`;
      }
      announce(`Tamaño de letra ajustado a ${fontPercent} por ciento`);
    }

    btnFontDec.addEventListener("click", () => {
      updateFontScale(fontPercent - 10);
    });

    btnFontInc.addEventListener("click", () => {
      updateFontScale(fontPercent + 10);
    });

    btnHighContrast.addEventListener("click", () => {
      const isHighContrast = document.body.classList.toggle("high-contrast");
      btnHighContrast.setAttribute("aria-pressed", String(isHighContrast));
      btnHighContrast.textContent = isHighContrast
        ? "Alto contraste: Activado"
        : "Alto contraste";
      if (a11yFeedback) {
        a11yFeedback.textContent = isHighContrast
          ? "Modo alto contraste activado (fondo negro y texto amarillo y blanco)"
          : `Tamaño de texto: ${fontPercent}%`;
      }
      announce(
        isHighContrast
          ? "Modo alto contraste activado"
          : "Modo alto contraste desactivado"
      );
    });

    let isReading = false;
    let readTimer = null;

    function stopReadAloud(statusMessage) {
      isReading = false;
      clearTimeout(readTimer);
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      btnReadAloud.setAttribute("aria-pressed", "false");
      btnReadAloud.textContent = "Leer en voz alta";
      if (a11yFeedback && statusMessage) {
        a11yFeedback.textContent = statusMessage;
      }
    }

    btnReadAloud.addEventListener("click", () => {
      if (isReading) {
        stopReadAloud("Lectura en voz alta detenida.");
        announce("Lectura en voz alta detenida");
        return;
      }

      isReading = true;
      btnReadAloud.setAttribute("aria-pressed", "true");
      btnReadAloud.textContent = "Detener lectura";

      const jobTitle =
        document.getElementById("acc-job-title")?.textContent || "";
      const jobDesc =
        document.getElementById("acc-job-desc")?.textContent?.trim() || "";
      const message = `Vacante recomendada: ${jobTitle}. ${jobDesc} Estado de postulación: paso 2, Revisión.`;

      if (a11yFeedback) {
        a11yFeedback.textContent = `Leyendo en voz alta: ${jobTitle}`;
      }
      announce(message);

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = "es-ES";
        utterance.onend = () => stopReadAloud("Lectura en voz alta finalizada.");
        utterance.onerror = () => stopReadAloud("Lectura en voz alta finalizada.");
        window.speechSynthesis.speak(utterance);
      } else {
        readTimer = setTimeout(() => {
          stopReadAloud("Lectura en voz alta finalizada.");
        }, 7000);
      }
    });
  }

  // Dictado con voz simulado y búsqueda por texto
  const accSearchForm = document.getElementById("accessible-search-form");
  const accSearchInput = document.getElementById("acc-search-input");
  const btnVoiceDictate = document.getElementById("btn-voice-dictate");
  const voiceTranscriptBox = document.getElementById("voice-transcript-box");
  const voiceTranscriptText = document.getElementById("voice-transcript-text");
  const accSearchStatus = document.getElementById("acc-search-status");
  const accJobTitle = document.getElementById("acc-job-title");
  const accJobDesc = document.getElementById("acc-job-desc");

  if (btnVoiceDictate && accSearchInput && voiceTranscriptBox && voiceTranscriptText) {
    const sampleDictations = [
      "Auditoría de accesibilidad web remoto",
      "Soporte técnico con lector de pantalla",
      "Gestión documental digital accesible"
    ];
    let dictateIndex = 0;

    btnVoiceDictate.addEventListener("click", () => {
      const phrase = sampleDictations[dictateIndex % sampleDictations.length];
      dictateIndex++;

      accSearchInput.value = phrase;
      voiceTranscriptText.textContent = `Entendimos: "${phrase}". Puedes corregirlo.`;
      voiceTranscriptBox.hidden = false;
      accSearchInput.focus();
      announce(`Entendimos: ${phrase}. Puedes corregirlo en el cuadro de texto antes de buscar.`);
    });

    accSearchInput.addEventListener("input", () => {
      if (!voiceTranscriptBox.hidden) {
        const currentVal = accSearchInput.value.trim();
        voiceTranscriptText.textContent = `Entendimos: "${currentVal}". Puedes corregirlo.`;
      }
    });
  }

  if (accSearchForm && accSearchInput) {
    accSearchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = accSearchInput.value.trim();

      if (!query) {
        if (accSearchStatus) {
          accSearchStatus.textContent = "Escribe o dicta un término para buscar";
        }
        accSearchInput.focus();
        return;
      }

      if (accSearchStatus) {
        accSearchStatus.textContent = `Resultados filtrados para: "${query}"`;
      }
      if (accJobTitle && accJobDesc) {
        accJobTitle.textContent = `Especialista en ${query} (WCAG 2.2 AA)`;
        accJobDesc.textContent = `Puesto adaptado para "${query}" con compatibilidad total con lectores de pantalla, teclado y ajustes razonables garantizados.`;
      }
      announce(`Búsqueda completada para ${query}`);
    });
  }

  // Casilla de privacidad de datos
  const privacyCheck = document.getElementById("privacy-consent-check");
  const privacyLiveState = document.getElementById("privacy-live-state");

  if (privacyCheck && privacyLiveState) {
    privacyCheck.addEventListener("change", () => {
      const shared = privacyCheck.checked;
      privacyLiveState.textContent = shared
        ? "Estado actual: Preferencias compartidas únicamente con empresas verificadas."
        : "Estado actual: Preferencias ocultas; no se compartirán hasta que lo autorices.";
      announce(privacyLiveState.textContent);
    });
  }
});
