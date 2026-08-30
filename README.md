# Job Application Tracker

A Kanban-style web app to track job/internship applications — from "Applied" all the way to "Offer" (or "Rejected"). Built this mainly to track my own internship applications, then cleaned it up as a project.

## Features
- Add, edit, delete applications (company, role, date applied, status, job link, notes)
- Kanban board with 4 columns: Applied, Interview, Offer, Rejected
- Drag and drop cards between columns to update status
- Search by company/role, filter by status
- Follow-up date reminders — card shows a badge if the follow-up date has arrived
- Stats dashboard: total applications, interviews, offers, response rate
- Export all applications as a CSV file
- All data stored in the browser (localStorage) — no backend/database needed

## Tech Stack
- HTML, CSS, JavaScript (vanilla, no frameworks or libraries)

## Project Structure
```
job-tracker/
├── index.html
├── css/
│   └── style.css
└── js/
    └── script.js
```

## Running it
No build step or server needed. Just open `index.html` in a browser, or deploy the folder on GitHub Pages / Netlify.

## Possible improvements
- Sync data across devices with a backend + database
- Email/browser notifications for follow-up dates instead of just an in-app badge
- Charts for applications over time (Chart.js)
