# JobTrack – Job Application Tracker

A full-stack web application designed to help students and job seekers organize, track, and manage their job applications in one place.

JobTrack provides a centralized dashboard to monitor application progress, manage interviews, organize resumes, and receive reminders for important career-related events.

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Protected application data for individual users.

### Job Application Management
- Add, edit, view, and delete job applications.
- Track application statuses:
  - Applied
  - Interview
  - Selected
  - Rejected
- Store company name, job role, location, job type, and application date.
- Associate a resume with an application.

### Dashboard
- View an overview of job applications.
- Monitor application progress.
- Visualize application statistics.

### Interview Management
- Schedule and manage interviews.
- Store interview rounds, modes, dates, and meeting details.
- Associate interviews with job applications.

### Kanban Board
- Organize applications based on their current status.
- Manage application progress visually.

### Resume Management
- Upload multiple PDF resumes.
- Download, replace, and delete resumes.
- Select a resume when creating or editing an application.
- Associate resumes with specific applications.

### Reminders and Push Notifications
- Create reminders for important career events.
- Set reminder dates and priorities.
- Receive browser push notifications, including when the JobTrack tab is closed, provided the browser and notification service are available.

### Calendar
- View scheduled interviews and reminders in a calendar interface.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, Django, Django REST Framework |
| Authentication | JWT, SimpleJWT |
| Database | PostgreSQL |
| API Communication | Axios |
| Charts | Recharts |
| Drag and Drop | dnd-kit |
| Calendar | FullCalendar |
| Push Notifications | Web Push, Service Workers |

## Project Structure

```text
JobTrack/
│
├── backend/
│   ├── accounts/
│   ├── job_applications/
│   ├── resumes/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Getting Started

Follow these instructions to run JobTrack locally.

### Prerequisites

Install the following:

- Python
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Saikrishna-6876/JobTrack.git
cd JobTrack
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
DJANGO_SECRET_KEY=your_secret_key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=jobtrack_db
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=1026

VAPID_PRIVATE_KEY_PATH=vapid_private.pem
VAPID_EMAIL=mailto:admin@example.com
```

Create a PostgreSQL database named `jobtrack_db` and configure your database credentials.

Run database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend runs at:

`http://127.0.0.1:8000/`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key
```

Start the development server:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173/`

### 4. Start the Reminder Notification Worker

Push reminders require a separate background process.

Open another terminal inside the backend directory, activate the virtual environment, and run:

```bash
python manage.py send_due_reminders
```

Keep this process running while testing scheduled notifications locally.

## Security

- Environment variables are used for sensitive configuration.
- Private keys and environment files should not be committed.
- JWT authentication protects API endpoints.
- Users can access only their own application and resume data.
- Resume uploads have file type and size validation.

## Future Improvements

- Production deployment.
- Automated backend and frontend testing.
- Improved analytics and reporting.
- Additional accessibility improvements.

## Author

**Saikrishna Gorantala**

GitHub: [Saikrishna-6876](https://github.com/Saikrishna-6876)

---

Built as a full-stack portfolio project to explore practical web development, authentication, database management, REST APIs, and browser push notifications.
