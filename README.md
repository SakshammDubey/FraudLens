# FraudLens
### Agentic Real-Time Financial Fraud Investigation & Risk Intelligence Platform

FraudLens is a machine-learning-powered financial fraud detection and investigation platform designed to identify potentially fraudulent transactions, evaluate financial risk, and support transaction-level investigations through an interactive web dashboard.

The platform integrates machine learning, transaction analytics, REST API services, asynchronous transaction processing, and investigation workflows into a unified system.

---

## 1. Introduction

Financial fraud is an increasingly complex problem for digital payment systems and financial institutions. Large volumes of transactions make manual monitoring difficult, while conventional fraud detection systems may struggle to provide both automated risk assessment and meaningful investigation capabilities.

FraudLens addresses this problem by combining a trained machine learning model with an interactive transaction monitoring and investigation environment.

The application allows users to examine transaction records, evaluate individual transactions, monitor newly submitted transactions, and access risk-related information through a centralized dashboard.

## 2. Problem Statement

Financial transaction systems generate substantial amounts of data, making the identification of suspicious activities challenging.

Traditional manual review processes can be time-consuming and may not scale effectively. Furthermore, identifying a potentially fraudulent transaction is only one part of the process. Analysts also need access to transaction information and investigation capabilities to understand the associated risk.

FraudLens provides an integrated environment that applies machine learning to transaction data and presents the resulting risk information through dedicated application modules.

## 3. Project Objectives

The primary objectives of FraudLens are:

- Develop a machine learning-based financial fraud detection system.
- Estimate the probability of fraudulent transactions.
- Generate interpretable risk scores for transaction assessment.
- Provide an interface for manual transaction evaluation.
- Support asynchronous processing of newly submitted transactions.
- Maintain transaction processing results for monitoring.
- Provide investigation capabilities for suspicious transactions.
- Present transaction and fraud-related information through an interactive dashboard.

## 4. Core Features

### 4.1 Overview Dashboard

The Overview module provides a centralized summary of transaction activity and fraud-related information.

It helps users understand the general state of the system through aggregated statistics, risk indicators, and transaction-related metrics.

### 4.2 Transaction Explorer

The Transactions module provides access to transaction records.

Users can examine available transaction information and explore individual records. This module serves as the primary interface for reviewing transaction-level data.

### 4.3 Investigation Module

The Investigations module supports deeper examination of suspicious transactions.

It provides an investigation-oriented workflow that helps users examine transaction information and understand potential fraud-related signals.

### 4.4 Manual Transaction Evaluation

Manual Evaluation allows users to submit transaction information directly for model inference.

Key characteristics:

- Accepts the detailed 23-feature model input.
- Validates transaction information through the backend.
- Performs synchronous model inference.
- Calculates fraud probability and risk score.
- Classifies the transaction using the configured decision threshold.
- Maintains evaluation history.

The result is returned directly to the application after model evaluation.

### 4.5 Live Transaction Processing

The Live module provides an asynchronous transaction submission workflow.

Users can submit a transaction through the website without waiting for the model inference operation to finish within the initial API request.

The current implementation uses:

- Authenticated FastAPI endpoints.
- FastAPI BackgroundTasks.
- The preloaded fraud detection model.
- SQLite-based result persistence.
- Dashboard polling for processed results.

The Live form currently accepts five transaction fields: transaction amount, product code, card network, card type, and purchaser email domain.

After submission, the backend schedules the transaction for background inference. Once processing completes, the result is stored and becomes available through the Live dashboard.

## 5. System Architecture

The application follows a frontend-backend architecture.

### Frontend

The React application provides the user interface, authentication experience, dashboard navigation, transaction forms, and result visualization.

### Backend

FastAPI provides the REST API layer responsible for request validation, authentication dependencies, transaction evaluation, and communication with the application services.

### Machine Learning Layer

The trained classification pipeline processes transaction features and generates fraud probabilities.

### Storage Layer

SQLite stores the results produced by the local asynchronous Live Processing workflow.

### Live Processing Workflow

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
    Preloaded ML Model
              |
              v
       Risk Assessment
              |
              v
      SQLite Database
              |
              v
      Live Dashboard
