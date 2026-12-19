import {
  ALL_FIELDS,
  COUNTRIES,
  HOURS_FIELDS,
  QUICK_COUNTRIES,
  STEPS,
  STORAGE_KEY
} from "./config.js";

import {
  checkHealth,
  predict
} from "./api.js";

import {
  createPayload,
  hasHoursConflict,
  parseValidationErrors,
  validateField,
  validateFields
} from "./validation.js";

import {
  $,
  $$,
  buildControls,
  clearFieldErrors,
  element,
  finishGauge,
  focusField,
  renderResult,
  renderReview,
  setApiStatus,
  setFieldError,
  setLoading,
  showFormMessage,
  showStep,
  syncSlider,
  toast
} from "./ui.js";

const form = $("#assessment-form");

const state = {
  step: 0,
  values: {},
  busy: false,
  editingReview: false,
  storageAvailable: true,
  healthRequest: 0
};

/* =========================================================
   Theme
   ========================================================= */

function updateThemeControls() {
  const dark = document.documentElement.dataset.theme === "dark";

  $("#theme-toggle").setAttribute("aria-pressed", String(dark));

  $("#theme-toggle").setAttribute(
    "aria-label",
    dark ? "Switch to light mode" : "Switch to dark mode"
  );

  $('meta[name="theme-color"]').content =
    dark ? "#111522" : "#f7f8fc";
}

function initializeTheme() {
  updateThemeControls();

  $("#theme-toggle").addEventListener("click", () => {
    const current = document.documentElement.dataset.theme;

    const next = current === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = next;

    try {
      localStorage.setItem("mhp-theme", next);
    } catch {
      // Theme switching still works when storage is blocked.
    }

    updateThemeControls();
  });

  const preference = matchMedia("(prefers-color-scheme: dark)");

  preference.addEventListener("change", event => {
    let saved = null;

    try {
      saved = localStorage.getItem("mhp-theme");
    } catch {}

    if (!["light", "dark"].includes(saved)) {
      document.documentElement.dataset.theme =
        event.matches ? "dark" : "light";

      updateThemeControls();
    }
  });
}

/* =========================================================
   Storage
   ========================================================= */

function storageUnavailable() {
  state.storageAvailable = false;
  $("#save-note").hidden = true;
}

function readProgress() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);

    if (!raw) return;

    const saved = JSON.parse(raw);

    if (!saved || typeof saved.values !== "object" || !saved.values) {
      return;
    }

    state.values = {};

    // Ignore unknown keys or unexpected stored objects.
    for (const key of ALL_FIELDS) {
      const value = saved.values[key];

      if (typeof value === "string" || typeof value === "number") {
        state.values[key] = String(value);
      }
    }

    state.step =
      Number.isInteger(saved.step) &&
      saved.step >= 0 &&
      saved.step < STEPS.length
        ? saved.step
        : 0;

    // Never restore directly into review with incomplete earlier answers.
    for (let step = 0; step < state.step; step++) {
      const errors = validateFields(STEPS[step].fields, state.values);

      if (Object.keys(errors).length) {
        state.step = step;
        break;
      }
    }

  } catch {
    storageUnavailable();
  }
}

function saveProgress() {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        step: state.step,
        values: state.values
      })
    );
  } catch {
    storageUnavailable();
  }
}

function clearProgress() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    storageUnavailable();
  }
}

function restoreInputs() {
  for (const key of ALL_FIELDS) {
    const controls = $$(`[name="${key}"]`);

    for (const input of controls) {
      const value = state.values[key] ?? "";

      if (input.type === "radio") {
        input.checked = input.value === value;
      } else {
        input.value = value;
      }
    }

    if (HOURS_FIELDS.includes(key)) {
      syncSlider(key, state.values[key] ?? "");
    }
  }
}

/* =========================================================
   API health
   ========================================================= */

async function refreshHealth() {
  const token = ++state.healthRequest;

  setApiStatus("checking");
  $("#retry-api").disabled = true;

  try {
    await checkHealth();

    if (token === state.healthRequest) {
      setApiStatus("online");
    }
  } catch {
    if (token === state.healthRequest) {
      setApiStatus("offline");
    }
  } finally {
    $("#retry-api").disabled = false;
  }
}

function markApi(stateName) {
  state.healthRequest++;
  setApiStatus(stateName);
}

/* =========================================================
   Searchable, accessible country combobox
   ========================================================= */

