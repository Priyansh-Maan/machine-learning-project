# NutriScan AI 🥗
### AI-Powered Nutrition Analysis & Food Intelligence Platform

[![Python](https://img.shields.io/badge/Python-3.13-blue?logo=python)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-5.2.3-green?logo=django)](https://www.djangoproject.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow?logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Status](https://img.shields.io/badge/Status-Under%20Development-orange)]()

**NutriScan AI** is a web-based nutrition analysis project built with Python, Django, JavaScript, and Machine Learning.

The project aims to provide users with an interactive platform for exploring food information and nutrition-related insights. It combines a Django backend, a browser-based frontend, structured food data, and a serialized machine learning model.

This repository contains the application source code, frontend assets, machine learning notebook, model artifact, and supporting dataset.

---

## 📌 Table of Contents

1. [Project Overview](#-project-overview)
2. [Objectives](#-objectives)
3. [Core Features](#-core-features)
4. [Technology Stack](#-technology-stack)
5. [System Architecture](#-system-architecture)
6. [Project Structure](#-project-structure)
7. [Machine Learning Components](#-machine-learning-components)
8. [Application Modules](#-application-modules)
9. [Installation and Setup](#-installation-and-setup)
10. [Environment Configuration](#-environment-configuration)
11. [Running the Application](#-running-the-application)
12. [Machine Learning Notebook](#-machine-learning-notebook)
13. [Static Files and Frontend](#-static-files-and-frontend)
14. [Database](#-database)
15. [Security Considerations](#-security-considerations)
16. [Development Guidelines](#-development-guidelines)
17. [Known Limitations](#-known-limitations)
18. [Future Improvements](#-future-improvements)
19. [Contributing](#-contributing)
20. [License](#-license)

---

## 🚀 Project Overview

NutriScan AI is being developed as an integrated web application that brings together web development and machine learning for food and nutrition analysis.

The application follows a Django-based architecture:

- **Frontend:** HTML, CSS, and JavaScript.
- **Backend:** Python and Django.
- **Machine Learning:** Python-based model development and inference.
- **Data Processing:** Structured food dataset and supporting Python libraries.
- **Database:** SQLite for development.

The application is organized into Django apps, HTML templates, static resources, JavaScript modules, and machine learning artifacts.

The goal is to build a maintainable application in which the user interface, backend business logic, and machine learning components can evolve independently.

## 🎯 Objectives

The primary objectives are:

- Develop an accessible and interactive nutrition analysis platform.
- Integrate machine learning into a practical web application.
- Organize food-related information using structured datasets.
- Provide a user-friendly interface for food exploration and analysis.
- Connect the frontend with Django backend functionality.
- Build a modular foundation that can support additional nutrition-related features.

## ✨ Core Features

The current frontend project contains the following sections and interfaces:

| Module | Description |
|---|---|
| Home | Main landing page and application entry point |
| Scanner | Food scanning interface |
| Manual Entry | Interface for manually entering food information |
| Analysis | Nutrition analysis interface |
| Dashboard | Dashboard for presenting information and insights |
| History | Interface for accessing previous analysis records |
| About | Project and application information |

**Note:** The presence of an interface does not necessarily mean every feature is fully integrated with the backend. The application is under active development.

## 🛠️ Technology Stack

### Backend

- **Python 3.13** – Primary programming language.
- **Django 5.2.3** – Web application framework.
- **SQLite** – Development database.
- **python-dotenv** – Environment variable management.

### Frontend

- HTML5
- CSS3
- JavaScript (ES6+)

### Machine Learning and Data

- Python
- Pandas
- NumPy
- Scikit-learn
- Joblib
- Jupyter Notebook

The exact dependencies required for each model and application module should be maintained in a `requirements.txt` file.

### Development Tools

- Visual Studio Code
- Git
- GitHub
- GitHub Desktop
- Jupyter Notebook

---

## 🏗️ System Architecture

The project uses a Django-based application structure.

```text
                 USER
                  |
                  v
          FRONTEND INTERFACE
          HTML / CSS / JS
                  |
                  v
             DJANGO URLS
                  |
                  v
             DJANGO VIEWS
                  |
          +-------+-------+
          |               |
          v               v
     APPLICATION       DATA / MODEL
       LOGIC           INTEGRATION
          |               |
          |               v
          |         ML MODEL (.joblib)
          |               |
          +-------+-------+
                  |
                  v
              RESPONSE
                  |
                  v
             USER INTERFACE
```

### Architectural Components

**1. Presentation Layer**

Contains HTML templates, stylesheets, images, and JavaScript files. It is responsible for the user-facing interface and browser-side interactions.

**2. Application Layer**

Django handles URL routing, views, application logic, template rendering, and communication between the frontend and backend.

**3. Machine Learning Layer**

Contains the trained model artifact and the notebook used for model development and experimentation. The Django application can use this layer for predictions when the relevant inference functionality is integrated.

**4. Data Layer**

Contains the SQLite database and supporting food dataset.

---

## 📂 Project Structure

The repository is organized approximately as follows:

```text
NutriScan-AI/
│
├── NutriScan/
│   │
│   ├── analyzer/
│   │   ├── migrations/
│   │   ├── static/
│   │   │   └── analyzer/
│   │   │       ├── css/
│   │   │       │   └── style.css
│   │   │       │
│   │   │       ├── images/
│   │   │       │   └── food images
│   │   │       │
│   │   │       └── js/
│   │   │           ├── analysis.js
│   │   │           ├── dashboard.js
│   │   │           ├── data.js
│   │   │           ├── history.js
│   │   │           ├── main.js
│   │   │           └── scanner.js
│   │   │
│   │   ├── templates/
│   │   │   └── analyzer/
│   │   │       ├── home.html
│   │   │       ├── index.html
│   │   │       ├── about.html
│   │   │       ├── analysis.html
│   │   │       ├── dashboard.html
│   │   │       ├── history.html
│   │   │       ├── manual-entry.html
│   │   │       └── scanner.html
│   │   │
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── tests.py
│   │   └── views.py
│   │
│   ├── food_predictor/
│   │
│   ├── NutriScan/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   │
│   ├── manage.py
│   └── db.sqlite3
│
├── NutriScan_AI.ipynb
├── nutriskan_model.joblib
├── packaged_foods_india.csv
├── webapp/
│
├── .gitignore
└── README.md
```

*The structure above reflects the main folders and files currently identified in the project. Some files may change as development continues.*

### Important Directories

- `analyzer/`: Main Django application.
- `templates/analyzer/`: HTML templates rendered by Django.
- `static/analyzer/`: CSS, JavaScript, and image resources.
- `food_predictor/`: Separate Django application area for food prediction functionality.
- `NutriScan/`: Django project configuration.
- `NutriScan_AI.ipynb`: Machine learning development notebook.
- `packaged_foods_india.csv`: Food dataset.
- `nutriscan_model.joblib`: Serialized model artifact.

---

## 🤖 Machine Learning Components

The repository includes machine learning resources intended to support the application's food analysis functionality.

### Model Development

The Jupyter Notebook (`NutriScan_AI.ipynb`) provides the environment for data exploration, preprocessing, experimentation, model training, and evaluation.

### Dataset

The project includes:

`packaged_foods_india.csv`

This dataset is intended to support food-related data processing and machine learning experimentation.

### Serialized Model

`nutriscan_model.joblib`

The model artifact is stored using Joblib so that a trained estimator can be loaded into Python without retraining it every time.

Example:

```python
import joblib

model = joblib.load("nutriscan_model.joblib")
```

The prediction input must follow the same feature order, data types, and preprocessing steps used during model training.

### Model Integration

A production-ready integration should:

1. Load the model efficiently.
2. Validate user input.
3. Apply the same preprocessing used during training.
4. Generate predictions.
5. Validate and format the prediction output.
6. Return the result to the Django application.

**Important:** The exact model algorithm, target variable, feature definitions, training results, and evaluation metrics should be documented after verifying the notebook and training pipeline. They should not be assumed from the model filename alone.

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following:

- Python 3.13 (or a compatible Python version)
- Git
- pip
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate to the repository:

```bash
cd NutriScan-AI
```

### 2. Navigate to the Django Project

The Django project is inside the `NutriScan` directory.

```bash
cd NutriScan
```

### 3. Create a Virtual Environment

Windows:

```bash
python -m venv venv
```

Activate it:

```bash
venv\Scripts\activate
```

### 4. Install Dependencies

If a `requirements.txt` file is available:

```bash
pip install -r requirements.txt
```

Otherwise, install the known core dependencies and any additional packages required by the notebook and application:

```bash
python -m pip install Django==5.2.3 python-dotenv numpy pandas scikit-learn joblib
```

### 5. Configure Environment Variables

Create a `.env` file in the same directory as `manage.py`.

See the [Environment Configuration](#-environment-configuration) section.

### 6. Apply Database Migrations

```bash
python manage.py migrate
```

### 7. Run the Development Server

```bash
python manage.py runserver
```

Open the application:

```text
http://127.0.0.1:8000/
```

---

## 🔐 Environment Configuration

The project uses `python-dotenv` to load configuration values from a local `.env` file.

Example:

```env
DJANGO_SECRET_KEY=your-new-secret-key
DJANGO_DEBUG=True
```

The Django settings read these variables using environment configuration.

**Security rules:**

- Never commit `.env` to GitHub.
- Never expose production secret keys.
- Do not use `DEBUG=True` in production.
- Configure `ALLOWED_HOSTS` appropriately before deployment.
- Use a separate production configuration.

---

## ▶️ Running the Application

From the directory containing `manage.py`:

```bash
python manage.py check
```

Apply migrations:

```bash
python manage.py migrate
```

Start the server:

```bash
python manage.py runserver
```

To stop the development server, press:

```text
CTRL + C
```

The Django development server is intended for local development and testing, not production deployment.

---

## 📓 Machine Learning Notebook

The project includes a Jupyter Notebook:

`NutriScan_AI.ipynb`

To open it:

```bash
pip install notebook
jupyter notebook
```

Open the notebook in your browser and execute the cells in order.

The notebook is the primary place to inspect the model development workflow, data preprocessing, training, and evaluation.

---

## 🎨 Static Files and Frontend

Django serves the frontend resources through its static file system.

The main static directory is:

```text
analyzer/static/analyzer/
```

It contains:

- `css/` – Stylesheets.
- `js/` – JavaScript functionality.
- `images/` – Food-related image assets.

HTML templates are stored under:

```text
analyzer/templates/analyzer/
```

When integrating additional frontend components, maintain consistent static file paths and use Django's static template tag where appropriate.

---

## 🗄️ Database

The current development configuration uses SQLite.

Database file:

```text
db.sqlite3
```

Django database migrations are managed through:

```bash
python manage.py makemigrations
python manage.py migrate
```

SQLite is suitable for local development. A production database can be selected based on deployment and scalability requirements.

---

## 🔒 Security Considerations

The project uses environment variables for sensitive Django configuration.

Before deployment:

- Generate a strong, unique Django secret key.
- Keep secrets outside the repository.
- Set `DEBUG=False`.
- Configure `ALLOWED_HOSTS`.
- Configure HTTPS.
- Review CSRF and session security settings.
- Validate all user inputs on the server.
- Avoid exposing internal exception details.
- Review uploaded files and external input handling.
- Pin and regularly update dependencies.
- Review the Git commit history for previously exposed credentials.

---

## 🧪 Development Guidelines

When extending the project, the following practices are recommended:

1. Keep Django views focused on request handling.
2. Move reusable business logic into dedicated modules or services.
3. Keep model preprocessing consistent between training and inference.
4. Validate all incoming data.
5. Use Django's template and static file conventions.
6. Add tests for important backend functionality.
7. Document new dependencies.
8. Keep configuration separate from application code.
9. Use meaningful Git commits.
10. Avoid committing generated files, caches, virtual environments, and secrets.

---

## ⚠️ Known Limitations

NutriScan AI is currently under development.

The following areas require further verification or implementation:

- End-to-end integration of all frontend pages with Django.
- Complete machine learning inference integration.
- Validation of model performance on suitable unseen data.
- Automated backend and frontend testing.
- Dependency management through a finalized `requirements.txt`.
- Production deployment configuration.
- Input validation and robust error handling.
- Verification of database-backed history and user-specific records.

---

## 🔮 Future Improvements

Potential improvements include:

- Complete integration of the food scanning workflow.
- More robust nutrition analysis and food classification.
- Improved model evaluation and validation.
- Better data preprocessing and model versioning.
- REST API integration for frontend-backend communication.
- User authentication and personalized profiles.
- Persistent analysis history.
- Improved dashboards and nutrition visualizations.
- Automated tests and continuous integration.
- Cloud deployment and production monitoring.

---

## 🤝 Contributing

Contributions, suggestions, bug reports, and code reviews are welcome.

For developers interested in contributing:

1. Fork or clone the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the application.
5. Commit your changes with a descriptive message.
6. Submit a pull request or share your suggestions.

Example:

```bash
git checkout -b feature/your-feature
git add .
git commit -m "Add your feature"
git push origin feature/your-feature
```

---

## 📄 License

No license has been specified yet.

Please contact the project owner before redistributing or reusing this code.

---

## 👨‍💻 Project Information

**Project:** NutriScan AI  
**Category:** Machine Learning / Web Development  
**Backend:** Python + Django  
**Frontend:** HTML + CSS + JavaScript  
**Database:** SQLite  
**Machine Learning:** Python / Scikit-learn / Joblib  

**Development Status:** Active Development

---

### NutriScan AI
*Bringing food information and intelligent analysis together through technology.* 🥗
