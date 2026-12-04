# FraudLens

### Agentic Real-Time Financial Fraud Investigation & Risk Intelligence Platform

FraudLens is a machine-learning-powered financial fraud detection and investigation platform designed to identify suspicious transactions, assess financial risk, and support deeper transaction investigations through an interactive dashboard.

It combines machine learning, transaction analytics, asynchronous transaction processing, and investigation workflows into a unified application.

---

## Overview

Financial fraud detection requires more than simply classifying transactions as fraudulent or legitimate. It also requires risk assessment, transaction monitoring, and the ability to investigate suspicious activity.

FraudLens aims to address these requirements through five integrated modules:

- **Overview Dashboard:** Provides an aggregated view of transaction activity and fraud statistics.
- **Transaction Explorer:** Allows users to explore and examine transaction records.
- **Investigation Module:** Supports deeper analysis of suspicious transactions.
- **Manual Evaluation:** Allows users to submit transaction features and receive immediate model predictions.
- **Live Processing:** Accepts newly submitted transactions and processes them asynchronously using the trained fraud detection model.

## Key Features

### 1. Machine Learning-Based Fraud Detection
- Trained on the IEEE-CIS Fraud Detection dataset.
- Generates fraud probabilities and risk scores.
- Classifies transactions as fraudulent or legitimate.
- Uses preprocessing pipelines for numerical and categorical features.

### 2. Manual Transaction Evaluation
- Detailed transaction input with 23 model features.
- Synchronous model inference.
- Immediate fraud probability and risk assessment.
- Maintains manual evaluation history.

### 3. Asynchronous Live Transaction Processing
- Accepts transactions through the web interface.
- Processes transactions using FastAPI background tasks.
- Performs model inference asynchronously.
- Stores processed results in SQLite.
- Displays processed transactions in the Live dashboard.

### 4. Investigation and Risk Intelligence
- Transaction investigation workflows.
- Suspicious transaction analysis.
- Risk-focused transaction exploration.

### 5. Interactive Dashboard
- Centralized fraud monitoring interface.
- Transaction statistics and risk indicators.
- Dedicated modules for evaluation, investigation, and live processing.

---

## System Architecture

### Current Live Processing Architecture

```text
          React Frontend
                |
                v
       Live Transaction Form
                |
                v
        FastAPI REST API
                |
                v
       FastAPI BackgroundTasks
                |
                v
       Fraud Detection Model
                |
                v
          SQLite Database
                |
                v
       Live Dashboard Updates
```

**Note:** The current Live Processing implementation uses FastAPI BackgroundTasks and SQLite. Google Cloud Pub/Sub integration is planned as a future architectural enhancement and is not yet part of the active transaction submission flow.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Language | TypeScript |
| Build Tool | Vite |
| Backend | Python |
| API Framework | FastAPI |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas |
| Model Serialization | Joblib |
| Database | SQLite |
| Dataset | IEEE-CIS Fraud Detection |
| Version Control | Git & GitHub |

---

## Project Structure

```text
FraudLens/
│
├── api/
│   └── main.py
│
├── dashboard/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   └── index.css
│   └── package.json
│
├── ml/
│   └── artifacts/
│       └── fraud_model.joblib
│
├── streaming/
│   ├── api.py
│   ├── publisher.py
│   ├── schemas.py
│   ├── storage.py
│   └── worker.py
│
├── data/
│   └── fraudlens_stream.db
│
└── README.md
```

*The structure above highlights the main project components; additional files and directories may exist.*

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/FraudLens.git
cd FraudLens
```

### 2. Backend Setup

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows Git Bash:

```bash
source .venv/Scripts/activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn api.main:app --reload
```

### 3. Frontend Setup

Open another terminal:

```bash
cd dashboard
npm install
npm run dev
```

Open the local URL provided by Vite.

### 4. Build Verification

From the dashboard directory:

```bash
npm run build
```

---

## Machine Learning

FraudLens uses a trained classification pipeline based on the IEEE-CIS Fraud Detection dataset.

The model performs:

1. Numerical feature imputation.
2. Numerical feature standardization.
3. Categorical feature imputation.
4. Categorical encoding.
5. Fraud probability estimation.
6. Risk score calculation and classification.

The current model expects 23 features.

**Live Processing limitation:** The simplified Live form currently collects five features. The remaining model features are handled through the trained preprocessing pipeline's imputation mechanisms. Predictions from this limited input should not be considered equivalent in reliability to predictions using complete transaction records.

---

## Future Roadmap

FraudLens is under active development. Planned improvements include:

- [ ] Google Cloud Pub/Sub integration.
- [ ] Durable message queuing and independent inference workers.
- [ ] Complete transaction feature collection for Live Processing.
- [ ] Improved prediction calibration and risk assessment.
- [ ] Advanced agentic investigation workflows.
- [ ] Enhanced monitoring and observability.
- [ ] Automated testing and production deployment.

---

## Project Status

**Current development status:** Functional college-project implementation.

The dashboard, manual evaluation workflow, investigation features, and local asynchronous Live Processing flow have been implemented. Distributed streaming and further production-grade improvements remain planned.

---

## Dataset

The project uses the [IEEE-CIS Fraud Detection Dataset](https://www.kaggle.com/competitions/ieee-fraud-detection), which contains transaction and identity information for financial fraud detection research.

Please follow the dataset provider's terms and conditions when using or redistributing the data.

---

## Disclaimer

FraudLens is an academic and development project intended for fraud detection research and demonstration. Model predictions are statistical estimates and should not be treated as definitive proof of fraudulent activity or used as the sole basis for financial decisions.

---

**Built as a Computer Science Engineering project.**

*FraudLens — Turning transaction data into actionable risk intelligence.*
