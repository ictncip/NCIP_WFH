# DTR System - Usage Examples & Scenarios

## 🎯 Real-World Usage Scenarios

### Scenario 1: New Employee First Day

**Step 1: Registration**
```
Visit http://localhost:5173
↓
Click "No account? Register"
↓
Enter:
  - Full Name: Juan Dela Cruz
  - Email: juan@company.com
  - Password: SecurePass123
  - Role: Employee
↓
Account created successfully!
```

**Step 2: First Time In**
```
Dashboard opens
↓
Click "⏰ Time In" button
↓
⏱️ Status changes: IDLE → WORKING 🟢
⏱️ Current time logged: 09:00:00 AM
⏱️ Log appears in "Today's Logs"
```

**Step 3: Lunch Break**
```
At 12:00 PM:
↓
Click "☕ Break Out" button
↓
⏱️ Status changes: WORKING → ON_BREAK 🟠
⏱️ Break action logged: 12:00:00 PM
```

**Step 4: Resume Work**
```
At 01:00 PM:
↓
Click "🏃 Break In" button
↓
⏱️ Status changes: ON_BREAK → WORKING 🟢
⏱️ Break resume logged: 01:00:00 PM
```

**Step 5: End of Day**
```
At 05:00 PM:
↓
Click "👋 Time Out" button
↓
⏱️ Status changes: WORKING → OFFLINE ⚫
⏱️ Time out logged: 05:00:00 PM
```

**Today's Log Summary**
```
Time In:     09:00 AM
Break Out:   12:00 PM
Break In:    01:00 PM
Time Out:    05:00 PM

Hours Worked: 7 hours
(Breakdown: 3 hours morning + 4 hours afternoon - 1 hour break = 7 hours)
```

---

### Scenario 2: Manager Reviewing DTR Report

**Step 1: Login as Admin**
```
Email: admin@company.com
Password: AdminPass123
↓
Dashboard loads with ADMIN menu
```

**Step 2: View Employees**
```
Click "Employee List" tab
↓
Table displays:
  Name             Email                 Role      Status    Created
  ─────────────────────────────────────────────────────────────
  Juan Dela Cruz   juan@company.com      employee  Active    Mar 11, 2026
  Maria Garcia     maria@company.com     employee  Active    Mar 11, 2026
  Pedro Santos     pedro@company.com     employee  Active    Mar 10, 2026
```

**Step 3: View Individual Reports**
```
Click "DTR Report" tab
↓
Set Dates:
  From: March 1, 2026
  To:   March 12, 2026
↓
Click "Generate Report"
↓
System shows breakdown by employee
```

**Step 4: Review Juan's Daily Log**
```
Employee: juan@company.com

Date        Time In  Break Out  Break In  Time Out  Hours Worked
─────────────────────────────────────────────────────────────
Mar 11      09:00    12:00      01:00     05:00     7.00
Mar 12      08:30    12:15      01:15     05:30     7.50
Mar 13      09:15    11:45      12:30     06:00     7.75

Total Hours This Period: 22.25 hours
```

**Step 5: Export to Excel**
```
Click "📊 Export to Excel" button
↓
File Downloads: DTR_Report_2026-03-01_to_2026-03-12.xlsx
↓
Opens in Excel (or spreadsheet app)
```

**Excel File Contents**
```
Sheet 1: Summary
─────────────────────────────────
Employee Email          Total Days  Total Hours
juan@company.com             3        22.25
maria@company.com            3        21.50
pedro@company.com            2        15.75

Sheet 2: juan@company.com
─────────────────────────────────
Employee Email: juan@company.com
Report Period: 2026-03-01 to 2026-03-12

Date         Time In  Break Out  Break In  Time Out  Hours Worked
[daily logs with calculations]
```

---

### Scenario 3: Employee with No Breaks

**Scenario**: Alfred works straight through without breaks

```
Time In:     08:00 AM
↓
(No break buttons available - only Time Out is active)
↓
Time Out:    04:30 PM

Today's Logs:
Timeline     Type          Time
──────────────────────────
08:00 AM    TIME_IN      Start
04:30 PM    TIME_OUT     End

Hours: 8.5 hours ✓
```

**Note**: Break buttons are disabled if not in WORKING status

---

### Scenario 4: Admin Account Creation

**Process**:
```
First account created → Role: employee
Second account created → Role: employee (manually change to admin before final registration)

OR

Admin can manually update in Firestore:
users/{userId}/role = "admin"
```

**Admin-Only Views**:
```
✓ Employee List tab (visible)
✓ DTR Report tab (visible)
✗ Time Tracking tab (also visible - admins can track time too)
```

---

### Scenario 5: Mistake Recovery

**Problem**: Clicked "Time Out" instead of "Break Out"

```
Current Logs:
09:00 AM - Time In
05:00 PM - Time In (mistake! meant Break Out)

Current Status: WORKING (recalculated from last action)

Solution: 
❌ Can't undo directly in app
✅ Admin can manually delete the wrong record in Firestore
✅ Employee can explain in notes/message to admin
✅ Next day, correct logs will continue

Firebase Firestore:
- Navigate to dtr collection
- Find the incorrect document
- Delete it
- Status will refresh on next page load
```

---

### Scenario 6: Weekend/Off-Day

```
Employee doesn't clock in on Saturday
↓
Generate Report for Mon-Fri
↓
Saturday doesn't appear in logs (correctly)
↓
Hours calculated only for working days
```

