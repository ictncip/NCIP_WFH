# DTR System - Complete Setup Guide

## Quick Start (30 Minutes)

This is a complete Daily Time Record (DTR) System built with React and Firebase.

### Features Included:
✅ Employee Login & Registration
✅ Real-time Time In/Out Tracking
✅ Break Management (Break Out/Break In)
✅ Employee List Management (Admin only)
✅ DTR Report Generator
✅ Excel Export Functionality

### Prerequisites:
- Node.js installed
- Firebase project created (free tier works fine)

### Step 1: Firebase Configuration
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Email/Password method)
4. Enable Cloud Firestore database
5. Copy your Firebase configuration

### Step 2: Update Firebase Config
Edit `src/firebase.js` and replace the firebaseConfig with your credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Step 3: Set Up Firestore Rules
In Firebase Console → Firestore → Rules, use:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
      allow read: if request.auth.uid != null;
    }
    match /dtr/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Step 4: Run the Application

```bash
npm run dev
```

Visit `http://localhost:5173`

### Test Accounts:
Create accounts through the registration form. First account becomes Employee, second becomes Admin.

### Key Features:

**Time Tracking:**
- Click "Time In" to start work
- Click "Break Out" when taking break
- Click "Break In" to resume work
- Click "Time Out" to end work

**Admin Features (second account):**
- View all employees in Employee List
- Generate DTR reports with date range filters
- Export reports to Excel with summary sheet

**Excel Export Includes:**
- Individual employee sheets with detailed logs
- Summary sheet with total hours per employee
- Date range filtering

### File Structure:

```
src/
├── firebase.js (Firebase config)
├── context/
│   └── AuthContext.jsx (Authentication logic)
├── components/
│   ├── Login.jsx (Login/Register)
│   ├── Dashboard.jsx (Main dashboard)
│   ├── TimeTracking.jsx (Time in/out)
│   ├── EmployeeList.jsx (Employee management)
│   └── DTRReport.jsx (Report generator)
└── utils/
    └── excelExport.js (Excel export logic)
```

### Troubleshooting:

**"Firebase not initialized" error:**
- Check your Firebase config in `src/firebase.js`
- Verify project credentials are correct

**Can't create account:**
- Make sure Email/Password auth is enabled in Firebase
- Check that users collection has proper Firestore rules

**Export to Excel not working:**
- Make sure xlsx package is installed
- Generate report first before exporting

### Database Structure:

**users collection:**
```
{
  email: "user@example.com",
  name: "John Doe",
  role: "employee", // or "admin"
  isActive: true,
  createdAt: Timestamp
}
```

**dtr collection:**
```
{
  userId: "user_id",
  userEmail: "user@example.com",
  type: "time_in", // time_in, time_out, break_out, break_in
  timestamp: Timestamp
}
```

### Production Deployment:

```bash
npm run build
npm run preview
```

Deploy the `dist` folder to Vercel, Netlify, or Firebase Hosting.

---

**Ready to use! Start tracking daily time records today.** ⏰