function initializeCountries() {
  const input = $("#country");
  const list = $("#country-options");
  const toggle = $("#country-toggle");

  let visible = [];
  let active = -1;

  const aliases = {
    USA: "united states united states of america america us usa",
    UK: "united kingdom great britain england uk",
    Turkey: "türkiye turkey"
  };

  function close() {
    list.hidden = true;
    active = -1;

    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function open(filter = "") {
    list.replaceChildren();
    list.hidden = false;
    active = -1;

    input.setAttribute("aria-expanded", "true");
    input.removeAttribute("aria-activedescendant");

    const query = filter.trim().toLocaleLowerCase();

    visible = COUNTRIES.filter(country => {
      const searchable =
        `${country} ${aliases[country] || ""}`.toLocaleLowerCase();

      return searchable.includes(query);
    });

    if (!query) {
      const heading = element("div", "country-heading", "Quick picks");
      heading.setAttribute("role", "presentation");

      list.append(heading);
    }

    visible.forEach((country, index) => {
      if (!query && index === QUICK_COUNTRIES.length) {
        const heading = element(
          "div",
          "country-heading",
          "All countries"
        );

        heading.setAttribute("role", "presentation");
        list.append(heading);
      }

      const option = element("div", "", country);

      option.id = `country-option-${index}`;
      option.dataset.countryIndex = String(index);

      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");

      list.append(option);
    });

    if (!visible.length) {
      const notice = element(
        "div",
        "country-heading",
        "No matches. You may enter your country directly."
      );

      notice.setAttribute("role", "presentation");
      list.append(notice);
    }
  }

  function highlight(index) {
    if (!visible.length) return;

    active = Math.max(0, Math.min(visible.length - 1, index));

    for (const option of list.querySelectorAll("[role='option']")) {
      option.setAttribute(
        "aria-selected",
        String(Number(option.dataset.countryIndex) === active)
      );
    }

    const option = $(`#country-option-${active}`);

    if (option) {
      input.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    }
  }

  function choose(index) {
    if (!visible[index]) return;

    input.value = visible[index];

    updateValue("country", input.value);
    setFieldError("country");

    input.focus({ preventScroll: true });
    close();
  }

  input.addEventListener("focus", () => open());

  input.addEventListener("input", () => {
    open(input.value);
  });

  input.addEventListener("keydown", event => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();

        if (list.hidden) open(input.value);
        highlight(active + 1);
        break;

      case "ArrowUp":
        event.preventDefault();

        if (list.hidden) open(input.value);
        highlight(active < 0 ? visible.length - 1 : active - 1);
        break;

      case "Enter":
        if (!list.hidden && active >= 0) {
          event.preventDefault();
          choose(active);
        } else if (!list.hidden) {
          close();
        }
        break;

      case "Escape":
        if (!list.hidden) {
          event.preventDefault();
          close();
        }
        break;

      case "Tab":
        close();
        break;
    }
  });

  list.addEventListener("pointerdown", event => {
    const option = event.target.closest("[data-country-index]");

    if (!option) return;

    event.preventDefault();
    choose(Number(option.dataset.countryIndex));
  });

  toggle.addEventListener("pointerdown", event => {
    event.preventDefault();
  });

  toggle.addEventListener("click", () => {
    if (list.hidden) {
      input.focus();
      open();
    } else {
      close();
    }
  });

  input.addEventListener("blur", () => {
    // Match known countries case-insensitively without rejecting free text.
    const normalized = input.value.trim();

    const known = COUNTRIES.find(
      country => country.toLowerCase() === normalized.toLowerCase()
    );

    input.value = known || normalized;

    updateValue("country", input.value);
    close();
  });
}

/* =========================================================
   Form state and validation
   ========================================================= */

function updateWarning() {
  $("#hours-warning").hidden = !hasHoursConflict(state.values);
}

function updateValue(key, value) {
  if (!ALL_FIELDS.includes(key)) return;

  state.values[key] = value;

  if (HOURS_FIELDS.includes(key)) {
    syncSlider(key, value);
    updateWarning();
  }

  const field = $(`[data-field="${key}"]`);

  if (field?.classList.contains("invalid")) {
    setFieldError(key, validateField(key, value));
  }

  showFormMessage();
  saveProgress();
}

function navigateTo(step, focus = true) {
  if (state.busy) return;

  state.step = step;

  showFormMessage();

  if (step === 3) {
    renderReview(state.values, hasHoursConflict(state.values));
  }

  updateWarning();
  showStep(step, focus);

  if (state.editingReview && step < 3) {
    $("#next-label").textContent = "Save changes";
  }

  saveProgress();
}

function displayErrors(errors, message = "") {
  const keys = Object.keys(errors);

  if (!keys.length) {
    showFormMessage(message || "Please check your answers.");
    return;
  }

  const first = ALL_FIELDS.find(key => keys.includes(key));

  const step = STEPS.findIndex(item => item.fields.includes(first));

  if (step >= 0 && step !== state.step) {
    state.editingReview = true;
    navigateTo(step);
  }

  for (const [key, error] of Object.entries(errors)) {
    setFieldError(key, error);
  }

  showFormMessage(
    message ||
    `Please correct ${keys.length} ${keys.length === 1 ? "answer" : "answers"} before continuing.`
  );

  focusField(first);
}

