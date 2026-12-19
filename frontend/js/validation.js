import {
  ALL_FIELDS,
  FIELD_LABELS,
  HOURS_FIELDS,
  NUMERIC_FIELDS,
  OPTIONS
} from "./config.js";

/**
 * Returns an empty string when valid, otherwise a friendly message.
 */
export function validateField(key, value) {
  const label = FIELD_LABELS[key] || "This field";

  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ""
  ) {
    return OPTIONS[key]
      ? `Please select ${label.toLowerCase()}.`
      : `Please enter ${label.toLowerCase()}.`;
  }

  if (OPTIONS[key] && !OPTIONS[key].includes(value)) {
    return `Please select a valid ${label.toLowerCase()}.`;
  }

  if (NUMERIC_FIELDS.includes(key)) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
      return "Please enter a valid number.";
    }

    if (key === "age") {
      if (!Number.isInteger(number) || number < 10 || number > 100) {
        return "Enter a whole number between 10 and 100.";
      }
    }

    if (key === "daily_unlocks") {
      if (!Number.isInteger(number) || number < 0) {
        return "Enter a whole number of zero or more.";
      }

      if (!Number.isSafeInteger(number)) {
        return "Enter a number that can be represented accurately.";
      }
    }

    if (HOURS_FIELDS.includes(key)) {
      if (number < 0 || number >= 24) {
        return "Enter 0 or more hours, but less than 24.";
      }
    }
  }

  return "";
}

export function validateFields(fields, values) {
  const errors = {};

  for (const key of fields) {
    const message = validateField(key, values[key]);

    if (message) {
      errors[key] = message;
    }
  }

  return errors;
}

export function hasHoursConflict(values) {
  const fields = [
    "study_hours",
    "physical_activity_hours",
    "sleep_hours_per_night"
  ];

  if (fields.some(key => validateField(key, values[key]))) {
    return false;
  }

  const total = fields.reduce(
    (sum, key) => sum + Number(values[key]),
    0
  );

  return total > 24 + Number.EPSILON * 100;
}

/**
 * Only permit the twelve API contract fields into the request body.
 */
export function createPayload(values) {
  const payload = {};

  for (const key of ALL_FIELDS) {
    payload[key] = NUMERIC_FIELDS.includes(key)
      ? Number(values[key])
      : String(values[key]).trim();
  }

  return payload;
}

/**
 * Map FastAPI/Pydantic errors to the corresponding UI fields.
 */
export function parseValidationErrors(detail) {
  const errors = {};

  if (!Array.isArray(detail)) {
    return errors;
  }

  for (const error of detail) {
    const key = Array.isArray(error.loc)
      ? error.loc.find(part => ALL_FIELDS.includes(part))
      : undefined;

    if (!key) continue;

    const type = String(error.type || "");

    if (type.includes("missing")) {
      errors[key] = "This answer is required.";
    } else if (key === "age") {
      errors[key] = "Enter a whole number between 10 and 100.";
    } else if (key === "daily_unlocks") {
      errors[key] = "Enter a whole number of zero or more.";
    } else if (HOURS_FIELDS.includes(key)) {
      errors[key] = "Enter a number from 0 up to, but not including, 24.";
    } else if (OPTIONS[key]) {
      errors[key] =
        `Please select a valid ${FIELD_LABELS[key].toLowerCase()}.`;
    } else {
      errors[key] = "Please check this answer and try again.";
    }
  }

  return errors;
}