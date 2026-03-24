# Station Guard AI: Police Duty Roster Generator

An intelligent system to automate police duty roster creation, supporting customizable duty types with built-in constraint algorithms to ensure equitable, non-repetitive shift assignments for personnel optimization.

## ✨ 99% Accuracy Engine
Our generation engine uses **Google's OR-Tools (Operations Research Tools)** via Python. It:
1.  **Ensures Fairness**: Spreads shifts evenly across all available personnel.
2.  **Constraint Enforcement**: No back-to-back night shifts, minimum rest periods, and max hour limits.
3.  **Optimization**: Mathematically finds the most balanced distribution, avoiding repetition and burnout.

## 🛠 Tech Stack
-   **Frontend**: HTML5, CSS3 (Glassmorphism), Vanilla JavaScript.
-   **Backend (API)**: Node.js, Express.js.
-   **Backend (Logic)**: Python 3 with `ortools` and `pymongo`.
-   **Database**: MongoDB (Atlas or Local).
-   **AI Assistant**: Gemini-style conversational interface with voice/text.

## 🚀 How to Run
1.  **Requirements**: Node.js, Python 3, MongoDB.
2.  **Environment Setup**:
    -   `python -m pip install ortools pymongo`
    -   `cd backend-node && npm install`
3.  **Start the Project**:
    -   Run `npm start` inside `backend-node`.
    -   Access the dashboard at `http://localhost:3000`.

## 🤖 Gemini AI Assistant
-   Interact with the **Animated Avatar** to query the roster.
-   Voice synthesis enabled for AI responses.
-   Optimized to answer complex shift and personnel questions.

---
Developed as a premium solution for Police Personnel Optimization.
