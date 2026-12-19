# Mental Health Predictor

A student well-being prediction dashboard built with FastAPI, machine learning and vanilla JavaScript.

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-Frontend-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Responsive-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-6851C8)

![Mental Health Predictor](screenshot.png)

## Overview

Mental Health Predictor is an educational web application that explores
relationships between student lifestyle habits, social media usage and
estimated mental well-being.

The application collects twelve inputs through a guided assessment.
It sends these answers to a FastAPI backend, which loads an existing
scikit-learn machine-learning pipeline and returns a predicted score.

The frontend presents the result through an animated gauge, contextual
interpretation, personalized suggestions and an input comparison chart.

The application is not a clinical screening instrument.

## Features

- Four-step assessment wizard
- Searchable country dropdown with pinned popular countries
- Platform selection grid covering twelve social platforms
- Synchronized sliders and numerical inputs
- Client-side and server-side validation
- Editable answer review
- Animated SVG score gauge
- Personalized, non-clinical lifestyle suggestions
- Daily activity comparison chart
- Light and dark modes
- Responsive mobile and desktop layouts
- API availability indicator
- Request timeout and retry handling
- Browser-tab progress recovery
- Print-friendly PDF export
- Keyboard navigation and reduced-motion support

## Screenshots

### Homepage

The landing page introduces the application with a calm,
responsive interface and a guided student well-being assessment.

![Homepage](screenshot-home.png)

### Dark Mode

A dedicated dark theme provides a comfortable viewing experience
and remembers the user's preferred appearance.

![Dark Mode](screenshot-dark.png)

### Mobile Responsive View

The application adapts to smaller screens while maintaining
accessible controls and an easy-to-follow assessment experience.

<p align="center">
  <img src="screenshot-mobile.png"
       alt="Mental Health Predictor mobile interface"
       width="350">
</p>

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | Semantic HTML5 |
| Styling | CSS variables, Grid and Flexbox |
| Interaction | Vanilla JavaScript ES modules |
| Graphics | SVG and CSS |
| Typography | DM Sans and Manrope |
| Backend | FastAPI |
| Validation | Pydantic |
| Model | Existing scikit-learn pipeline |
| Data processing | pandas |
| Serialization | joblib |
| ASGI server | Uvicorn |

No npm installation, frontend framework or bundler is required.

## Project structure

```text
mental-health-predictor/
├── backend/
│   ├── main.py
│   ├── Mental_Health_Model.pkl
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── config.js
│   │   ├── api.js
│   │   ├── validation.js
│   │   ├── ui.js
│   │   └── app.js
│   └── assets/
│       ├── favicon.svg
│       └── landscape.svg
├── screenshot.png
├── screenshot-home.png
├── screenshot-dark.png
├── screenshot-mobile.png
├── README.md
└── .gitignore
```

## Prerequisites

- Python 3.10 or later recommended
- pip
- A modern browser
- The existing trained `Mental_Health_Model.pkl` file
- Compatible versions of scikit-learn and its dependencies

Only load trusted joblib or pickle files. Deserializing an untrusted
model file can execute arbitrary code.

## Installation

Clone or download the repository and open its root directory.

```bash
cd mental-health-predictor
```

### 1. Create a virtual environment

```bash
python -m venv .venv
```

Linux or macOS:

```bash
source .venv/bin/activate
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Windows Command Prompt:

```bat
.venv\Scripts\activate.bat
```

### 2. Start the backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API should now be available at:

- API: http://127.0.0.1:8000
- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

Keep this terminal open.

### 3. Start the frontend

Open a second terminal from the project root.

```bash
cd frontend
python -m http.server 5500
```

Open:

http://127.0.0.1:5500

Do not open `index.html` directly using a `file://` URL.
JavaScript modules should be served over HTTP.

## Configuration

The frontend API URL is defined in:

```text
frontend/js/config.js
```

```javascript
export const API_BASE_URL = "http://127.0.0.1:8000";
```

Change this constant when deploying the backend at another address.

The default prediction request timeout is 15 seconds.

