# The Daily Edit — Version 4

A lilac, pastel personal productivity dashboard built with React and Vite.

## Features

- Dashboard overview with task counts and progress
- Add, edit, complete, filter and delete tasks
- Task categories, due dates, times, priorities and recurrence settings
- Monthly calendar with colour-coded task days
- Reminder centre with browser notification support
- Daily habit tracker
- Weekly productivity report
- Notes area
- Local browser storage using `localStorage`

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Create a production build

```bash
npm run build
npm run preview
```

The production-ready files are generated in `dist/`.

## Push to GitHub

Create an empty repository on GitHub, then run these commands from this project folder:

```bash
git init
git add .
git commit -m "Build The Daily Edit planner v4"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL.

## Data storage

Tasks, habits and notes are stored in this browser's `localStorage`. This means:

- Data remains after refreshing or reopening the app in the same browser.
- Data is not automatically synced between devices or browsers.
- Clearing browser site data can remove locally stored planner data.

## Reminder limitations

The app can request browser notification permission and check reminders while the planner tab is open. Browser notifications are not guaranteed if the tab/browser is closed, the device is asleep, or notification permissions are blocked.

For reliable background or cross-device reminders, connect a backend and a push-notification service (for example, a service worker plus a server-side scheduler).

## Recurring tasks

Daily, weekly and monthly recurrence preferences are supported. When a recurring task is marked complete, the app creates its next occurrence and keeps the completed task in your history.
