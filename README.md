# Stock Portfolio Management and Market Analysis

A full-stack web application for managing stock portfolios and exploring market data. The application combines a React frontend with a Django REST Framework backend and uses market data from Yahoo Finance (`yfinance`) to display stock information, historical prices, and analysis results.

Users can create an account, maintain portfolios, search for stocks, view stock details, and run analytical features such as regression-based predictions, time-series forecasting, NIFTY clustering, and gold–silver correlation analysis.

> **Disclaimer:** This project is for educational and informational purposes only. Forecasts and analysis are not financial advice and should not be treated as investment recommendations.

## Features

### User accounts
- User registration and login.
- Token-based authentication using Django REST Framework tokens.
- Protected portfolio and analysis pages.

### Portfolio management
- Create and view personal portfolios.
- Add stocks to a portfolio with quantity, purchase price, and purchase date.
- View portfolio holdings and portfolio-specific stock details.
- Remove stocks from a portfolio.

### Stock market explorer
- Search for stock symbols using live search.
- Retrieve stock profiles and quote information.
- View live stock details and historical price charts.
- Request historical prices for different periods and intervals.

### Market analysis and forecasting
- **Linear Regression:** estimates the next closing price from historical closing-price data.
- **Logistic Regression:** estimates the probability of the next price movement being upward and returns a directional signal.
- **Time-series forecasting:** supports ARIMA and RNN model selections, with 1-day or 7-day forecast horizons.
- **NIFTY clustering:** groups NIFTY market data for exploratory analysis.
- **Gold–silver correlation:** analyses the relationship between gold and silver price data.

Forecasts depend on the availability and quality of historical market data. The backend may return a message when there is insufficient data to run a selected analysis.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, JavaScript |
| Styling and UI | Tailwind CSS, Framer Motion, Lucide React |
| Charts | Chart.js, react-chartjs-2 |
| API communication | Axios |
| Backend | Python, Django, Django REST Framework |
| Authentication | DRF Token Authentication |
| Database | SQLite (configured by default) |
| Market data | yfinance |
| Data analysis / machine learning | NumPy, Pandas, scikit-learn, SciPy, statsmodels, TensorFlow |
| CI workflow | GitHub Actions (dependency installation, Django check, frontend build) |

## Project Structure

```text
new_stock_portfolio_project-main/
├── backend/
│   ├── apps/
│   │   ├── auth/          # Registration, login, logout and user information
│   │   ├── eda/           # NIFTY clustering and metals correlation
│   │   ├── portfolio/     # Portfolio management and prediction endpoints
│   │   └── stocks/        # Stock search, quote and historical data endpoints
│   ├── services/          # Stock data service
│   ├── manage.py
│   ├── requirements.txt
│   └── settings.py
├── frontend/
│   ├── src/
│   │   ├── api/           # Axios client and API functions
│   │   ├── components/    # Shared UI components
│   │   ├── context/       # Authentication context
│   │   └── pages/         # Application pages
│   ├── package.json
│   └── vite.config.js
├── .github/workflows/     # GitHub Actions workflow
└── README.md
```

## Prerequisites

Install the following before setting up the project:

- Python 3.12 or a compatible version supported by the backend dependencies (the backend requirements pin Django 6.0).
- Node.js and npm (Node.js 20 is used in the included GitHub Actions workflow).
- Git (optional, for cloning the repository).

## Installation and Setup

Run the commands from the project root directory.

### 1. Clone the repository

```bash
git clone <git clone https://github.com/Maithili4446/new_stock_portfolio_project.git>
cd new_stock_portfolio_project-main
```

If you already have the project ZIP, extract it and open the extracted project folder in your terminal.

### 2. Set up the backend

Create and activate a virtual environment:

**Windows (PowerShell)**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
python3 -m venv venv
source venv/bin/activate
```

Install the backend dependencies:

```bash
pip install -r backend/requirements.txt
```

Apply database migrations:

```bash
cd backend
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

The backend will be available at:

```text
http://127.0.0.1:8000/
```

Keep this terminal running. Open a second terminal at the project root for the frontend setup.

### 3. Configure and start the frontend