```javascript
export const REQUEST_TIMEOUT_MS = 15_000;
```

## API documentation

### GET /

Checks whether the prediction service is reachable.

```bash
curl http://127.0.0.1:8000/
```

The existing backend returns a welcome response.

The frontend uses a successful HTTP status to determine availability.

### POST /predict

Predicts a student's mental health score from the supplied inputs.

Content type:

```http
Content-Type: application/json
```

### Request fields

| Field | Type | Validation |
|---|---|---|
| `age` | Integer | 10–100 |
| `gender` | String | Male, Female |
| `country` | String | Free text |
| `academic_level` | String | Undergraduate, Graduate, High School |
| `most_used_platform` | String | Facebook, LinkedIn, Instagram, Snapchat, Twitter, YouTube, TikTok, LINE, KakaoTalk, VKontakte, WhatsApp, WeChat |
| `purpose_of_use` | String | Networking, Education, Entertainment, News |
| `avg_daily_usage_hours` | Float | Greater than or equal to 0 and less than 24 |
| `daily_unlocks` | Integer | Greater than or equal to 0 |
| `study_hours` | Float | Greater than or equal to 0 and less than 24 |
| `physical_activity_hours` | Float | Greater than or equal to 0 and less than 24 |
| `sleep_hours_per_night` | Float | Greater than or equal to 0 and less than 24 |
| `stress_level` | String | Low, Medium, High, Very High |

### Request example

```json
{
  "age": 21,
  "gender": "Female",
  "country": "India",
  "academic_level": "Undergraduate",
  "most_used_platform": "Instagram",
  "purpose_of_use": "Entertainment",
  "avg_daily_usage_hours": 5.5,
  "daily_unlocks": 80,
  "study_hours": 4,
  "physical_activity_hours": 1,
  "sleep_hours_per_night": 6.5,
  "stress_level": "High"
}
```

### cURL example

```bash
curl -X POST "http://127.0.0.1:8000/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 21,
    "gender": "Female",
    "country": "India",
    "academic_level": "Undergraduate",
    "most_used_platform": "Instagram",
    "purpose_of_use": "Entertainment",
    "avg_daily_usage_hours": 5.5,
    "daily_unlocks": 80,
    "study_hours": 4,
    "physical_activity_hours": 1,
    "sleep_hours_per_night": 6.5,
    "stress_level": "High"
  }'
```

### Successful response

HTTP 200:

```json
{
  "predicted_mental_health_score": 6.78
}
```

The number above is an illustrative API response. The actual returned
score depends on the installed model.

### Validation error

HTTP 422:

```json
{
  "detail": [
    {
      "type": "greater_than_equal",
      "loc": ["body", "age"],
      "msg": "Input should be greater than or equal to 10",
      "input": 8,
      "ctx": {
        "ge": 10
      }
    }
  ]
}
```

The frontend maps FastAPI field errors back to the corresponding
assessment step.

## Score interpretation

Higher scores represent better estimated well-being.

| Score | Category |
|---|---|
| Below 5 | Needs attention |
| 5 to below 7 | Moderate |
| 7 to below 8.5 | Good |
| 8.5 and above | Excellent |

The gauge is visually clamped to the range 0–10.
The numeric prediction is displayed to two decimal places.

Thresholds and category descriptions are configured through
`SCORE_CATEGORIES` in `frontend/js/config.js`.

```javascript
export const SCORE_CATEGORIES = [
  { min: 8.5, label: "Excellent" },
  { min: 7, label: "Good" },
  { min: 5, label: "Moderate" },
  { min: -Infinity, label: "Needs attention" }
];
```

Preserve descending threshold order when editing the full configuration.

These categories are interface conventions, not medically validated
diagnostic thresholds.

## Model and preprocessing

The backend loads the provided serialized machine-learning pipeline.

The training notebook describes a student social media and mental
health dataset with demographic, lifestyle and social media variables.

The saved pipeline combines preprocessing and Random Forest regression.

### Country grouping correction

The backend's fallback category was changed from lowercase `other`
to `Other`.

