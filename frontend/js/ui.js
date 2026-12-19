import {
  CHART_FIELDS,
  FIELD_LABELS,
  HOURS_FIELDS,
  OPTIONS,
  PLATFORM_META,
  SCORE_CATEGORIES,
  STEPS,
  STRESS_COLORS
} from "./config.js";

export const $ = selector => document.querySelector(selector);
export const $$ = selector => [...document.querySelectorAll(selector)];

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * DOM factory. Text is assigned with textContent, never interpreted as HTML.
 */
export function element(tag, className = "", text = "") {
  const node = document.createElement(tag);

  if (className) node.className = className;
  if (text !== "") node.textContent = String(text);

  return node;
}

function academicIcon(value) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");

  const paths = {
    "High School": [
      "M3 21h18M5 21V9l7-6 7 6v12M9 21v-7h6v7",
      "M10 10h4"
    ],
    Undergraduate: [
      "M2 9l10-5 10 5-10 5L2 9Z",
      "M6 11v6c4 3 8 3 12 0v-6M22 9v7"
    ],
    Graduate: [
      "M4 5a3 3 0 0 1 3-3h13v17H7a3 3 0 1 0 0 6",
      "M4 5v16M9 7h7M9 11h5"
    ]
  };

  for (const d of paths[value] || []) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }

  return svg;
}

function buildChoiceGroup(container, name) {
  const target = $(container);

  for (const [index, value] of OPTIONS[name].entries()) {
    const label = element("label", "choice");
    const input = element("input");

    input.type = "radio";
    input.name = name;
    input.value = value;
    input.id = `${name}-${index}`;
    input.required = true;

    label.htmlFor = input.id;

    const face = element("span", "choice-face");

    if (name === "academic_level") {
      face.append(academicIcon(value));
    }

    if (name === "most_used_platform") {
      const meta = PLATFORM_META[value];

      const mark = element("span", "platform-mark", meta.mark);
      mark.setAttribute("aria-hidden", "true");

      mark.style.setProperty("--platform", meta.color);
      mark.style.setProperty("--platform-text", meta.text || "#fff");

      face.append(mark);
    }

    if (name === "stress_level") {
      const dot = element("span", "stress-dot");
      dot.style.setProperty("--stress", STRESS_COLORS[value]);
      dot.setAttribute("aria-hidden", "true");

      face.append(dot);
    }

    face.append(element("span", "", value));
    label.append(input, face);
    target.append(label);
  }
}

function buildSlider(key) {
  const field = element("div", "field slider-field");
  field.dataset.field = key;

  const heading = element("div", "slider-heading");

  const label = element("label", "", FIELD_LABELS[key]);
  label.htmlFor = key;

  const badge = element("output", "value-badge", "— h");
  badge.id = `${key}-badge`;
  badge.setAttribute("for", `${key} ${key}-range`);

  heading.append(label, badge);

  const controls = element("div", "slider-controls");
  const rangeGroup = element("div");

  const range = element("input");
  range.type = "range";
  range.id = `${key}-range`;
  range.min = "0";
  range.max = "23.99";
  range.step = "0.01";
  range.value = "0";
  range.dataset.range = key;

  range.setAttribute(
    "aria-label",
    `${FIELD_LABELS[key]} in hours`
  );

  const labels = element("div", "range-labels");
  labels.append(
    element("span", "", "0 h"),
    element("span", "", "< 24 h")
  );

  const number = element("input");

  number.type = "number";
  number.name = key;
  number.id = key;
  number.min = "0";
  number.step = "any";
  number.inputMode = "decimal";
  number.placeholder = "0";
  number.required = true;

  number.setAttribute(
    "aria-label",
    `${FIELD_LABELS[key]} — enter exact hours`
  );

  rangeGroup.append(range, labels);
  controls.append(rangeGroup, number);

  field.append(heading, controls);

  return field;
}

