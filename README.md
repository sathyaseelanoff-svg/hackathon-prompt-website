# ARR Finance – Phase 2

A local-first vehicle marketplace and finance platform built with PHP, MySQL, XAMPP and a Python recommendation engine.

## Included modules

1. **AI Vehicle Recommendation** – scores inventory against customer budget, body type, fuel preference, transmission and minimum mileage. Python engine is used when Python is available; PHP fallback is included.
2. **Smart Affordability Checker** – estimates a prudent vehicle budget using take-home income, expenses, existing EMIs, down payment and an illustrative EMI rate.
3. **Total Cost of Ownership (TCO)** – estimates purchase, fuel/charging, insurance, maintenance and depreciation over a selected ownership period.
4. **Used Vehicle Risk Checker** – transparent rule-based screening from age, mileage, accident, service-history and document declarations. It is not a vehicle-history database or mechanical inspection.
5. **EV Savings Calculator** – compares annual petrol and EV energy costs, maintenance assumptions and an estimated payback period.
6. **Dealer Lead Management** – dealer dashboard to view, assign/update status and record follow-ups for customer enquiries.

## Requirements

- XAMPP with Apache and MySQL/MariaDB
- PHP 8.1+ (PDO MySQL extension enabled)
- Python 3.9+ (optional but recommended for AI recommendations)
- Modern browser

## Installation (Windows / XAMPP)

1. Extract `ARR-Finance-Phase2.zip`.
2. Copy the `ARR-Finance-Phase2` folder into `C:\xampp\htdocs\`.
3. Start **Apache** and **MySQL** in XAMPP Control Panel.
4. Open `http://localhost/phpmyadmin`.
5. Import `database/arr_finance.sql`.
   - The script creates the `arr_finance` database, tables, a demo admin, a demo dealer and sample vehicles.
6. Edit `config/config.php` if your MySQL username/password differs from the XAMPP defaults.
7. Open `http://localhost/ARR-Finance-Phase2/`.
8. Sign in with the demo account below and change the password after first login.

### Demo accounts

- Admin: `admin@arrfinance.local` / `Password@123`
- Dealer: `dealer@arrfinance.local` / `Password@123`

The SQL file stores bcrypt password hashes. Change these demo credentials before exposing the app to any network.

## Python recommendation engine

The app attempts to run `ai_engine/recommendation.py` using `python` (Windows) or `python3` (Linux/macOS). If Python is unavailable or execution is disabled by the PHP host, the app automatically uses its PHP scoring fallback.

To test Python manually:

```bash
cd C:\xampp\htdocs\ARR-Finance-Phase2
python ai_engine\recommendation.py --budget 1500000 --fuel Petrol --body Sedan --transmission Automatic --min_mileage 12
```

No third-party Python packages are required.

## Project structure

```text
ARR-Finance-Phase2/
├── index.php
├── login.php
├── logout.php
├── config/config.php
├── includes/auth.php
├── includes/header.php
├── includes/footer.php
├── api/action.php
├── ai_engine/recommendation.py
├── assets/css/style.css
├── assets/js/app.js
├── database/arr_finance.sql
└── README.md
```

## Important limitations and production checklist

- Recommendation scoring is explainable rule-based ranking, not a trained machine-learning model. It can be replaced with a trained model when verified historical preference/transaction data is available.
- Affordability, EMI, ownership cost and EV savings are estimates based on user-entered assumptions. They are not credit approval, lender quotations, tax advice or guaranteed savings.
- Used-vehicle risk screening only evaluates submitted declarations. It does not query government, insurer, OEM, accident or service databases and cannot certify a vehicle's condition.
- Use verified vehicle records and authorized integrations for RC, insurance, service and accident checks.
- Before production: enforce HTTPS, configure secure cookies, rotate secrets, disable public error display, add CSRF protection and rate limiting, validate uploads, add audit logs, test backups, and obtain legal/privacy review.
- The sample inventory and demo users are illustrative. Replace them before launch.