---

### Scenario 7: Late Night Shift

```
Time In:      10:00 PM (previous day)
Break Out:    01:00 AM (next day)
Break In:     02:00 AM (next day)
Time Out:     06:00 AM (next day)

Logs by Date:
Day 1: Time In (10:00 PM)
Day 2: Break Out (01:00 AM), Break In (02:00 AM), Time Out (06:00 AM)

Hours: 7 hours
(Calculated: 06:00 AM - 10:00 PM - 1 hour break = 7 hours)

Report will show split across two dates ✓
```

---

### Scenario 8: Export & Share Report

**After generating report:**

```
1. Click "📊 Export to Excel"
   ↓ DTR_Report_2026-03-01_to_2026-03-12.xlsx downloads

2. Open in Microsoft Excel
   ✓ Can add comments
   ✓ Can format further
   ✓ Can print professionally
   ✓ Can email to HR/Management

3. Data ready for:
   ✓ Payroll processing
   ✓ Attendance audit
   ✓ Project time allocation
   ✓ Performance review
   ✓ Compliance reporting
```

---

## 📱 Mobile Usage

**Phone Screen (Portrait)**
```
┌─────────────────┐
│  DTR System     │
│  Juan D.C.      │
│  [Logout]       │
├─────────────────┤
│ Time Tracking   │ ← Selected tab
├─────────────────┤
│                 │
│  09:00:30 AM    │ ← Clock
│  Today          │
│                 │
│  ┌───────────┐  │
│  │ WORKING   │  │ ← Status
│  └───────────┘  │
│                 │
│  ┌─────────────┐│
│  │ Time In     ││ ← Stacked buttons
│  └─────────────┘│
│  ┌─────────────┐│
│  │ Break Out   ││
│  └─────────────┘│
│  ┌─────────────┐│
│  │ Break In    ││
│  └─────────────┘│
│  ┌─────────────┐│
│  │ Time Out    ││
│  └─────────────┘│
│                 │
│ Today's Logs:   │
│ 09:00 - Time In │
│ 12:00 - Br Out  │
│                 │
└─────────────────┘
```

**Tablet Screen (Landscape)**
```
Good responsive layout with side-by-side columns
```

---

## 🔄 Common Workflows

### Daily Employee Workflow
```
Morning
  8:30 AM: Login → Click "Time In"
  
During Day
  12:00 PM: Click "Break Out" (lunch)
  1:00 PM: Click "Break In" (resume)
  3:00 PM: Click "Break Out" (coffee break)
  3:15 PM: Click "Break In" (resume)
  
Evening
  5:30 PM: Click "Time Out"
  5:31 PM: Logout (optional)
```

### Weekly Manager Workflow
```
Monday: Review reports from previous week
Wednesday: Mid-week check-in if needed
Friday: Generate end-of-week report
Monday (next week): 
  - Check all employees logged properly
  - Export final report
  - Send to HR/Payroll
```

### Monthly Compliance Workflow
```
End of Month:
  1. Generate full month report (1st-28th/29th/30th/31st)
  2. Export to Excel
  3. Review for anomalies
  4. Archive in central location
  5. Use for payroll processing
```

---

## 🎓 Employee Training

### Quick Training Script

```
"Welcome to DTR System!

Three simple steps:

1️⃣ CLOCK IN when you arrive
   - Find the blue 'Time In' button
   - Click it once
   - You'll see 'WORKING' status

2️⃣ MANAGE BREAKS
   - Click 'Break Out' when taking break
   - Click 'Break In' when back
   - Can take multiple breaks!

3️⃣ CLOCK OUT when leaving
   - Click 'Time Out' button
   - Status changes to 'OFFLINE'
   - Day is recorded!

That's it! System auto-calculates your hours.
No need to do anything else.

Questions? Ask your admin!"
```

---

## ⚠️ Troubleshooting Guide for Users

### "Break Out button is grayed out"
```
Reason: You haven't clocked in yet
Solution: Click "Time In" first
```

### "Time Out button is grayed out"  
```
Reason: You're either on break or haven't clocked in
Solution: Click "Break In" to resume first, then "Time Out"
```

### "Button says 'disabled'"
```
Reason: Action not allowed from current status
Solution: Follow the sequence:
  Time In → Break Out → Break In → Time Out
  (Breaks are optional)
```

### "My logs from yesterday disappeared"
```
Reason: They're still there! Report only shows selected date range
Solution: Make sure your date filter includes yesterday
```

### "Export button is not working"
```
Reason: No data to export
Solution: First click "Generate Report" to load data
```

---

## 📊 Report Examples

### Example Report Output

```
DTR Report: March 1-5, 2026

═══════════════════════════════════════════════
Employee: juan@company.com
═══════════════════════════════════════════════

Date      Time In    Break Out   Break In   Time Out   Hours
────────────────────────────────────────────────────────────
Mar 1     08:00      12:00       13:00      17:00      8.00
Mar 2     08:30      12:15       13:00      17:30      8.25
Mar 3     09:00      12:00       13:00      17:00      7.00
Mar 4     08:00      12:00       13:00      16:00      7.00
Mar 5     08:45      12:00       13:00      17:15      8.30

Total Days Worked:    5
Total Hours:         38.55

Average Hours/Day:    7.71
```

---

**These are realistic, practical examples of how the DTR system is used in daily operations.** ✨
