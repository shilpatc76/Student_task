# 📚 StudyPath — Student Management System

A modern, dark-themed web application to help students track their academic workload — including projects, assignments, seminars, lab exams, and lab record submissions.

---

## ✨ Features

- **🔐 Student Login** — Enter your name, student ID, semester, branch, and college to get started.
- **📊 Dashboard** — Get an overview of all your academic tasks at a glance.
- **📁 Projects** — Track ongoing and completed projects with deadlines and status.
- **📝 Assignments** — Manage assignments with due dates and submission status.
- **🎤 Seminars** — Log upcoming and past seminars with topics and dates.
- **🧪 Lab Exams** — Keep track of lab exam schedules and scores.
- **📋 Lab Records** — Monitor lab record submission deadlines and completion.
- **💾 Persistent Storage** — All data is saved locally in the browser using `localStorage` — no backend required.

---

## 🗂️ Project Structure

```
student-mgmt/
│
├── index.html          # Login / Entry page
├── dashboard.html      # Main dashboard overview
├── assignments.html    # Assignments tracker page
├── projects.html       # Projects tracker page
├── seminars.html       # Seminars tracker page
├── lab-exams.html      # Lab exams tracker page
├── lab-records.html    # Lab records tracker page
│
├── css/
│   └── style.css       # Global styles (dark theme, glassmorphism UI)
│
└── js/
    ├── app.js           # Core utilities (localStorage helpers, shared logic)
    ├── dashboard.js     # Dashboard rendering & statistics
    ├── assignments.js   # Assignment CRUD operations
    ├── projects.js      # Projects CRUD operations
    ├── seminars.js      # Seminars CRUD operations
    ├── lab-exams.js     # Lab exams CRUD operations
    ├── lab-records.js   # Lab records CRUD operations
    ├── contentstack.js  # Content/notification stack helpers
    └── tasks.js         # Task utilities
```

---

## 🚀 Getting Started

Since this is a pure HTML/CSS/JavaScript project with no build step required, you can run it in two ways:

### Option 1 — Open Directly in Browser

1. Navigate to the `student-mgmt/` folder.
2. Open `index.html` in your browser.

### Option 2 — Use a Local Dev Server (Recommended)

Using the VS Code **Live Server** extension or any static file server:

```bash
# Using npx serve
npx serve .

# Or using Python's built-in server
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

## 🛠️ Tech Stack

| Technology | Usage |
|---|---|
| **HTML5** | Page structure & semantic markup |
| **CSS3** | Dark theme, glassmorphism, animations |
| **Vanilla JavaScript** | Logic, DOM manipulation, CRUD |
| **localStorage** | Client-side data persistence |

---

## 🎨 Design Highlights

- **Dark Theme** with deep navy/slate backgrounds
- **Glassmorphism** cards with backdrop blur effects
- **Animated gradient blobs** on the login page
- **Responsive layout** for different screen sizes
- **Smooth hover effects** and micro-animations

---

## 📖 Usage

1. Open `index.html` and enter your student details.
2. You'll be redirected to the **Dashboard** automatically.
3. Use the sidebar/navigation to switch between modules (Projects, Assignments, Seminars, Lab Exams, Lab Records).
4. Add, edit, or delete entries within each module.
5. Your data persists across browser sessions via `localStorage`.

> **Note:** Clearing browser data/localStorage will reset all saved information.

---

## 📄 License

This project is open-source and free to use for educational purposes.
