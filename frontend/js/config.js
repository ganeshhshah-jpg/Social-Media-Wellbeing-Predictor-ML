export const API_BASE_URL = "https://social-media-wellbeing-predictor-ml-1.onrender.com";

export const REQUEST_TIMEOUT_MS = 15_000;

export const STORAGE_KEY = "mhp-assessment-v1";

export const SCORE_CATEGORIES = [
  {
    min: 8.5,
    label: "Excellent",
    color: "#159b8b",
    background: "#d9f5ed",
    text: "#086750",
    interpretation:
      "Your estimated score is in the highest band. Keep making space for the habits and relationships that support you."
  },
  {
    min: 7,
    label: "Good",
    color: "#43a36c",
    background: "#e1f4e7",
    text: "#21663b",
    interpretation:
      "Your estimated score is in the good range. Maintaining a balanced routine may help support your well-being."
  },
  {
    min: 5,
    label: "Moderate",
    color: "#d49a2d",
    background: "#fff0cf",
    text: "#825008",
    interpretation:
      "Your estimated score is in the middle range. A few manageable changes to your routine may be worth exploring."
  },
  {
    min: -Infinity,
    label: "Needs attention",
    color: "#dc715d",
    background: "#ffe6df",
    text: "#983b2e",
    interpretation:
      "Your estimated score is in the lower range. Consider checking in with someone you trust or a qualified professional. This score does not define you."
  }
];

export const QUICK_COUNTRIES = [
  "India",
  "USA",
  "Canada",
  "Australia",
  "UK",
  "Germany",
  "Mexico",
  "Turkey",
  "France",
  "Other"
];

const countryNames = `
Afghanistan|Albania|Algeria|Andorra|Angola|Antigua and Barbuda|
Argentina|Armenia|Australia|Austria|Azerbaijan|Bahamas|Bahrain|
Bangladesh|Barbados|Belarus|Belgium|Belize|Benin|Bhutan|Bolivia|
Bosnia and Herzegovina|Botswana|Brazil|Brunei|Bulgaria|Burkina Faso|
Burundi|Cabo Verde|Cambodia|Cameroon|Canada|Central African Republic|
Chad|Chile|China|Colombia|Comoros|Costa Rica|Croatia|Cuba|Cyprus|
Czechia|Democratic Republic of the Congo|Denmark|Djibouti|Dominica|
Dominican Republic|Ecuador|Egypt|El Salvador|Equatorial Guinea|
Eritrea|Estonia|Eswatini|Ethiopia|Fiji|Finland|France|Gabon|
Gambia|Georgia|Germany|Ghana|Greece|Grenada|Guatemala|Guinea|
Guinea-Bissau|Guyana|Haiti|Honduras|Hungary|Iceland|India|
Indonesia|Iran|Iraq|Ireland|Israel|Italy|Ivory Coast|Jamaica|
Japan|Jordan|Kazakhstan|Kenya|Kiribati|Kuwait|Kyrgyzstan|Laos|
Latvia|Lebanon|Lesotho|Liberia|Libya|Liechtenstein|Lithuania|
Luxembourg|Madagascar|Malawi|Malaysia|Maldives|Mali|Malta|
Marshall Islands|Mauritania|Mauritius|Mexico|Micronesia|Moldova|
Monaco|Mongolia|Montenegro|Morocco|Mozambique|Myanmar|Namibia|
Nauru|Nepal|Netherlands|New Zealand|Nicaragua|Niger|Nigeria|
North Korea|North Macedonia|Norway|Oman|Pakistan|Palau|Palestine|
Panama|Papua New Guinea|Paraguay|Peru|Philippines|Poland|Portugal|
Qatar|Republic of the Congo|Romania|Russia|Rwanda|
Saint Kitts and Nevis|Saint Lucia|Saint Vincent and the Grenadines|
Samoa|San Marino|Sao Tome and Principe|Saudi Arabia|Senegal|Serbia|
Seychelles|Sierra Leone|Singapore|Slovakia|Slovenia|Solomon Islands|
Somalia|South Africa|South Korea|South Sudan|Spain|Sri Lanka|Sudan|
Suriname|Sweden|Switzerland|Syria|Taiwan|Tajikistan|Tanzania|
Thailand|Timor-Leste|Togo|Tonga|Trinidad and Tobago|Tunisia|Turkey|
Turkmenistan|Tuvalu|Uganda|Ukraine|United Arab Emirates|UK|USA|
Uruguay|Uzbekistan|Vanuatu|Vatican City|Venezuela|Vietnam|Yemen|
Zambia|Zimbabwe|Hong Kong|Macao|Puerto Rico|Kosovo
`;

