# WebIQ – Website Quality Intelligence Platform

A full-stack web application that analyzes website quality, performance, SEO, accessibility, and security — all from one dashboard.

WebIQ helps developers understand website health, identify potential issues, and improve their websites through actionable recommendations.

## 🚀 Features

- **Website Performance Analysis** – Analyze website performance using Google PageSpeed Insights.
- **SEO Analysis** – Evaluate important SEO metrics.
- **Accessibility Analysis** – Check accessibility scores and identify improvement areas.
- **Best Practices Analysis** – Review website best-practice scores.
- **Security Analysis** – Analyze website security-related information.
- **Smart Recommendations** – Get actionable suggestions based on analysis results.
- **Dashboard** – View website quality scores and analysis summaries.
- **Audit History** – Save, view, and delete previous website audits.
- **Detailed Reports** – View individual audit reports with scores and metrics.
- **MongoDB Integration** – Store audit records persistently.
- **Dark & Light Mode** – Switch between application themes.
- **Responsive UI** – Designed for a clean experience across screen sizes.

## 🛠️ Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Google PageSpeed Insights API

## 📁 Project Structure

```text
web-quality-intelligence/
│
├── backend/
│   ├── models/
│   │   └── Audit.js
│   ├── server.js
│   ├── package.json
│   └── .gitignore
│
├── public/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── App.tsx
│   ├── App.css
│   └── index.css
│
├── .gitignore
├── package.json
└── README.md
```

## ⚙️ Getting Started

Follow these steps to run WebIQ locally.

### 1. Clone the repository

```bash
git clone https://github.com/akashsah706/web-quality-intelligence.git
```

### 2. Navigate to the project

```bash
cd web-quality-intelligence
```

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Install backend dependencies

```bash
cd backend
npm install
```

### 5. Configure environment variables

Create a `.env` file inside the `backend` folder.

Add the required Google PageSpeed API key and MongoDB connection string using the exact variable names expected by `backend/server.js`.

**Important:** Never upload your `.env` file or expose API keys and database credentials publicly.

### 6. Start the backend

From the backend folder:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 7. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the local development URL shown in your terminal, usually:

```text
http://localhost:5173
```

## 📊 Application Modules

| Module | Description |
|---|---|
| Dashboard | Website health overview |
| Website Analyzer | Analyze website quality |
| Audit History | Manage saved audits |
| Detailed Reports | View individual analysis results |
| Settings | Manage application preferences |

## 🔮 Future Improvements

- User authentication and authorization
- Scheduled website monitoring
- Historical performance comparisons
- Automated email reports
- More advanced security checks

## 👨‍💻 Developer

**Akash Sah**

GitHub: [@akashsah706](https://github.com/akashsah706)

## 📄 License

This project is open-source and available under the MIT License.