Install frontend dependencies:

```bash
cd frontend
npm install
```

Create a `.env.local` file inside the `frontend/` directory and set the backend API base URL:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173/`). Register an account and sign in to use the protected application pages.

### 4. Create an administrator account (optional)

To access the Django admin site, run this from the `backend/` directory:

```bash
python manage.py createsuperuser
```

Then visit `http://127.0.0.1:8000/admin/` and sign in with the administrator credentials.

## Main Application Pages

| Page | Route | Purpose |
|---|---|---|
| Login | `/login` | Sign in to an account |
| Register | `/register` | Create an account |
| Portfolio | `/portfolio` | View and manage portfolios |
| Portfolio details | `/portfolio/:id` | View an individual portfolio |
| Market Explorer | `/stocks` | Search for stocks and add them to a portfolio |
| Stock details | `/stocks/:id` | View a stock record |
| Live stock details | `/stocks/live/:symbol` | View live quote information and historical chart data |
| Time-series forecast | `/time-series-forecast` | Run ARIMA or RNN forecasts |
| Metals analysis | `/metals` | Explore gold–silver correlation |
| NIFTY clusters | `/nifty-clusters` | Explore NIFTY clustering results |

## API Endpoints

The backend API is served under `/api/`. Most endpoints require token authentication. Registration and login are public.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register/` | Register a user |
| POST | `/api/login/` | Log in and obtain an authentication token |
| POST | `/api/logout/` | Log out the authenticated user |
| GET | `/api/user/` | Retrieve authenticated user information |
| GET, POST | `/api/portfolio/` | List or create portfolios |
| GET, PUT, PATCH, DELETE | `/api/portfolio/{id}/` | Retrieve or update a portfolio, or delete it |
| POST | `/api/portfolio/{id}/add-stock/` | Add a stock holding to a portfolio |
| POST | `/api/portfolio/{id}/remove-stock/` | Remove a stock holding from a portfolio |
| GET | `/api/portfolio/{id}/linear-regression/` | Run linear regression analysis |
| GET | `/api/portfolio/{id}/logistic-regression/` | Run logistic regression analysis |
| POST | `/api/portfolio/{id}/time-series-forecast/` | Run an ARIMA or RNN forecast |
| GET | `/api/stocks/` | List stock records |
| GET | `/api/stocks/search/` | Search stored stocks |
| GET | `/api/stocks/live-search/` | Search live market symbols |
| GET | `/api/stocks/live-detail/` | Retrieve a live quote for a symbol |
| GET | `/api/stocks/historical/` | Retrieve historical price data |
| GET | `/api/eda/metals/correlation/` | Retrieve gold–silver correlation analysis |
| GET | `/api/eda/nifty/clusters/` | Retrieve NIFTY clustering analysis |

For the time-series forecast endpoint, the request body accepts `symbol`, `horizon_days` (1 or 7), and `model_type` (`ARIMA` or `RNN`). The selected stock must belong to the requested portfolio.

## Configuration Notes

- The frontend reads its backend URL from `VITE_API_BASE_URL`. Make sure the value ends with `/api/` because the frontend API functions append endpoint paths to it.
- The backend is configured to use SQLite by default. Django migrations create/update the database schema.
- Market search, quotes, and historical analysis rely on data returned by Yahoo Finance through `yfinance`; availability and response times may vary.
- The included GitHub Actions workflow runs a Django system check and builds the frontend. The package scripts currently do not define an automated test suite or linter.

## Security Before Deployment

The supplied Django settings are development-oriented. Before deploying this application publicly:

- Set `DEBUG = False`.
- Replace the development `SECRET_KEY` with a securely stored environment variable.
- Restrict `ALLOWED_HOSTS` to the domains used by the deployment.
- Configure CORS and CSRF trusted origins for the actual frontend domain.
- Use HTTPS and review authentication, database, static-file, and server configuration.
- Do not commit real credentials, secret keys, or production environment files.

## Disclaimer

This application is a software project for learning, portfolio tracking, and market-data analysis. Historical data and model outputs do not guarantee future performance. Nothing in this project constitutes financial, investment, or trading advice.
