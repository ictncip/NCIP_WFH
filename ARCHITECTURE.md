# DTR System - Complete Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      DTR Application                         │
│                  (React + Firebase + Vite)                   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │   Authentication │
                    │   (AuthContext)  │
                    └────────┬─────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
    ┌─────────┐         ┌──────────┐       ┌──────────┐
    │  Login  │         │ Dashboard│       │ Protected│
    │Component│─────────│Component │───────│Components│
    └─────────┘         └──────────┘       └──────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
    ┌────────────┐    ┌─────────────┐    ┌─────────────┐
    │   Time     │    │  Employee   │    │    DTR      │
    │  Tracking  │    │    List     │    │   Report    │
    │ Component  │    │ (Admin)     │    │  (Admin)    │
    └────────────┘    └─────────────┘    └─────────────┘
         │
    Writes DTR logs
         │
         ▼
    ┌──────────────────┐
    │  Firebase Cloud  │
    │  Firestore DB    │
    │                  │
    │  - users coll.   │
    │  - dtr coll.     │
    └──────────────────┘
```

## Component Hierarchy

```
App
├── AuthProvider (Context)
├── AppContent
│   ├── Login (if not authenticated)
│   │   ├── Email input
│   │   ├── Password input
│   │   └── Register/Login toggle
│   │
│   └── Dashboard (if authenticated)
│       ├── Header (User info, Logout)
│       ├── Navigation (Tab switching)
│       │
│       └── Tab Content:
│           ├── TimeTracking
│           │   ├── Digital Clock
│           │   ├── Status Badge
│           │   ├── Action Buttons (Time In/Out, Break In/Out)
│           │   └── Today's Logs
│           │
│           ├── EmployeeList (Admin only)
│           │   ├── Filter Buttons
│           │   └── Employees Table
│           │
│           └── DTRReport (Admin only)
│               ├── Date Range Filters
│               ├── Generate Report Button
│               ├── Export to Excel Button
│               └── Report Table by Employee
```

## Data Flow Diagram

```
User Action                Firebase                  Local State
─────────────────────────────────────────────────────────────

[Register] ──────────────► createUserWithEmailAndPassword ──► AuthContext
                          [users collection created]        [user updated]
                                │
[Login] ──────────────────────► signInWithEmailAndPassword ─► AuthContext
                                │                             [userData loaded]
                                │
[Time In/Out] ─────────────────► addDoc to dtr ─────────────► todayLogs
[Break In/Out]                  collection                   [UI updated]
                                │
[Generate Report] ─────────────► getDocs from dtr ──────────► reports
[Filter by dates]              [filtered by userId]          [grouped by user]
                                │
[Export Excel] ────────────────► Generate XLSX ─────────────► Download
                                [xlsx library]               [Browser]
```

## Authentication Flow

```
┌──────────────┐
│  User Opens  │
│   App        │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│ AuthProvider     │
│ listens for      │
│ auth changes     │
└──────┬───────────┘
       │
       ├─ Auth State?
       │
   ┌───┴────┬──────────┐
   │         │          │
   NO      YES         LOADING
   │         │          │
   ▼         ▼          ▼
 Login   Dashboard   Spinner
   │         │
   └─────────┴─ Fetch User Data from Firestore
               └─ Set userData in Context
```

## Real-time Status Management

```
Time In ──────► Status: WORKING 🟢
                │
                ├─ Break Out ──► Status: ON_BREAK 🟠
                │               │
                │               └─ Break In ──► Status: WORKING 🟢
                │
                └─ Time Out ──► Status: OFFLINE ⚫

Idle State: No logs today 
```

## Excel Export Structure

```
📊 DTR_Report_[START_DATE]_to_[END_DATE].xlsx
│
├── Sheet 1: Summary
│   ├─ Employee Email | Total Days | Total Hours
│   └─ [calculations from all employees]
│
├── Sheet 2: Employee 1
│   ├─ Headers: Date, Time In, Break Out, Break In, Time Out, Hours Worked
│   └─ Daily logs with calculated hours
│
├── Sheet 3: Employee 2
│   └─ [same structure]
│
└── ...
```

## Key Features by Role

### Employee
- ✅ View current time with digital clock
- ✅ See current status (Idle, Working, On Break, Offline)
- ✅ Time In button (start work)
- ✅ Break Out button (take break - only if working)
- ✅ Break In button (resume - only if on break)
- ✅ Time Out button (end day - only if working)
- ✅ View today's logs with timestamps
- ✅ Logout

### Admin (all Employee features plus)
- ✅ View all employees listing
- ✅ Filter employees (All / Active)
- ✅ Generate DTR reports by date range
- ✅ View detailed daily logs per employee
- ✅ Calculate hours worked (excluding breaks)
- ✅ Export entire report to Excel with summary

## Database Queries Used

### Get User Data
```
WHERE userId == [current_user_id]
```

### Get Today's Logs
```
WHERE userId == [current_user_id]
AND timestamp >= [today_start]
AND timestamp < [today_end]
```

### Get Report Logs
```
WHERE timestamp >= [start_date]
AND timestamp <= [end_date]
```

## Time Calculation Logic

```
Total Hours = (Time Out - Time In) - (Break In - Break Out)

Example:
Time In:    09:00 AM
Break Out:  12:00 PM → 3 hours
Break In:   01:00 PM → 1 hour break
Time Out:   05:00 PM

Total = (5:00 PM - 9:00 AM) - (1:00 PM - 12:00 PM)
      = 8 hours - 1 hour
      = 7 hours worked
```

## Styling System

- **Colors**: Gradient purple (#667eea to #764ba2)
- **Actions**: 
  - Time In: Green (#4CAF50)
  - Break: Orange (#FF9800)
  - Time Out: Red (#f44336)
- **Responsive**: Mobile-first design
- **Animations**: Pulse effects for active status

## Performance Optimizations

- Context-based state management (avoid prop drilling)
- Efficient Firestore queries (indexed by userId and date)
- Real-time updates via Firebase listeners
- Lazy component loading through tab navigation

## Security Considerations

- Firestore rules validate user permissions
- Auth state prevents unauthorized access
- User data segregated by userId
- Admin functions restricted to 'admin' role

---

**System deployed and ready for production use!** 🚀