```

**Architecture clarification:** The current Live Processing implementation uses local asynchronous execution through FastAPI BackgroundTasks and SQLite. It does not currently publish transactions to Google Cloud Pub/Sub. The existing streaming-related components should not be interpreted as proof that distributed message delivery is active.

## 6. Machine Learning Methodology

FraudLens uses the IEEE-CIS Fraud Detection dataset for its fraud detection model.

The dataset contains transaction-related and identity-related information that can be used to identify patterns associated with fraudulent activity.

The trained model is stored as a serialized machine learning pipeline.

### Model Processing Workflow

1. Receive transaction features.
2. Prepare numerical and categorical input values.
3. Apply preprocessing transformations.
4. Generate fraud probability using the trained classifier.
5. Calculate the risk score.
6. Compare the probability against the configured threshold.
7. Return the classification result.

### Preprocessing

The inspected model pipeline includes:

| Feature type | Preprocessing |
|---|---|
| Numerical | Median imputation |
| Numerical | Standardization |
| Categorical | Most-frequent imputation |
| Categorical | One-hot encoding |

The categorical encoder is configured to handle previously unseen categories.

### Prediction Output

The model produces:

- Fraud probability.
- Risk score expressed as a percentage.
- Fraud or legitimate classification.
- Classification threshold.

The configured decision threshold is 0.50.

## 7. Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend development and ML integration |
| FastAPI | REST API framework |
| React | Frontend development |
| TypeScript | Frontend type safety |
| Vite | Frontend development and build tooling |
| Scikit-learn | Machine learning pipeline |
| Pandas | Data manipulation |
| Joblib | Model serialization and loading |
| SQLite | Local persistence of Live processing results |
| IEEE-CIS | Fraud detection dataset |
| Git | Version control |

## 8. Project Structure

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
├── requirements.txt
└── README.md
```

This is a representative structure containing the principal application components.

## 9. Installation and Setup

### Prerequisites

- Python 3.10 or later.
- Node.js and npm.
- Git.
- A local copy of the project dependencies and trained model artifact.

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/FraudLens.git
cd FraudLens
```

### Step 2: Create a Python Virtual Environment

```bash
python -m venv .venv
```

Activate it in Windows Git Bash:

```bash
source .venv/Scripts/activate
```

### Step 3: Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Start the Backend

From the project root:

```bash
uvicorn api.main:app --reload
```

The FastAPI application will start locally.

### Step 5: Install Frontend Dependencies

Open a second terminal:

```bash
cd dashboard
npm install
```

### Step 6: Start the Frontend

```bash
npm run dev
```

Open the local development URL displayed by Vite.

### Step 7: Verify the Frontend Build

```bash
npm run build
```

## 10. Important Implementation Details

### Manual and Live Processing

The two transaction evaluation modules use different execution workflows.

| Characteristic | Manual Evaluation | Live Processing |
|---|---|---|
| Input features | 23 | 5 |
| Execution | Synchronous | Asynchronous |
| Processing | Direct model inference | Background task |
| Result storage | Manual evaluation history | Streaming SQLite database |
| Result delivery | Immediate API response | Retrieved through Live feed |

Although both modules use the same trained model, their input completeness differs.

The Live form supplies five features, while the model expects 23. Missing features are handled by the model's preprocessing pipeline. Consequently, Live predictions should be interpreted with this limitation in mind.

## 11. Dataset

FraudLens uses the IEEE-CIS Fraud Detection dataset.

Dataset reference:

[IEEE-CIS Fraud Detection — Kaggle](https://www.kaggle.com/competitions/ieee-fraud-detection)

The dataset provides transaction and identity information for developing and evaluating financial fraud detection models.

## 12. Disclaimer

FraudLens is an academic software engineering and machine learning project.

Its predictions represent statistical estimates generated by a trained model. A high risk score does not independently establish that a transaction is fraudulent.

The application is intended for demonstration, research, and educational purposes and should not be treated as a production financial decision-making system without further validation.

---

**FraudLens**

*Turning transaction data into actionable risk intelligence.*
