# Vibestream Quick Start Guide

## ⚡ Quick Setup (5 Steps)

### Step 1: Create Database
```sql
CREATE DATABASE vibestream_db;
USE vibestream_db;
```
Then run all SQL commands from `DATABASE_SETUP.md` to create tables and insert sample data.

### Step 2: Add JSON Library
1. Download `json-simple-1.1.1.jar` from: https://mvnrepository.com/artifact/com.googlecode.json-simple/json-simple/1.1.1
2. Place it in `web/WEB-INF/lib/` directory
3. In NetBeans: Right-click project → Properties → Libraries → Add JAR/Folder → Select the JAR file

### Step 3: Configure Database Connection
Update database connection in all JSP files in `web/WEB-INF/`:
- Change database name (if different): `vibestream_db`
- Change username (if different): `root`
- Change password: `""` → `"your_password"`

**Files to update:**
- `web/WEB-INF/login.jsp`
- `web/WEB-INF/userOperations.jsp`
- `web/WEB-INF/songOperations.jsp`
- `web/WEB-INF/playlistOperations.jsp`
- `web/WEB-INF/settingsOperations.jsp`

### Step 4: Move JSP Files (IMPORTANT!)
**JSP files in `WEB-INF/` are NOT accessible via URL!**

**Option A: Move to Web Root (Easiest for Development)**
1. Move all JSP files from `web/WEB-INF/` to `web/` directory
2. Update `web/api.js` line 6: `const API_BASE = '';` (already set)

**Option B: Create Servlet Mappings (Better for Production)**
1. Create `web/WEB-INF/web.xml` file
2. Add servlet mappings (see IMPLEMENTATION_SUMMARY.md)
3. Update `web/api.js` line 6: `const API_BASE = 'api/';`

### Step 5: Deploy and Test
1. Clean and Build project in NetBeans
2. Run project (deploys to GlassFish)
3. Open browser to: `http://localhost:8080/Vibestream/`
4. Test registration and login

## ✅ Verification Checklist

- [ ] Database created with all tables
- [ ] Sample data inserted
- [ ] json-simple.jar added to WEB-INF/lib/
- [ ] Database connection configured in JSP files
- [ ] JSP files moved to web root OR servlet mappings created
- [ ] API_BASE path updated in api.js
- [ ] Project builds without errors
- [ ] Application runs successfully
- [ ] Registration works
- [ ] Login works
- [ ] Songs load from database
- [ ] Like/unlike works
- [ ] Playlists work

## 🔧 Common Issues

### Issue: "404 Not Found" when accessing JSP files
**Solution:** Move JSP files from `WEB-INF/` to `web/` root directory

### Issue: "ClassNotFoundException: org.json.simple.JSONObject"
**Solution:** Add json-simple.jar to `web/WEB-INF/lib/` and project libraries

### Issue: "Cannot connect to database"
**Solution:** 
1. Check MySQL server is running
2. Verify database name, username, password in JSP files
3. Test connection using `newjsp.jsp`

### Issue: "Session not persisting"
**Solution:** 
1. Check cookies are enabled in browser
2. Verify session configuration
3. Check server logs

## 📁 File Structure After Setup

```
Vibestream/
├── web/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── api.js
│   ├── login.jsp              ← Moved from WEB-INF/
│   ├── userOperations.jsp     ← Moved from WEB-INF/
│   ├── songOperations.jsp     ← Moved from WEB-INF/
│   ├── playlistOperations.jsp ← Moved from WEB-INF/
│   ├── settingsOperations.jsp ← Moved from WEB-INF/
│   └── WEB-INF/
│       ├── lib/
│       │   ├── mysql-connector-j-8.4.0.jar
│       │   └── json-simple-1.1.1.jar  ← Added
│       └── newjsp.jsp
├── DATABASE_SETUP.md
├── SETUP_INSTRUCTIONS.md
├── IMPLEMENTATION_SUMMARY.md
└── QUICK_START.md
```

## 🎯 Next Steps

1. Test all functionality
2. Add more songs to database
3. Implement password hashing
4. Add input validation
5. Implement error logging
6. Add file upload for profile images
7. Implement audio playback
8. Add search functionality

## 📚 Documentation

- **DATABASE_SETUP.md** - Database schema and SQL scripts
- **SETUP_INSTRUCTIONS.md** - Detailed setup instructions
- **IMPLEMENTATION_SUMMARY.md** - Implementation details
- **QUICK_START.md** - This file

## 🆘 Need Help?

1. Check SETUP_INSTRUCTIONS.md for detailed steps
2. Review IMPLEMENTATION_SUMMARY.md for API details
3. Check server logs for errors
4. Review browser console for JavaScript errors
5. Verify database connection using newjsp.jsp

## ⚠️ Important Notes

1. **JSP File Location:** Files in `WEB-INF/` are NOT accessible. Move them to web root!
2. **JSON Library:** Must add json-simple.jar to WEB-INF/lib/
3. **Database Password:** Update password in all JSP files
4. **Session Management:** Uses HttpSession for user sessions
5. **Security:** Implement password hashing for production

## 🚀 Ready to Go!

Once all steps are complete:
1. Build and deploy project
2. Test registration
3. Test login
4. Test song operations
5. Test playlist operations
6. Test settings

Enjoy your Vibestream application! 🎵