export function buildControls() {
  buildChoiceGroup("#gender-options", "gender");
  buildChoiceGroup("#academic-options", "academic_level");
  buildChoiceGroup("#platform-options", "most_used_platform");
  buildChoiceGroup("#purpose-options", "purpose_of_use");
  buildChoiceGroup("#stress-options", "stress_level");

  $("#usage-field").append(buildSlider("avg_daily_usage_hours"));

  for (const key of HOURS_FIELDS.slice(1)) {
    $("#lifestyle-fields").append(buildSlider(key));
  }

  // Establish stable error IDs and screen reader associations.
  for (const field of $$("[data-field]")) {
    const key = field.dataset.field;

    const error = element("small", "field-error");
    error.id = `${key}-error`;
    error.hidden = true;

    const hint = field.querySelector(".hint");

    if (hint) hint.id = `${key}-hint`;

    for (const control of field.querySelectorAll("input")) {
      const ids = hint ? `${hint.id} ${error.id}` : error.id;
      control.setAttribute("aria-describedby", ids);
    }

    field.append(error);
  }
}

export function syncSlider(key, value) {
  const range = $(`#${key}-range`);
  const badge = $(`#${key}-badge`);

  if (!range || !badge) return;

  if (value === "" || value == null || !Number.isFinite(Number(value))) {
    range.value = "0";
    badge.textContent = "— h";
    return;
  }

  const number = Number(value);

  range.value = String(Math.max(0, Math.min(23.99, number)));
  badge.textContent = `${number} h`;
}

export function setFieldError(key, message = "") {
  const field = $(`[data-field="${key}"]`);
  const error = $(`#${key}-error`);

  if (!field || !error) return;

  field.classList.toggle("invalid", Boolean(message));

  error.textContent = message;
  error.hidden = !message;

  for (const input of field.querySelectorAll("input")) {
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }
}

export function clearFieldErrors() {
  for (const field of $$("[data-field]")) {
    setFieldError(field.dataset.field);
  }
}

export function showFormMessage(message = "") {
  const node = $("#form-message");
  node.textContent = message;
  node.hidden = !message;
}

export function focusField(key) {
  const field = $(`[data-field="${key}"]`);

  const control =
    field?.querySelector("input:checked") ||
    field?.querySelector("input:not([type='range'])");

  control?.focus();
}

export function showStep(index, shouldFocus = true) {
  const percent = (index + 1) * 25;

  $("#step-counter").textContent = `STEP ${index + 1} OF 4`;

  $("#assessment-title").textContent = STEPS[index].title;

  $("#progress-fill").style.width = `${percent}%`;
  $("#progress-label").textContent = `${percent}% complete`;
  $("#progress").setAttribute("aria-valuenow", String(percent));

  for (const panel of $$("[data-panel]")) {
    panel.hidden = Number(panel.dataset.panel) !== index;
  }

  for (const item of $$("[data-step]")) {
    const step = Number(item.dataset.step);

    item.classList.toggle("active", index === step);
    item.classList.toggle("done", step < index);

    item.querySelector(".step-number").textContent =
      step < index ? "✓" : String(step + 1);

    if (step === index) {
      item.setAttribute("aria-current", "step");
    } else {
      item.removeAttribute("aria-current");
    }
  }

  $("#back").hidden = index === 0;
  $("#next-label").textContent = index === 3
    ? "Get my score"
    : "Continue";

  if (shouldFocus) {
    $("#assessment-title").focus({ preventScroll: true });

    $("#assessment").scrollIntoView({
      block: "start",
      behavior: reducedMotion.matches ? "auto" : "smooth"
    });
  }
}

export function formatAnswer(key, value) {
  if (HOURS_FIELDS.includes(key)) {
    return `${value} h`;
  }

  if (key === "age") {
    return `${value} years`;
  }

  return String(value ?? "—");
}

export function renderReview(values, warning = false) {
  const review = $("#review");
  review.replaceChildren();

  STEPS.slice(0, 3).forEach((step, index) => {
    const article = element("article", "review-group");
    const header = element("div", "review-heading");

    const edit = element("button", "edit-link", "Edit");
    edit.type = "button";
    edit.dataset.edit = String(index);

    edit.setAttribute(
      "aria-label",
      `Edit ${step.title.toLowerCase()}`
    );

    header.append(element("h3", "", step.title), edit);
    article.append(header);

    for (const key of step.fields) {
      const row = element("div", "review-row");

      row.append(
        element("span", "", FIELD_LABELS[key]),
        element("strong", "", formatAnswer(key, values[key]))
      );

      article.append(row);
    }

    review.append(article);
  });

  if (warning) {
    review.append(
      element(
        "p",
        "warning",
        "Your study, activity and sleep estimates exceed 24 hours. " +
        "Consider reviewing them before submitting."
      )
    );
  }
}