function initializeFormEvents() {
  form.addEventListener("input", event => {
    const input = event.target;

    if (state.busy || !(input instanceof HTMLInputElement)) {
      return;
    }

    if (input.type === "range") {
      const key = input.dataset.range;
      const number = $(`#${key}`);

      number.value = input.value;
      updateValue(key, input.value);
      return;
    }

    if (input.name) {
      updateValue(input.name, input.value);
    }
  });

  form.addEventListener("focusout", event => {
    const input = event.target;

    if (!(input instanceof HTMLInputElement)) return;
    if (!input.name || input.type === "radio") return;

    const key = input.name;

    setFieldError(key, validateField(key, input.value));
  });

  form.addEventListener("click", event => {
    const deltaButton = event.target.closest("[data-delta]");

    if (deltaButton) {
      const input = $("#daily_unlocks");

      const previous = Number(input.value || 0);
      const delta = Number(deltaButton.dataset.delta);

      const value = Math.max(
        0,
        Math.min(Number.MAX_SAFE_INTEGER, Math.trunc(previous) + delta)
      );

      input.value = String(value);

      updateValue("daily_unlocks", input.value);
      return;
    }

    const edit = event.target.closest("[data-edit]");

    if (edit && !state.busy) {
      state.editingReview = true;
      navigateTo(Number(edit.dataset.edit));
    }
  });

  $("#back").addEventListener("click", () => {
    if (state.busy) return;

    state.editingReview = false;
    navigateTo(Math.max(0, state.step - 1));
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (state.busy) return;

    showFormMessage();

    if (state.step < 3) {
      const fields = STEPS[state.step].fields;

      for (const key of fields) {
        setFieldError(key);
      }

      const errors = validateFields(fields, state.values);

      if (Object.keys(errors).length) {
        displayErrors(errors);
        return;
      }

      if (state.editingReview) {
        state.editingReview = false;
        navigateTo(3);
      } else {
        navigateTo(state.step + 1);
      }

      return;
    }

    await submitPrediction();
  });
}

/* =========================================================
   Prediction request
   ========================================================= */

async function submitPrediction() {
  if (state.busy) return;

  const errors = validateFields(ALL_FIELDS, state.values);

  if (Object.keys(errors).length) {
    displayErrors(errors);
    return;
  }

  const payload = createPayload(state.values);

  state.busy = true;
  setLoading(true);

  let score;
  let failure;

  try {
    score = await predict(payload);
    markApi("online");
  } catch (error) {
    failure = error;
  } finally {
    state.busy = false;
    setLoading(false);
  }

  if (failure) {
    if (failure.status === 422) {
      markApi("online");

      displayErrors(
        parseValidationErrors(failure.detail),
        failure.message
      );

    } else {
      if (failure.kind === "network") {
        markApi("offline");
      } else if (failure.status) {
        markApi("online");
      }

      showFormMessage(failure.message);
      $("#next-label").textContent = "Try again";
    }

    toast(failure.message, "error");
    return;
  }

  clearProgress();
  renderResult(score, payload);

  toast("Your well-being snapshot is ready.");
}

/* =========================================================
   Result actions
   ========================================================= */

function initializeResultActions() {
  $("#restart").addEventListener("click", () => {
    finishGauge();

    state.step = 0;
    state.values = {};
    state.busy = false;
    state.editingReview = false;

    clearProgress();
    clearFieldErrors();
    showFormMessage();

    form.reset();

    $("#results").hidden = true;
    $("#wizard").hidden = false;
    $("#hero").hidden = false;

    $("#review").replaceChildren();
    $("#country-options").hidden = true;
    $("#country").setAttribute("aria-expanded", "false");

    restoreInputs();
    updateWarning();
    showStep(0);

    // showStep deliberately does not write to storage.
    clearProgress();

    toast("Assessment reset. You can start fresh.");
  });

  $("#edit-answers").addEventListener("click", () => {
    finishGauge();

    $("#results").hidden = true;
    $("#wizard").hidden = false;
    $("#hero").hidden = false;

    state.editingReview = false;

    restoreInputs();
    navigateTo(3);
  });

  $("#download").addEventListener("click", () => {
    finishGauge();
    window.print();
  });

  window.addEventListener("beforeprint", finishGauge);
}

/* =========================================================
   Application initialization
   ========================================================= */

function initialize() {
  buildControls();
  initializeTheme();
  initializeCountries();
  initializeFormEvents();
  initializeResultActions();

  readProgress();
  restoreInputs();
  updateWarning();

  if (state.step === 3) {
    renderReview(state.values, hasHoursConflict(state.values));
  }

  showStep(state.step, false);

  $("#retry-api").addEventListener("click", refreshHealth);

  window.addEventListener("online", refreshHealth);

  window.addEventListener("offline", () => {
    markApi("offline");
  });

  $("#start-assessment").addEventListener("click", () => {
    $("#assessment-title").focus({ preventScroll: true });
  });

  refreshHealth();
}

initialize();