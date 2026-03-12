# DTR System - Quick Reference Guide

## 🚀 Launch the App
```bash
npm run dev
```
→ Opens at `http://localhost:5173`

## 📝 First Time Setup

### 1. Configure Firebase
Before running:
- Update `src/firebase.js` with your Firebase credentials
- Enable Firestore in Firebase Console
- Set up Firestore rules (see SETUP_GUIDE.md)

### 2. Create Test Accounts
1. Register first account (will be Employee)
2. Register second account (becomes Admin automatically)

### 3. Test Time Tracking
- Clock in with first account
- Take break
- Resume work  
- Clock out

### 4. Generate Report
- Login as admin (second account)
- Go to DTR Report tab
- Select date range
- Click "Generate Report"
- Export to Excel

## ⏰ Time Tracking Workflow

```
1. Clock In ("Time In" button)
   └─ Status changes to WORKING 🟢

2. Take a Break ("Break Out" button)
   └─ Status changes to ON_BREAK 🟠

3. Resume Work ("Break In" button)
   └─ Status changes to WORKING 🟢

4. Clock Out ("Time Out" button)
   └─ Status changes to OFFLINE ⚫

✓ System auto-calculates hours worked (excluding breaks)
```

## 🔑 Login & Authentication

**Two-Factor Authentication** not included (can be added)

**Password Requirements**: 6+ characters (Firebase default)

**Session**: Persists across page refreshes via Firebase Auth

**Logout**: Click "Logout" button in top-right corner

## 👥 Employee Management

### For Employees
- View only your own time logs
- Can't see other employees' data
- Can't access Admin features

### For Admins
- View all employees in Employee List
- Filter by Active/All status
- See creation date
- Access all DTR reports

## 📊 Report Generation

### Steps:
1. Go to DTR Report (Admin only)
2. Select "From" date
3. Select "To" date  
4. Click "Generate Report"
5. View detailed logs per employee
6. Click "Export to Excel" for download

### Report Shows:
- Daily breakdown per employee
- Time In / Break Out / Break In / Time Out
- Calculated hours worked
- Summary sheet with totals

## 📈 Excel Export Format

**File Name**: `DTR_Report_[START_DATE]_to_[END_DATE].xlsx`

**Contains**:
- Summary sheet (all employees total hours)
- Individual sheets per employee (detailed daily logs)
- Auto-formatted columns
- Ready to print

## 🐛 Troubleshooting

### Issue: Can't login
**Solution**: 
- Check email/password are correct
- Firebase config is updated
- Email/password auth enabled

### Issue: No logs appearing
**Solution**:
- Make sure you clicked time in button
- Check Firestore rules allow write access
- Refresh page

### Issue: Can't see other employees
**Solution**:
- Make sure your account has 'admin' role
- Check by logging in as admin account
- Admin functions only visible to admins

### Issue: Excel export button grayed out
**Solution**:
- First generate a report (click "Generate Report")
- Wait for data to load
- Then export button becomes active

### Issue: Hours calculation wrong
**Solution**:
- Ensure all 4 buttons clicked in order (In→Out mandatory)
- Break In/Out must be between In and Out
- Hours = (Out - In) - (Break End - Break Start)

## 🎨 Customization

### Change Brand Color
Edit the gradient color in `src/components/Login.css`:
```css
background: linear-gradient(135deg, #YOUR_COLOR1 0%, #YOUR_COLOR2 100%);
```

### Modify Time Format
Change in components (e.g., `TimeTracking.jsx`):
```javascript
.toLocaleTimeString()  // Current format
.toLocaleString()      // Include date and time
```

### Add Your Company Logo
Replace line in `Dashboard.jsx`:
```javascript
<h1>DTR System</h1>
// Add below:
<img src="/your-logo.png" alt="Company Logo" />
```

## 📱 Mobile Responsive

✅ App works on:
- Desktop (optimized)
- Tablet (responsive layout)
- Mobile (stacked buttons)

**Test**: View at different screen sizes

## 🔒 Security Tips

- Never expose Firebase keys in production
- Use environment variables for sensitive data
- Enable additional security rules for production
- Add email verification before allowing time logs
- Consider adding 2FA

## ✨ Future Enhancement Ideas

- [ ] Email notifications for check-in/out
- [ ] Weekly auto-generated reports via email
- [ ] Multiple break sessions per day
- [ ] Approve/reject submitted reports
- [ ] Integration with payroll system
- [ ] Mobile app version
- [ ] GPS location tracking
- [ ] Photo verification at check-in
- [ ] Holiday/leave management
- [ ] OT (Overtime) calculations

## 📞 Common Commands

```bash
# Start development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Check for linting errors
npm lint

# Check dependencies vulnerabilities
npm audit
```

## 📚 File Locations

| Component | File |
|-----------|------|
| Authentication | `src/context/AuthContext.jsx` |
| Login Screen | `src/components/Login.jsx` |
| Main Dashboard | `src/components/Dashboard.jsx` |
| Time Tracking | `src/components/TimeTracking.jsx` |
| Employee List | `src/components/EmployeeList.jsx` |
| DTR Report | `src/components/DTRReport.jsx` |
| Excel Export | `src/utils/excelExport.js` |
| Firebase Config | `src/firebase.js` |

## 🎯 Quick Checklist

- [ ] Firebase project created
- [ ] Firebase config updated in `src/firebase.js`
- [ ] Firestore enabled
- [ ] Auth (Email/Password) enabled
- [ ] Firestore rules configured
- [ ] `npm install` completed
- [ ] `npm run dev` running
- [ ] Test accounts created
- [ ] Time tracking tested
- [ ] Report generation tested
- [ ] Excel export verified

## 📞 Support

For issues:
1. Check SETUP_GUIDE.md
2. Check ARCHITECTURE.md
3. Review console errors (F12)
4. Check Firestore console for data
5. Verify Firebase rules

---

**Happy time tracking!** ⏰✨