```python
country_group = (
    data.country
    if data.country in top_countries
    else "Other"
)
```

This matches the category spelling used during training.

No changes to the serialized model are required.

### Model feature limitation

The supplied training notebook's feature selection appears to omit
`Sleep_Hours_Per_Night`, although the API accepts it.

If the deployed pickle matches that notebook, sleep is not directly
used by the trained estimator.

The frontend still collects sleep because it is required by the API,
and uses it for the chart and personalized suggestions.

The model should be independently evaluated before being considered
for any consequential or health-related use.

## Privacy

- Unfinished answers are stored in sessionStorage for the current tab.
- The saved draft is cleared after a successful prediction or reset.
- Theme preferences are stored in localStorage.
- Assessment inputs are submitted to the configured FastAPI service.
- The frontend does not intentionally send answers to analytics services.
- Google Fonts may make external requests for stylesheets and fonts.

For sensitive deployments, consider self-hosting fonts, enforcing HTTPS,
restricting CORS and reviewing backend logging and retention policies.

## Exporting a result

After receiving a prediction:

1. Select **Download result**.
2. Choose **Save as PDF** in the browser print dialog.
3. Select a destination and save.

The print stylesheet removes navigation, assessment controls and
unrelated page sections.

## Troubleshooting

### API offline

Run the following inside `backend/`:

```bash
uvicorn main:app --reload
```

Confirm the API is reachable:

```bash
curl http://127.0.0.1:8000/
```

Check that the frontend API URL matches the backend address.

### CORS error

The existing backend allows all origins for local development.

Confirm the CORS middleware is still installed and configured.

Do not serve an HTTPS frontend against an HTTP backend in production.
Browsers may block mixed-content requests.

For production, replace wildcard CORS permissions with trusted origins.

### Port already in use

Run the backend on a different port:

```bash
uvicorn main:app --reload --port 8001
```

Update `API_BASE_URL` in `frontend/js/config.js`.

The frontend may also use another port:

```bash
python -m http.server 5501
```

### Model file not found

Confirm the file exists:

```text
backend/Mental_Health_Model.pkl
```

The existing backend loads the model using a relative path.
Start Uvicorn from the `backend/` directory.

Check the filename and capitalization carefully, especially on Linux.

### scikit-learn version mismatch

Models serialized using one version of scikit-learn may be incompatible
with another version.

Determine the original training environment, then install compatible
versions.

```bash
python -c "import sklearn; print(sklearn.__version__)"
```

If the original version is known:

```bash
pip install "scikit-learn==<training-version>"
```

Use the actual recorded training version in place of the placeholder.

Do not ignore incompatible-model warnings without checking prediction
correctness.

### Frontend modules fail to load

Start the frontend HTTP server:

```bash
cd frontend
python -m http.server 5500
```

Open the HTTP URL rather than double-clicking `index.html`.

### Prediction takes too long

The application cancels requests after 15 seconds.

Check backend logs, model loading errors and machine resources.
Your unfinished answers remain available so the request can be retried.

## Future improvements

- Add automated browser tests to continuous integration.
- Publish reproducible model dependency versions.
- Evaluate model error across demographic groups.
- Validate score calibration on independent student populations.
- Provide uncertainty information when supported by the model.
- Add multilingual content.
- Self-host fonts for offline or privacy-sensitive deployments.
- Improve model documentation and feature attribution.
- Add accessibility audits with automated and manual testing.

## Disclaimer

This tool is for educational purposes only and is not a medical
diagnosis. If you are struggling, please reach out to a qualified
professional or someone you trust.

## Author

**Ganesh Shah**

- GitHub: [ganeshhshah-jpg](https://github.com/ganeshhshah-jpg)
- LinkedIn: [Ganesh Shah](https://www.linkedin.com/in/ganesh-shah-195774296/)

## License

MIT License

Copyright (c) 2026 [Ganesh Shah]

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be included
in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

This license applies to the application source code where the author
has the right to grant it. Any dataset and pretrained model remain
subject to their applicable ownership and licensing terms.# Social-Media-Wellbeing-Predictor-ML
