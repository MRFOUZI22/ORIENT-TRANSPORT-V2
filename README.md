# Orient Transport - Desktop Management System

A comprehensive desktop application built with React and Electron for managing transport operations, including drivers, trucks, tasks, and financial tracking with role-based access control.

## Features

- 🔐 **Authentication System**: Login with admin/manager roles
- 👥 **User Management**: Admin can create and manage manager accounts
- 📊 **Dashboard**: Overview of system statistics
- ⚙️ **Settings**: User profile and password management
- 💾 **Offline Storage**: All data stored locally in SQLite database
- 🚛 **Transport Management**: Manage drivers, trucks, and transport tasks
- 💰 **Financial Tracking**: Track payments and expenses
- 📝 **Audit Trail**: User action logging and soft deletes

## Project Structure

```
OrienTransport/
├── src/
│   ├── screens/          # Main application screens
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Users.jsx
│   │   └── Settings.jsx
│   ├── components/       # Reusable components
│   │   ├── DashboardLayout.jsx
│   │   ├── Sidebar.jsx
│   │   └── Header.jsx
│   ├── models/          # Data models and storage
│   │   └── User.js
│   ├── utils/           # Utility functions
│   │   ├── AuthContext.js
│   │   └── storage.js
│   ├── assets/
│   │   └── styles/      # CSS stylesheets
│   ├── App.jsx          # Main application component
│   └── main.jsx         # React entry point
├── db/                  # Database folder
│   └── database.js      # SQLite database operations
├── main.js              # Electron main process
├── preload.js           # Electron preload script
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
└── package.json         # Dependencies and scripts
```

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

Start the development server:
```bash
npm start
```

This will:
- Start the Vite dev server on port 5173
- Launch the Electron application
- Open developer tools automatically

## Default Credentials

- **Admin Account**
  - Username: `admin`
  - Password: `admin`

## User Roles

### Admin
- Full access to all features
- Can create and manage manager accounts
- Access to Dashboard, Users, and Settings

### Manager
- Limited access
- Access to Dashboard and Settings only
- Cannot manage other users

## Features by Screen

### Login Screen
- User authentication
- Role-based routing
- Session persistence

### Dashboard
- System statistics overview
- User count by role
- Welcome message

### Users (Admin Only)
- View all users
- Create new managers/admins
- Edit existing users
- Delete users (except admin)

### Settings
- View account information
- Change password
- System information

## Technology Stack

- **Frontend**: React 18
- **Desktop Framework**: Electron
- **Build Tool**: Vite
- **Routing**: React Router v6
- **Styling**: Pure CSS
- **Database**: SQLite (better-sqlite3)

## Development Scripts

- `npm start` - Start the app in development mode
- `npm run dev` - Run Vite dev server only
- `npm run build` - Build the React app for production
- `npm run electron` - Run Electron only
- `npm run prepare-db` - Prepare database for distribution

## Building Installer

To create a distributable installer:

```bash
# Windows installer (.exe)
npm run dist:win

# macOS installer (.dmg)
npm run dist:mac

# Linux installer (.AppImage, .deb)
npm run dist:linux

# All platforms
npm run dist
```

Installers will be created in the `release/` folder.

See [BUILD.md](BUILD.md) for detailed build instructions.

## Database

The application uses SQLite to store user data in a file called `app.db`.

### Database Location

The database file is stored in the Electron user data directory:
- **Windows**: `C:\Users\[Username]\AppData\Roaming\orient_trans\app.db`
- **macOS**: `~/Library/Application Support/orient_trans/app.db`
- **Linux**: `~/.config/orient_trans/app.db`

### Database Schema

The database contains 10 tables for complete transport management:

**Users table:**
- `ID` - INTEGER PRIMARY KEY AUTOINCREMENT
- `username` - TEXT NOT NULL
- `password` - TEXT NOT NULL
- `role` - TEXT NOT NULL (admin/manager)
- `isActive` - BLOB NOT NULL (1=active, 0=inactive)
- `created_at` - DATETIME
- `updated_at` - DATETIME

**Other tables:**
- Drivers, Trucks, Tasks, TaskTracking
- DriverPayments, TransportExpenses
- Distance, TruckDistanceLog
- UserActionLog

See `db/main.sql` for complete schema definition.

## Notes

- All user data is stored locally in SQLite database (app.db)
- The application is designed for offline use
- No backend server required
- Default admin account is created automatically if not exists
- Database uses WAL mode for better performance

