# NutriScan AI 🥗

An AI-powered food analysis and nutrition prediction web application built using Python, Machine Learning, and Django.

## 🚀 Features
- Food nutrition analysis
- ML-based food prediction
- Interactive dashboard
- Food data visualization
- Analysis history and manual food entry

## 🛠️ Tech Stack
- **Backend:** Python, Django
- **Frontend:** HTML, CSS, JavaScript
- **Machine Learning:** Scikit-learn
- **Data Handling:** Pandas, NumPy
- **Database:** SQLite

## 📁 Project Structure
- `NutriScan/` – Django project
- `webapp/` – Frontend files
- `NutriScan/analyzer/` – Django analysis application
- `NutriScan_AI.ipynb` – ML development notebook
- `nutriscan_model.joblib` – Trained ML model
- `packaged_foods_india` – Food dataset

## ⚙️ Run Locally

1. Clone the repository:
   ```bash
   git clone YOUR_REPOSITORY_URL
   ```

2. Navigate to the project folder:
   ```bash
   cd "machine learning project/NutriScan"
   ```

3. Install dependencies:
   ```bash
   pip install django python-dotenv pandas numpy scikit-learn
   ```

4. Configure your `.env` file with the required environment variables.

5. Run migrations:
   ```bash
   python manage.py migrate
   ```

6. Start the development server:
   ```bash
   python manage.py runserver
   ```

7. Open `http://127.0.0.1:8000/` in your browser.

## 🎯 Project Objective
To explore how machine learning and web development can be combined to build an accessible food analysis and nutrition-related application.

## 🤝 Feedback & Contributions
This is an ongoing project. Suggestions, code reviews, and improvements are welcome!

