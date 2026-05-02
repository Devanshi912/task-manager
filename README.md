# TaskMaster - Modern Task Management System

A full-stack Task Management application built with Node.js, Express, MongoDB, and a premium Vanilla CSS/JS frontend.

## Features

- **CRUD Operations**: Create, Read, Update, and Delete tasks.
- **Task Completion**: Mark tasks as completed with a single click.
- **Due Dates & Categories**: Organize tasks with due dates and custom categories (Work, Personal, Health, General).
- **Search & Filter**: Search through tasks and filter by status (All, Pending, Completed) or Category.
- **Premium UI**: Modern dark-mode dashboard with smooth animations and responsive design.
- **Data Persistence**: All data is stored in MongoDB.
- **Validation**: Server-side validation for task titles and completion status.
- **Unit Testing**: Robust API tests using Jest and Supertest.

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB (via Mongoose)
- **Frontend**: HTML5, CSS3 (Vanilla), JavaScript (ES6+)
- **Testing**: Jest, Supertest, MongoDB Memory Server

## Prerequisites

- Node.js installed
- MongoDB installed and running locally (default: `mongodb://127.0.0.1:27017/taskmanager`)

## Installation & Setup

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd Task_Manager
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Variables**:
    Create a `.env` file in the root directory (already provided in this workspace):
    ```env
    PORT=5000
    MONGO_URI=mongodb://127.0.0.1:27017/taskmanager
    ```

4.  **Run the application**:
    - **Production mode**:
      ```bash
      npm start
      ```
    - **Development mode** (with nodemon):
      ```bash
      npm run dev
      ```

5.  **Access the app**:
    Open [http://localhost:5000](http://localhost:5000) in your browser.

## Running Tests

To run the unit tests for the API:
```bash
npm test
```

## Project Structure

```
Task_Manager/
├── Models/             # Mongoose schemas
├── controllers/        # Request handlers
├── routes/             # API route definitions
├── public/             # Frontend assets (HTML, CSS, JS)
├── tests/              # Unit tests
├── app.js              # Express app configuration
├── server.js           # Server entry point & DB connection
├── .env                # Environment configuration
└── package.json        # Dependencies and scripts
```

## Key Decisions

1.  **MVC Pattern**: Separated models, controllers, and routes for better maintainability.
2.  **Testability**: Refactored the app into `app.js` and `server.js` to allow testing the API without starting a real server/DB connection (using `mongodb-memory-server`).
3.  **Modern UI**: Used CSS Grid/Flexbox and HSL color tokens for a premium dashboard look without external CSS frameworks.
4.  **Express 5**: Used the latest version of Express for future-proofing, handling wildcard routes with regex literals.
