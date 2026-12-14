# LaptopHub - Smart Laptop Inventory & Business Intelligence Platform

> **An integrated retail platform combining Data Science, Next-Gen AI, and Full-Stack Development to manage laptop inventory, generate product content, and support data-driven pricing decisions.**

**ASAH 2026 Capstone Project**  
**Learning Paths:** Data Science · Next-Gen AI · AI Full-Stack Development  
**Project type:** Web application / MVP prototype

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Business Problem](#2-business-problem)
- [3. Project Objectives](#3-project-objectives)
- [4. Key Features](#4-key-features)
- [5. System Architecture](#5-system-architecture)
- [6. Technology Stack](#6-technology-stack)
- [7. Machine Learning Price Prediction](#7-machine-learning-price-prediction)
- [8. LaptopHub AI Assistant and Generative AI](#8-laptophub-ai-assistant-and-generative-ai)
- [9. Data Science and Business Intelligence](#9-data-science-and-business-intelligence)
- [10. Authentication, Roles, and Security](#10-authentication-roles-and-security)
- [11. Database Design](#11-database-design)
- [12. Project Structure](#12-project-structure)
- [13. Requirements](#13-requirements)
- [14. Installation and Local Development](#14-installation-and-local-development)
- [15. Production Deployment on Ubuntu Server](#15-production-deployment-on-ubuntu-server)
- [16. Environment Configuration](#16-environment-configuration)
- [17. API Overview](#17-api-overview)
- [18. WhatsApp Customer Contact](#18-whatsapp-customer-contact)
- [19. Value Proposition and Competitive Advantages](#19-value-proposition-and-competitive-advantages)
- [20. Testing and Validation](#20-testing-and-validation)
- [21. Limitations and Responsible Use](#21-limitations-and-responsible-use)
- [22. Development Change Log](#22-development-change-log)
- [23. Future Development](#23-future-development)
- [24. Team and Learning Path Integration](#24-team-and-learning-path-integration)

---

## 1. Project Overview

LaptopHub is a web-based smart laptop inventory and business intelligence platform developed as an ASAH 2026 Capstone Project. The application brings together three learning paths-**Data Science, Next-Gen AI, and AI Full-Stack Development**-in a single solution for laptop retail operations.

The platform provides a centralized laptop catalog and inventory workspace, business intelligence summaries, a machine-learning price estimation feature, AI-assisted product description generation, and a conversational assistant for product discovery. It also includes account and role management for internal users and a WhatsApp contact shortcut for public visitors.

LaptopHub is developed as an **MVP/prototype** to demonstrate an integrated business solution. It is not an online marketplace or payment platform.

## 2. Business Problem

Laptop retail operations rely on accurate and accessible product information: brand, model, processor, RAM, storage, graphics, screen size, condition, price, and stock availability. When this information is scattered across files or communication channels, staff may need additional effort to locate specifications, confirm availability, explain product differences, and prepare product descriptions.

LaptopHub addresses these operational needs by providing:

- A centralized product catalog and inventory data source.
- A dashboard for understanding the current inventory snapshot.
- A price prediction experiment to provide an additional pricing reference.
- Generative AI support for preparing product descriptions.
- A product-focused assistant that can answer catalog, stock, specification, comparison, and recommendation questions.

## 3. Project Objectives

1. Centralize laptop product and inventory information in a web application.
2. Make product discovery and inventory monitoring easier for internal users and visitors.
3. Turn inventory data into business summaries and visual insights.
4. Explore supervised machine learning for laptop price estimation from product specifications.
5. Use Generative AI to assist product-content preparation and conversational product discovery.
6. Apply role-based access control to protect administrative operations.
7. Provide a direct customer contact channel through WhatsApp.

## 4. Key Features

### 4.1 Public Home and Product Catalog

- Public landing page and product catalog.
- Product detail view with specifications, condition, price, stock, and product image when available.
- Public visitors can browse the catalog without signing in.
- Dashboard navigation is hidden from users who are not logged in.

### 4.2 Inventory Management

- Create, read, update, and delete product records (administrative access).
- Maintain SKU, brand, model, processor, RAM, storage, GPU, screen size, condition, price, stock, and description.
- Upload and remove product images.
- Store image binary data and MIME metadata in MariaDB/MySQL.
- Validate product fields and unique SKU values.

### 4.3 Business Intelligence Dashboard

The dashboard summarizes the current product catalog and inventory snapshot. Depending on available product records, it can present:

- Product count and inventory value indication.
- Product distribution by brand and condition.
- Price-band summaries.
- Stock status and low/out-of-stock indicators.
- Highest-value products and concise operational insights.

**Important:** the inventory value is an indicative calculation based on current product price multiplied by stock. It is not an accounting statement, revenue report, or transaction-based sales report.

### 4.4 Machine Learning Price Prediction

- Accept laptop specifications as input.
- Extract relevant attributes from a natural-language request in the assistant flow.
- Send normalized features to the Python prediction service.
- Return an estimated price in Indonesian Rupiah (IDR), together with the model identity and evaluation metadata.
- The API schema permits optional specification fields; actual inference still depends on the trained preprocessing pipeline's ability to handle missing values.

### 4.5 Generative AI Product Description

- Generate a draft product title and description from structured laptop specifications.
- Return product highlights and suggested target users where supported by the generation service.
- Use contextual data artifacts to enrich product content.
- Keep generated text editable and subject to human review before publication.

### 4.6 LaptopHub AI Assistant / Chatbot

The assistant is designed around the laptop retail domain and can support:

- Product and catalog discovery.
- Questions about laptop specifications.
- Stock availability questions based on current database records.
- Product comparisons and recommendations.
- Price-related questions and price estimation requests routed to the ML prediction endpoint when detected.
- Polite redirection for unrelated topics outside the assistant's intended scope.

The Node.js backend includes deterministic handling for several intents (including stock, specification, comparison, recommendation, and price prediction) and can use an external language-model provider for other conversational responses when configured. A local catalog-oriented fallback is available in the backend for supported query patterns when the provider key is not configured.

### 4.7 User and Role Management

- User registration creates a `teknisi` account; public registration cannot assign the Administrator role.
- Administrator can create and manage technician accounts.
- Administrator can promote a technician to Administrator.
- An account with the Administrator role is protected from being demoted to Technician through the role-management endpoint.
- Administrator can change technician passwords through the user-management feature.
- Administrator account passwords are protected from being changed through the user-management password endpoint.
- Administrator accounts cannot be deleted through the user-management endpoint.
- Current role is resolved from the database for protected requests.

### 4.8 WhatsApp Floating Contact

A floating WhatsApp shortcut is displayed on the public home page. It opens a WhatsApp conversation with **081250119919** and pre-fills the message:

> Halo, saya ingin tanya-tanya laptop

### 4.9 AI History

AI request/response history can be persisted in the `ai_history` table with user reference (when available), interaction type, prompt, response, model, and timestamp.

## 5. System Architecture

```text
Public / Authenticated Browser
        |
        | React UI + Axios HTTP requests
        v
Vite-built Frontend (dist/)
        |
        v
Node.js + Express REST API  ----------------------+
        |                                           |
        | SQL queries                                | HTTP + shared service key
        v                                           v
MariaDB / MySQL                              Python FastAPI GenAI Service
        |                                           |
        |                                           +-- Product description generation
        +-- users                                   +-- AI assistant endpoint
        +-- products                                +-- ML price prediction endpoint
        +-- product_images                          +-- model artifact / metadata
        +-- ai_history

Data Science workflow (notebook / scripts)
        |
        +-- CSV cleaning and transformation
        +-- EDA and business insights
        +-- regression experiment and model evaluation
        +-- cleaned datasets and analysis artifacts
```

### Architecture Notes

- React and Vite provide the browser interface and production build.
- Express exposes the `/api/v1` application API and serves the built frontend from `dist/` in production.
- MariaDB/MySQL is the operational source of truth for product catalog, inventory, users, product images, and AI history.
- FastAPI hosts the Python GenAI and Machine Learning endpoints.
- The trained price model is loaded from `genai-service/app/models/best_price_model.joblib`; its evaluation metadata is stored alongside it.
- The Data Science notebook and scripts support analysis and model development. The operational dashboard reads current catalog data from the application database rather than treating static CSV files as live inventory.

## 6. Technology Stack

| Technology | Role in LaptopHub |
|---|---|
| **HTML5** | Semantic structure for the web interface. |
| **CSS3** | Layout, responsive styling, visual design, and floating contact button. |
| **JavaScript (ES Modules)** | Frontend and backend application logic. |
| **React 18** | Component-based frontend interface and interactive views. |
| **Vite 6** | Frontend development server and production bundler. |
| **Bootstrap 5** | UI styling utilities and responsive layout support. |
| **Lucide React** | Consistent interface icons. |
| **Recharts** | Data visualization components and charts. |
| **Axios** | HTTP communication from frontend to backend/API services. |
| **Node.js** | JavaScript runtime for backend services. |
| **Express 4** | REST API routing, middleware, authentication, and static frontend serving. |
| **Zod** | Runtime validation for incoming backend request data. |
| **MariaDB / MySQL** | Relational database for users, products, images, and AI history. |
| **mysql2** | Node.js database driver and connection pool. |
| **bcryptjs** | Password hashing and verification. |
| **JSON Web Token (JWT)** | Stateless authentication token for protected API requests. |
| **Multer** | Multipart file handling for product image uploads. |
| **Python 3** | Data Science workflow and AI/ML service implementation. |
| **FastAPI** | Python API framework for AI assistant, product description, health, and price prediction endpoints. |
| **Uvicorn** | ASGI server for running FastAPI. |
| **Pydantic** | Request schema validation and data contracts in the Python service. |
| **pandas** | Tabular data loading, cleaning, transformation, and feature preparation. |
| **NumPy** | Numerical computing dependency used by the data/model stack. |
| **scikit-learn** | Preprocessing pipelines, regression estimators, and evaluation metrics. |
| **joblib** | Loading the serialized trained ML pipeline. |
| **Matplotlib** | Static visualizations in the Data Science workflow. |
| **httpx** | Asynchronous HTTP requests from FastAPI to an external AI provider. |
| **python-dotenv** | Loading environment configuration for the Python service. |
| **OpenAI API (optional/configured provider)** | Language-model capability for conversational and generative AI flows when configured. |
| **PM2 (deployment option)** | Process management and restart support for Node.js services. |
| **Nginx (deployment option)** | Reverse proxy and HTTPS termination in a typical Ubuntu deployment. |
| **Ubuntu Server** | Linux server environment for hosting the application services. |
| **Git / GitHub** | Source control and collaborative development workflow. |
| **Postman / curl** | API testing and endpoint verification. |

> Dependency versions and scripts should be confirmed from `package.json`, `package-lock.json`, and `genai-service/requirements.txt`. Deployment tools such as Nginx and PM2 are infrastructure choices and are not bundled as application dependencies.

## 7. Machine Learning Price Prediction

### 7.1 Problem Type

The price prediction task is a **supervised regression problem**. The target variable is `price`, a continuous numeric value expressed in Indonesian Rupiah. The model estimates a laptop price from product attributes rather than assigning a categorical class.

### 7.2 Input Features

The trained model metadata identifies the following 11 features:

| Feature | Description |
|---|---|
| `brand` | Laptop brand. |
| `processor` | Processor description/family. |
| `ram_gb` | RAM capacity in GB. |
| `storage_gb` | Storage capacity in GB. |
| `storage_type` | Storage type, such as SSD or HDD. |
| `gpu` | Graphics processor information. |
| `screen_inches` | Screen size in inches. |
| `condition` | Product condition, such as Baru or Bekas. |
| `category` | Product category. |
| `target_usage` | Intended usage category. |
| `year` | Product year. |

The inference endpoint accepts these fields as optional values. The prediction service constructs a row in the same feature order recorded in model metadata and passes it to the serialized pipeline. Missing-value behavior therefore depends on the preprocessing steps embedded in the saved model. The application must not silently invent unknown product facts or treat a generated estimate as a confirmed market price.

### 7.3 Training and Preprocessing (Data Science Notebook)

The documented notebook experiment uses:

- 1,574 rows for modeling after rows with missing target price are removed.
- 80% training and 20% testing split.
- `random_state=42`.
- 1,259 training rows and 315 testing rows.
- Numeric preprocessing: median imputation followed by `StandardScaler`.
- Categorical preprocessing: most-frequent imputation followed by `OneHotEncoder(handle_unknown="ignore")`.
- `ColumnTransformer` and `Pipeline` to keep preprocessing and model inference consistent and avoid fitting preprocessing on test data.

### 7.4 Models Compared

**Linear Regression**

A linear regression baseline that models the relationship between the input features and laptop price.

**Random Forest Regression**

An ensemble regression model configured in the notebook with:

```python
RandomForestRegressor(
    n_estimators=300,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1
)
```

### 7.5 Evaluation Results

The saved comparison artifact reports the following test-set metrics:

| Model | MAE | RMSE | R² |
|---|---:|---:|---:|
| **Linear Regression** | **Rp265,186.14** | **Rp327,509.96** | **0.8554** |
| Random Forest Regression | Rp343,487.98 | Rp437,706.91 | 0.7417 |

**Selected model: Linear Regression**, because it achieved lower MAE and RMSE and higher R² than Random Forest Regression on the recorded test split.

Interpretation:

- **MAE Rp265,186.14:** the mean absolute difference between predicted and actual prices on the test set was about Rp265 thousand.
- **RMSE Rp327,509.96:** the root mean squared prediction error was about Rp327.5 thousand; larger errors have a stronger effect on this metric.
- **R² 0.8554:** the model explained approximately 85.54% of the variation in target prices in this test evaluation. This is **not classification accuracy**.

The experiment documentation does not report a hyperparameter search or a before/after tuning comparison. The metrics above should therefore be presented as the recorded model comparison, not as evidence of completed hyperparameter optimization.

### 7.6 Inference Flow

1. User asks for an estimated laptop price, either through the assistant or a supported prediction request.
2. Node.js identifies the price-estimation intent and extracts available specifications.
3. The backend sends the feature payload to `POST /api/v1/predict-price` on FastAPI with the configured service key.
4. FastAPI loads `best_price_model.joblib`, aligns the input with model metadata, and calls `model.predict()`.
5. The service returns `predicted_price`, currency, model name, and stored evaluation metrics.
6. The application formats the estimated price in IDR and explains that it is an estimate, not a guaranteed selling price.

### 7.7 Important Limitations

- Model performance is measured on the recorded test split and may differ on new market data.
- Laptop prices change over time and depend on condition, warranty, accessories, location, and market demand.
- The dataset and training split may not represent every laptop segment equally.
- Missing input fields should be handled by the model pipeline's imputation behavior; verify the packaged pipeline when changing model artifacts.
- Predictions should support human judgment, not replace market-price verification.

## 8. LaptopHub AI Assistant and Generative AI

### 8.1 Conversational Assistant

The assistant receives the user's question and queries current product information from MariaDB. The backend includes intent-specific paths for stock lookup, specification display, product comparison, recommendation, and price prediction. Other in-scope questions can be sent to the configured language-model provider with catalog context.

The assistant is instructed to:

- Respond in Indonesian.
- Stay focused on laptop products, specifications, pricing, stock, recommendations, and related retail questions.
- Use database product data as the source of truth for current stock and catalog information.
- Avoid inventing product specifications, prices, stock, or completed transactions.
- State when information is unavailable or insufficient.
- Decline unrelated questions politely.

### 8.2 Price Prediction Through Chat

Price-related natural-language questions can be detected and routed to the ML prediction endpoint. For example:

```text
Saya ingin mengetahui estimasi harga laptop Asus Intel Celeron,
RAM 2 GB, SSD 128 GB, layar 11.6 inci.
```

The feature extractor attempts to obtain the supported attributes. The backend sends optional fields to FastAPI; missing values are not automatically replaced with fabricated facts. Whether a sparse request can be scored successfully depends on the preprocessing pipeline contained in the deployed model artifact.

### 8.3 Generative AI Product Description

The product description service receives structured product information and contextual data, then asks the configured provider to generate a draft. The service supports provider selection configured for OpenAI or Gemini in its request schema/configuration. API keys must remain on the server and must never be exposed in frontend code or public repositories.

### 8.4 Provider Configuration

- Node.js conversational provider configuration uses `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `OPENAI_MODEL`.
- FastAPI assistant configuration uses `OPENAI_API_KEY` and `OPENAI_MODEL`.
- FastAPI product generation can be configured with provider credentials, including OpenAI or Gemini settings.
- Internal Node.js-to-FastAPI requests can be protected with `GENAI_SERVICE_API_KEY`.

External provider usage may incur cost and is subject to provider quotas, availability, and terms.

## 9. Data Science and Business Intelligence

The Data Science work includes data understanding, data cleaning and transformation, exploratory data analysis, business insight generation, and a regression experiment.

### 9.1 Data Sources

The documented analysis uses:

- `inventory.csv` - laptop inventory master data.
- `transactions.csv` - transaction records used for sales-related analysis.

### 9.2 Analysis Questions

The notebook investigates:

1. Which laptop brand has the highest total stock?
2. What are the descriptive statistics of laptop prices?
3. Which laptop specification has the highest number of units sold?
4. How is stock distributed by laptop condition?
5. Which brand has the lowest total stock?
6. What is the relationship between RAM capacity and laptop price?

### 9.3 Recorded Dataset and Findings

The project analysis records 2,310 inventory rows with 18 columns and 2,310 transaction rows with 13 columns in the referenced analysis artifacts. Example reported findings include Lenovo as the highest-stock brand (284 units), Apple as the lowest-stock brand (114 units), and a mean inventory price of approximately Rp3,914,752 with a median of Rp3,850,000. These are dataset-specific findings and should be refreshed when the source data changes.

The analysis also records a Pearson correlation of approximately 0.477 and Spearman correlation of approximately 0.426 between RAM capacity and price. Correlation indicates association in the analyzed data; it does not establish causation.

### 9.4 Data Science Artifacts

- Cleaned inventory and transaction CSV outputs.
- Data dictionary and data quality audit.
- Descriptive statistics and correlation summaries.
- Brand and condition distribution outputs.
- Business recommendations and summary artifacts.
- Regression model comparison and serialized inference model.

## 10. Authentication, Roles, and Security

### 10.1 Roles

| Capability | Guest | Teknisi | Administrator |
|---|:---:|:---:|:---:|
| Browse public catalog | Yes | Yes | Yes |
| View public product details | Yes | Yes | Yes |
| Access protected dashboard/workspace | No | Yes, subject to UI permissions | Yes |
| View technician stock summary | No | Yes | No, unless separately enabled |
| Create/update/delete products | No | No | Yes |
| Upload/delete product images | No | No | Yes |
| Manage user accounts | No | No | Yes |
| Promote Teknisi to Administrator | No | No | Yes |
| Change Teknisi password through user management | No | No | Yes |
| Change Administrator password through user-management endpoint | No | No | Blocked |

### 10.2 Security Controls

- Passwords are hashed using `bcryptjs` before storage.
- JWT is used for authenticated API requests; the configured token lifetime is 12 hours.
- Protected endpoints verify the current user and role against database-backed user information.
- Public registration always creates a `teknisi` account.
- Administrative product and user-management endpoints require the Administrator role.
- Administrator role demotion is rejected by the backend.
- Administrator password changes through the user-management endpoint are rejected by the backend.
- Administrator account deletion through the user-management endpoint is rejected.
- Product image upload accepts JPG, PNG, and WebP with a 5 MB limit in the documented architecture.
- API keys and database credentials belong in environment files, not source code.

**Operational security note:** the Administrator password protection described here applies to the user-management endpoint. Secure account recovery, credential rotation, and emergency access should be handled through a separate controlled server-side procedure.

## 11. Database Design

The schema is defined in `database/schema.sql` and can also be initialized by the backend.

| Table | Purpose | Key data |
|---|---|---|
| `users` | Application accounts and roles | name, email, password_hash, role, created_at |
| `products` | Product catalog and inventory | SKU, brand, model, specifications, condition, price, stock, description |
| `product_images` | Uploaded product image binary and metadata | product_id, image_data, mime_type, file_name |
| `ai_history` | AI request and response history | user_id, kind, prompt, response, model, created_at |

`products` is the shared source of truth for the live catalog and inventory analytics. Product SKU values are unique. Product images are stored in MariaDB/MySQL and related to products through a foreign key.

## 12. Project Structure

```text
laptophub/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .env.example
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx
│   └── styles.css
├── server/
│   ├── index.js
│   └── db.js
├── database/
│   └── schema.sql
├── genai-service/
│   ├── .env.example
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── api/routes/
│   │   ├── core/
│   │   ├── models/
│   │   ├── preprocessing/
│   │   ├── schemas/
│   │   └── services/
│   ├── data/
│   ├── docs/
│   ├── evaluation/
│   └── tests/
├── data-science/
│   ├── README_LaptopHub.md
│   ├── analyze_inventory.py
│   ├── evaluate_genai.py
│   ├── requirements.txt
│   ├── inventory_sample.csv
│   ├── assets/
│   └── outputs/
└── docs/
    ├── ARCHITECTURE.md
    └── TEST-PLAN.md
```

## 13. Requirements

### Application

- Node.js compatible with the project's Vite 6 and Express dependencies (use a currently supported LTS release).
- npm.
- MariaDB or MySQL compatible with the `mysql2` driver.
- Python 3.10+ recommended for the FastAPI service and ML dependencies.
- pip and Python virtual environment support.

### Optional / Production Infrastructure

- Ubuntu Server for Linux hosting.
- Nginx as a reverse proxy and TLS endpoint.
- PM2 or systemd for process supervision.
- A valid AI provider API key for external LLM generation and chat capabilities.

## 14. Installation and Local Development

### 14.1 Get the Source Code

```bash
git clone <YOUR_REPOSITORY_URL> laptophub
cd laptophub
```

Or extract the supplied project archive and enter the project root.

### 14.2 Configure MariaDB/MySQL

Create the database and tables:

```bash
mysql -u root -p < database/schema.sql
```

Alternatively, the Node.js backend initializes the required tables when it starts. The first Administrator account is created only when the `users` table is empty and valid `ADMIN_EMAIL` and `ADMIN_PASSWORD` values are configured.

### 14.3 Configure Node.js Environment

```bash
cp .env.example .env
nano .env
```

Set the database credentials, a strong JWT secret, initial Administrator credentials, and service configuration. Never commit `.env` to Git.

### 14.4 Install Node.js Dependencies

```bash
npm ci
```

### 14.5 Configure the FastAPI GenAI Service

```bash
cd genai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
nano .env
```

Set `GENAI_SERVICE_API_KEY` to the same shared value configured in the Node.js `.env`. Add provider API keys only if the corresponding external provider features will be used.

Run FastAPI locally:

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

API documentation is available at `http://127.0.0.1:8000/docs` while the service is running.

### 14.6 Start the React and Express Development Servers

Open a second terminal at the project root:

```bash
npm run dev
```

The Vite frontend is typically available at `http://localhost:5173`, while Express listens on the configured `PORT` (default `4000`). Check terminal output for the actual addresses and ensure the CORS configuration matches the frontend origin.

### 14.7 Build the Frontend

```bash
npm run build
```

The production frontend is generated in `dist/`. Express serves this directory when running in production mode.

### 14.8 Start the Node.js Backend in Production Mode

```bash
npm start
```

For local development, `npm run dev` starts Vite and the Node.js watch process together. The Python FastAPI service is started separately.

## 15. Production Deployment on Ubuntu Server

The following is a deployment outline. Adapt paths, service names, ports, firewall rules, and Nginx configuration to the actual server.

### 15.1 Install Runtime and Database

Install a supported Node.js LTS release, npm, Python 3 with venv/pip, MariaDB/MySQL, and Nginx if it is used as the reverse proxy. Secure the database and create a dedicated application database/user rather than using the database root account for normal application runtime.

### 15.2 Upload and Prepare the Project

```bash
sudo mkdir -p /var/www/laptophub
sudo chown -R "$USER":"$USER" /var/www/laptophub
# Upload/extract the project into /var/www/laptophub
cd /var/www/laptophub
```

Preserve production `.env` files and persistent data during source updates. Do not overwrite secrets with example values.

### 15.3 Install and Build the Frontend

```bash
npm ci
npm run build
```

### 15.4 Install Python Service Dependencies

```bash
cd genai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 15.5 Run Services Under a Process Manager

Example Node.js process with PM2:

```bash
cd /var/www/laptophub
pm2 start server/index.js --name laptophub
pm2 save
pm2 startup
```

Follow the startup command printed by PM2. Run FastAPI as a separate managed process (systemd is recommended for a persistent Python service) using the project's virtual environment, for example:

```bash
/var/www/laptophub/genai-service/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Run this command with `genai-service` as the working directory. Do not expose the internal FastAPI port publicly unless there is a specific secured requirement.

### 15.6 Reverse Proxy and HTTPS

Configure Nginx to proxy public HTTPS traffic to the Express application port (default `4000`). Keep FastAPI bound to localhost when it is only called by Node.js. Configure TLS certificates, request size limits, and appropriate security headers.

### 15.7 Updating an Existing Deployment

Back up the application directory and database first. Then update source files while preserving `.env`, uploaded/persistent data, and any locally managed files. Run:

```bash
npm ci
npm run build
pm2 restart laptophub --update-env
```

Restart the FastAPI service separately if its Python source, dependencies, model, or configuration changed. Check logs and endpoints after deployment:

```bash
pm2 status
pm2 logs laptophub
curl http://127.0.0.1:4000/api/health
curl http://127.0.0.1:8000/api/v1/health
```

The health endpoint path and port should match the active deployment configuration.

## 16. Environment Configuration

### 16.1 Node.js `.env`

Start from `.env.example`. Important variables include:

| Variable | Purpose |
|---|---|
| `PORT` | Express listening port (default 4000). |
| `JWT_SECRET` | Secret used to sign and verify JWTs. Use a long random value. |
| `DB_HOST`, `DB_PORT` | MariaDB/MySQL host and port. |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Database credentials and database name. |
| `DB_CONNECTION_LIMIT` | Database connection pool limit. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Initial Administrator identity, used only when the users table is empty. |
| `OPENAI_API_KEY` | Optional provider key for Node.js conversational/generation flow. |
| `OPENAI_BASE_URL`, `OPENAI_MODEL` | Provider endpoint and model name. |
| `CORS_ORIGIN` | Allowed browser origin. |
| `GENAI_BASE_URL` | Internal FastAPI base URL. |
| `GENAI_SERVICE_API_KEY` | Shared secret between Node.js and FastAPI. |
| `GENAI_PROVIDER` | Default product-generation provider. |

### 16.2 FastAPI `genai-service/.env`

| Variable | Purpose |
|---|---|
| `GENAI_SERVICE_API_KEY` | Shared internal service key. |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | OpenAI configuration for assistant/provider usage. |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Gemini configuration for supported generation provider. |
| `DATA_DIR` | Directory containing Data Science context artifacts. |
| `AI_TIMEOUT_SECONDS` | External provider request timeout. |
| `CORS_ORIGINS` | Allowed origins for the FastAPI service. |

Do not paste actual secrets into README, issue trackers, screenshots, or source control.

## 17. API Overview

### Node.js Express API

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Express health check. |
| `POST` | `/api/v1/auth/register` | Public | Register a Technician account. |
| `POST` | `/api/v1/auth/login` | Public | Authenticate and obtain JWT. |
| `GET` | `/api/v1/auth/me` | Authenticated | Read current account information. |
| `GET` | `/api/v1/products` | Public | List catalog products. |
| `GET` | `/api/v1/products/:id` | Public | Read product detail. |
| `POST` | `/api/v1/products` | Administrator | Create product. |
| `PUT` | `/api/v1/products/:id` | Administrator | Update product. |
| `DELETE` | `/api/v1/products/:id` | Administrator | Delete product. |
| `GET` | `/api/v1/products/:id/image` | Public | Retrieve product image. |
| `POST` | `/api/v1/products/:id/image` | Administrator | Upload product image. |
| `DELETE` | `/api/v1/products/:id/image` | Administrator | Delete product image. |
| `GET` | `/api/v1/analytics` | Public | Read inventory analytics. |
| `GET` | `/api/v1/users` | Administrator | List users. |
| `POST` | `/api/v1/users` | Administrator | Create Technician account. |
| `PATCH` | `/api/v1/users/:id/role` | Administrator | Update role subject to Administrator protections. |
| `PATCH` | `/api/v1/users/:id/password` | Administrator | Change Technician password; Administrator target is blocked. |
| `DELETE` | `/api/v1/users/:id` | Administrator | Delete Technician account; Administrator target is blocked. |
| `POST` | `/api/v1/ai/description` | Administrator | Generate product description. |
| `POST` | `/api/v1/ai/chat` | Public/optional auth | Ask the LaptopHub assistant. |
| `GET` | `/api/v1/ai/history` | Authenticated | Read AI history. |
| `GET` | `/api/v1/technician/stock` | Technician | Read technician stock summary. |

### FastAPI GenAI Service

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Service information and documentation path. |
| `GET` | `/api/v1/health` | GenAI service health check. |
| `POST` | `/api/v1/generate-description` | Generate product description. |
| `POST` | `/api/v1/assistant/chat` | GenAI assistant endpoint. |
| `POST` | `/api/v1/predict-price` | Predict laptop price using the saved regression pipeline. |
| `GET` | `/docs` | Interactive OpenAPI documentation. |

Protected internal FastAPI endpoints may require the `X-GenAI-Key` header when `GENAI_SERVICE_API_KEY` is configured.

## 18. WhatsApp Customer Contact

The floating WhatsApp button on the home page opens:

```text
https://wa.me/6281250119919?text=Halo%2C%20saya%20ingin%20tanya-tanya%20laptop
```

Displayed contact number: `081250119919`  
Pre-filled message: `Halo, saya ingin tanya-tanya laptop`

The shortcut opens WhatsApp; it does not send a message automatically. The visitor must confirm and send the message in WhatsApp.

## 19. Value Proposition and Competitive Advantages

### 19.1 One Connected Workflow

LaptopHub combines operational catalog management, business intelligence, predictive analytics, and AI-assisted content in one application instead of treating them as isolated demonstrations.

### 19.2 Data-Driven Pricing Support

The regression model provides an additional quantitative reference for laptop pricing based on multiple specifications. This can support, but does not replace, market research and human pricing decisions.

### 19.3 Faster Product Content Preparation

Generative AI helps prepare structured product descriptions from specifications, reducing repetitive drafting work while retaining human review.

### 19.4 Conversational Product Discovery

Users can ask product-oriented questions in natural language. The backend combines catalog context, deterministic query handling, and configured LLM capability for a more accessible product discovery experience.

### 19.5 Live Operational Data

MariaDB/MySQL serves as the source of truth for the live product catalog and stock. This separates current operational information from static analysis artifacts.

### 19.6 Role-Based Operational Control

Administrative actions are protected by backend authentication and role checks. Technician access is more limited, while Administrator account protections reduce the risk of accidental privilege changes through the user-management interface.

### 19.7 Accessible Customer Contact

The WhatsApp shortcut creates a direct contact path from the public home page, reducing friction for visitors who need further product information.

## 20. Testing and Validation

A test plan is available at `docs/TEST-PLAN.md`. At minimum, validate the following before production release:

### Authentication and Authorization

- Public registration always creates `teknisi`, even if a client submits another role.
- Invalid login is rejected.
- Protected endpoints reject missing or invalid JWTs.
- Technician cannot create, update, or delete products.
- Administrator can manage permitted user and product operations.
- Administrator role cannot be demoted through the role endpoint.
- Administrator account cannot be deleted through user management.
- Administrator password change through user-management endpoint is rejected, including direct API requests.
- Technician password change works as intended.

### Product and Inventory

- Create, update, and delete product records as Administrator.
- Verify SKU uniqueness and field validation.
- Upload supported image types and reject unsupported/oversized files.
- Confirm public catalog and analytics reflect database changes.

### AI and Machine Learning

- Generate a product description from valid product specifications.
- Ask catalog, stock, specification, comparison, and recommendation questions.
- Test price estimation with complete specifications.
- Test price estimation with some omitted attributes and inspect the actual payload and model response.
- Confirm model output is formatted as IDR and marked as an estimate.
- Test unavailable provider/API scenarios and verify user-facing error handling.

### Frontend and Deployment

- Run `npm run build` successfully.
- Test guest navigation and confirm Dashboard is not shown before login.
- Confirm authorized Dashboard access after login.
- Test WhatsApp button on desktop and mobile.
- Restart services and verify persistent data remains available.
- Inspect Node.js, FastAPI, and Nginx logs after deployment.

## 21. Limitations and Responsible Use

- LaptopHub is an MVP/prototype and should undergo further security, usability, and performance testing before production use at scale.
- Price estimates are model outputs, not guaranteed market prices or binding quotations.
- Model quality depends on training data coverage, data quality, and market changes.
- AI-generated descriptions may contain inaccuracies; staff should verify every specification and claim before publishing.
- Chatbot responses can be incomplete or incorrect. Database-backed facts should take precedence over generated text.
- External AI features require valid provider credentials, network access, quota, and billing availability.
- The BI dashboard reflects the current product snapshot; it should not be interpreted as a full accounting or sales-performance system unless transaction reporting is explicitly implemented.
- The application does not implement online checkout, payment processing, or marketplace order fulfillment as part of this MVP scope.

## 22. Development Change Log

| Stage | Change | Summary |
|---|---|---|
| Initial platform | Catalog and inventory | Established product catalog, product CRUD, database integration, and inventory views. |
| Analytics | Business Intelligence | Added inventory summaries, distributions, price bands, stock indicators, and business insights. |
| Generative AI | Product description | Added AI-assisted product title/description generation from laptop specifications. |
| Machine Learning | Price prediction | Added regression model artifact and FastAPI inference endpoint. |
| Assistant | Chatbot and catalog intents | Added product-oriented assistant handling catalog, stock, specifications, comparison, recommendation, and price-estimation intents. |
| Prediction robustness | Optional specification handling | Updated request schema and backend extraction flow to accept incomplete specification payloads; inference success depends on model preprocessing support. |
| Access control | Guest Dashboard visibility | Hid Dashboard navigation for users who are not logged in; backend authorization remains the actual security boundary. |
| User management | Password management | Added password-management workflow for Technician accounts. |
| Administrator protection | Protected role and credentials | Blocked Administrator demotion, deletion, and password changes through user-management endpoints. |
| Customer contact | WhatsApp floating button | Added a home-page WhatsApp shortcut with a pre-filled customer inquiry message. |

## 23. Future Development

Potential next steps include:

- Add automated model evaluation and monitoring against newer market data.
- Add model versioning and a reproducible model-training pipeline.
- Improve missing-feature handling and expose confidence/limitations of price estimates where statistically justified.
- Add structured audit logs for role, password, product, and inventory changes.
- Add secure Administrator credential recovery and controlled rotation workflows.
- Add automated integration tests for Node.js, FastAPI, database, and role protections.
- Add pagination, filtering, and search optimization for larger catalogs.
- Add transaction-based sales analytics if reliable transaction data becomes available and is included in the approved scope.
- Add deployment automation, backups, monitoring, and documented recovery procedures.

## 24. Team and Learning Path Integration

LaptopHub is an integrated ASAH 2026 capstone that combines three learning paths:

| Learning Path | Contribution |
|---|---|
| **Data Science** | Data understanding, cleaning, transformation, EDA, business insights, dashboard data, regression experiments, and evaluation. |
| **Next-Gen AI** | Generative AI integration, prompt and response handling, AI-assisted product descriptions, and conversational AI capabilities. |
| **AI Full-Stack Development** | React frontend, Node.js/Express backend, REST API, MariaDB integration, authentication, role management, and application deployment. |

The project demonstrates how data processing, predictive modeling, generative AI, and full-stack engineering can be combined to address a practical retail business problem.

---

## License and Usage

This repository is a capstone project artifact. Add the applicable license, attribution, and dataset/model usage terms before redistributing the source code, datasets, or trained model artifacts publicly.

## Acknowledgement

Developed as part of **ASAH 2026 Capstone Project** through the integration of Data Science, Next-Gen AI, and AI Full-Stack Development learning paths.