export function setLoading(loading) {
  $("#assessment-form").setAttribute("aria-busy", String(loading));

  $("#next").disabled = loading;
  $("#back").disabled = loading;
  $("#submit-spinner").hidden = !loading;
  $("#next-arrow").hidden = loading;

  $("#loading-skeleton").hidden = !loading;

  for (const button of $$("[data-edit]")) {
    button.disabled = loading;
  }

  if (loading) {
    $("#next-label").textContent = "Generating…";
    $("#review").hidden = true;
  } else {
    $("#next-label").textContent = "Get my score";
    $("#review").hidden = false;
  }
}

export function setApiStatus(state) {
  const pill = $("#api-status");

  pill.classList.remove("online", "offline");

  if (state === "checking") {
    $("#api-status-text").textContent = "Checking API";
    return;
  }

  const online = state === "online";

  pill.classList.add(online ? "online" : "offline");

  $("#api-status-text").textContent = online
    ? "API online"
    : "API offline";

  $("#offline-banner").hidden = online;
}

let toastTimer;

export function toast(message, type = "success") {
  const region = $("#toasts");

  window.clearTimeout(toastTimer);

  const node = element(
    "div",
    type === "error" ? "toast error" : "toast",
    message
  );

  region.replaceChildren(node);

  toastTimer = window.setTimeout(() => {
    region.replaceChildren();
  }, 4200);
}

/* =========================================================
   Personalized suggestions
   ========================================================= */

function generateTips(values) {
  const tips = [];

  const add = (title, body) => tips.push({ title, body });

  if (["High", "Very High"].includes(values.stress_level)) {
    add(
      "Make space for a check-in",
      "Try a short breathing break or talk with someone you trust " +
      "about what has been feeling difficult."
    );
  }

  const sleepGoal = values.age < 13
    ? "9–12 hours"
    : values.age < 18
      ? "8–10 hours"
      : values.age >= 65
        ? "7–8 hours"
        : "7–9 hours";

  const minimumSleep = values.age < 13
    ? 9
    : values.age < 18
      ? 8
      : 7;

  if (values.sleep_hours_per_night < minimumSleep) {
    add(
      "Protect your wind-down time",
      `Consider a consistent bedtime and a screen-free wind-down. ` +
      `A typical sleep target for your age is ${sleepGoal}.`
    );
  }

  if (values.avg_daily_usage_hours > 6) {
    add(
      "Create a screen-time boundary",
      `Try a daily limit or a scheduled break from ` +
      `${values.most_used_platform}. Start with something manageable.`
    );
  }

  if (values.physical_activity_hours < 0.5) {
    add(
      "Find a little movement",
      "If it feels comfortable and accessible, try a short walk, " +
      "gentle stretching or another activity you enjoy."
    );
  }

  if (values.daily_unlocks > 75) {
    add(
      "Reduce unnecessary interruptions",
      "Consider silencing nonessential notifications or setting aside " +
      "a few phone-free periods during the day."
    );
  }

  if (values.study_hours >= 5) {
    add(
      "Build breaks into study time",
      "Try taking a short screen-free break between study sessions " +
      "to stretch, relax or get some fresh air."
    );
  }

  if (values.purpose_of_use === "Entertainment") {
    add(
      "Make room for offline enjoyment",
      "Balance online entertainment with a hobby, a conversation " +
      "or another activity that helps you recharge."
    );
  }

  if (values.sleep_hours_per_night >= minimumSleep) {
    add(
      "Keep a consistent sleep schedule",
      "Try keeping your bedtime and wake-up time reasonably consistent, " +
      "including on weekends."
    );
  }

  if (values.physical_activity_hours >= 0.5) {
    add(
      "Keep movement enjoyable",
      "Make time for activities you enjoy and that fit your abilities, " +
      "rather than focusing only on the number of hours."
    );
  }

  add(
    "Stay connected",
    "Make time for a conversation with a friend, family member " +
    "or another person you trust."
  );

  add(
    "Check in with yourself",
    "Notice how different digital activities affect your mood, " +
    "and adjust your routine when helpful."
  );

  return tips.slice(0, 4);
}