export const COUNTRIES = [
  ...QUICK_COUNTRIES,
  ...countryNames
    .split("|")
    .map(name => name.trim())
    .filter(name => name && !QUICK_COUNTRIES.includes(name))
    .sort((a, b) => a.localeCompare(b))
];

export const PLATFORM_META = {
  Facebook:   { mark: "f",  color: "#1877f2" },
  LinkedIn:   { mark: "in", color: "#0a66c2" },
  Instagram:  { mark: "◎",  color: "#c33875" },
  Snapchat:   { mark: "S",  color: "#ffdb39", text: "#272339" },
  Twitter:    { mark: "X",  color: "#253046" },
  YouTube:    { mark: "▶",  color: "#df3038" },
  TikTok:     { mark: "♪",  color: "#20202b" },
  LINE:       { mark: "L",  color: "#008c46" },
  KakaoTalk:  { mark: "K",  color: "#f8d741", text: "#382c18" },
  VKontakte:  { mark: "VK", color: "#3678c3" },
  WhatsApp:   { mark: "W",  color: "#168558" },
  WeChat:     { mark: "We", color: "#168347" }
};

export const OPTIONS = {
  gender: ["Male", "Female"],

  academic_level: [
    "High School",
    "Undergraduate",
    "Graduate"
  ],

  most_used_platform: Object.keys(PLATFORM_META),

  purpose_of_use: [
    "Networking",
    "Education",
    "Entertainment",
    "News"
  ],

  stress_level: [
    "Low",
    "Medium",
    "High",
    "Very High"
  ]
};

export const STRESS_COLORS = {
  Low: "#31a979",
  Medium: "#d8aa2a",
  High: "#e48a37",
  "Very High": "#db565d"
};

export const HOURS_FIELDS = [
  "avg_daily_usage_hours",
  "study_hours",
  "physical_activity_hours",
  "sleep_hours_per_night"
];

export const NUMERIC_FIELDS = [
  "age",
  "daily_unlocks",
  ...HOURS_FIELDS
];

export const FIELD_LABELS = {
  age: "Age",
  gender: "Gender",
  country: "Country",
  academic_level: "Academic level",
  most_used_platform: "Most used platform",
  purpose_of_use: "Primary purpose",
  avg_daily_usage_hours: "Average daily social media usage",
  daily_unlocks: "Daily phone unlocks",
  study_hours: "Study hours",
  physical_activity_hours: "Physical activity",
  sleep_hours_per_night: "Sleep per night",
  stress_level: "Stress level"
};

export const STEPS = [
  {
    title: "About you",
    fields: [
      "age",
      "gender",
      "country",
      "academic_level"
    ]
  },
  {
    title: "Social media habits",
    fields: [
      "most_used_platform",
      "purpose_of_use",
      "avg_daily_usage_hours",
      "daily_unlocks"
    ]
  },
  {
    title: "Lifestyle",
    fields: [
      "study_hours",
      "physical_activity_hours",
      "sleep_hours_per_night",
      "stress_level"
    ]
  },
  {
    title: "Review your answers",
    fields: []
  }
];

export const ALL_FIELDS = STEPS.flatMap(step => step.fields);

export const CHART_FIELDS = [
  {
    key: "avg_daily_usage_hours",
    label: "Social media",
    color: "#8b74e0"
  },
  {
    key: "sleep_hours_per_night",
    label: "Sleep",
    color: "#39aeaa"
  },
  {
    key: "study_hours",
    label: "Study",
    color: "#6396e4"
  },
  {
    key: "physical_activity_hours",
    label: "Activity",
    color: "#e5a34c"
  }
];