function renderTips(values) {
  const target = $("#tips");
  target.replaceChildren();

  generateTips(values).forEach((tip, index) => {
    const item = element("li");

    const number = element("span", "tip-index", index + 1);
    number.setAttribute("aria-hidden", "true");

    const content = element("div");

    content.append(
      element("strong", "", tip.title),
      element("p", "", tip.body)
    );

    item.append(number, content);
    target.append(item);
  });
}

function renderChart(values) {
  const chart = $("#chart");
  chart.replaceChildren();

  // Use a common scale so all four bars can be compared fairly.
  const maximum = Math.max(
    8,
    Math.ceil(
      Math.max(...CHART_FIELDS.map(field => values[field.key]))
    )
  );

  for (const field of CHART_FIELDS) {
    const value = values[field.key];

    const row = element("div", "chart-row");
    const track = element("div", "chart-track");
    const bar = element("div", "chart-bar");

    track.setAttribute("aria-hidden", "true");

    bar.style.setProperty("--bar-color", field.color);
    bar.style.setProperty("--bar-width", `${(value / maximum) * 100}%`);

    track.append(bar);

    row.append(
      element("span", "chart-label", field.label),
      track,
      element("span", "chart-value", `${value} h`)
    );

    chart.append(row);
  }
}

/* =========================================================
   Animated SVG gauge
   ========================================================= */

let animationFrame = 0;
let latestScore = null;

function drawGauge(displayScore, clampedScore) {
  $("#score-number").textContent = displayScore.toFixed(2);

  $("#gauge-value").setAttribute(
    "stroke-dashoffset",
    String(100 - clampedScore * 10)
  );
}

export function finishGauge() {
  if (latestScore === null) return;

  cancelAnimationFrame(animationFrame);

  drawGauge(
    latestScore,
    Math.max(0, Math.min(10, latestScore))
  );

  $("#results").dataset.ready = "true";
}

function animateGauge(score) {
  cancelAnimationFrame(animationFrame);

  latestScore = score;
  $("#results").dataset.ready = "false";

  const clamped = Math.max(0, Math.min(10, score));

  if (reducedMotion.matches) {
    finishGauge();
    return;
  }

  const start = performance.now();
  const duration = 1250;

  drawGauge(0, 0);

  function frame(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);

    drawGauge(score * eased, clamped * eased);

    if (progress < 1) {
      animationFrame = requestAnimationFrame(frame);
    } else {
      finishGauge();
    }
  }

  animationFrame = requestAnimationFrame(frame);
}

function configureScoreBand() {
  const boundaries = SCORE_CATEGORIES
    .map(category => category.min)
    .filter(Number.isFinite)
    .sort((a, b) => a - b);

  if (boundaries.length !== 3) return;

  const positions = [0, ...boundaries, 10];

  const widths = positions.slice(1).map((position, index) => {
    return `${position - positions[index]}fr`;
  });

  $(".score-band").style.gridTemplateColumns = widths.join(" ");

  const labels = $$(".band-labels span");

  positions.forEach((position, index) => {
    labels[index].textContent = String(position);
    labels[index].style.left = `${position * 10}%`;
  });
}

export function renderResult(score, values) {
  const category = SCORE_CATEGORIES.find(item => score >= item.min);
  const card = $(".score-card");

  card.style.setProperty("--score-color", category.color);
  card.style.setProperty("--category-bg", category.background);
  card.style.setProperty("--category-text", category.text);

  $("#score-category").textContent = category.label;
  $("#interpretation").textContent = category.interpretation;

  $("#result-date").textContent = new Intl.DateTimeFormat(
    undefined,
    { year: "numeric", month: "long", day: "numeric" }
  ).format(new Date());

  const clamp = Math.max(0, Math.min(10, score));

  $("#band-marker").style.left = `${clamp * 10}%`;

  $("#gauge").setAttribute(
    "aria-label",
    `Predicted well-being score: ${score.toFixed(2)} out of 10. ` +
    category.label
  );

  configureScoreBand();
  renderTips(values);
  renderChart(values);

  $("#hero").hidden = true;
  $("#wizard").hidden = true;
  $("#results").hidden = false;

  $("#result-title").focus({ preventScroll: true });

  window.scrollTo({
    top: 0,
    behavior: reducedMotion.matches ? "auto" : "smooth"
  });

  $("#result-announcement").textContent =
    `Your predicted score is ${score.toFixed(2)} out of 10. ` +
    `${category.label}.`;

  animateGauge(score);
}