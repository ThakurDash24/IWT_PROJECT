# Vibestream Setup Instructions

## Prerequisites
- JDK 8
- NetBeans IDE 8.2
- MySQL Server 5.7 or higher
- MySQL Connector/J 8.4.0 (already included in project)
- GlassFish Server (or compatible Java EE server)

## Step 1: Database Setup

### 1.1 Create Database
1. Open MySQL Command Line or MySQL Workbench
2. Run the following SQL commands:

```sql
CREATE DATABASE IF NOT EXISTS vibestream_db;
USE vibestream_db;
```

### 1.2 Create Tables
Execute the SQL commands from `DATABASE_SETUP.md` file to create all required tables:
- users
- songs
- playlists
- playlist_songs
- liked_songs
- user_settings
- user_activity (optional)

### 1.3 Insert Sample Data
Run the sample data insertion SQL from `DATABASE_SETUP.md` to populate the songs table.

## Step 2: Add JSON Library

The JSP files use `org.json.simple.JSONObject` for JSON responses. You need to add the JSON library:

### Option 1: Download json-simple.jar
1. Download from: https://mvnrepository.com/artifact/com.googlecode.json-simple/json-simple/1.1.1
2. Place the JAR file in `web/WEB-INF/lib/` directory
3. In NetBeans, right-click on the project → Properties → Libraries → Add JAR/Folder
4. Select the json-simple.jar file

### Option 2: Use Maven (if configured)
Add to your `pom.xml`:
```xml
<dependency>
    <groupId>com.googlecode.json-simple</groupId>
    <artifactId>json-simple</artifactId>
    <version>1.1.1</version>
</dependency>
```

## Step 3: Configure Database Connection

### 3.1 Update Database Connection in JSP Files
All JSP files in `web/WEB-INF/` contain database connection strings. Update them if needed:

**Current Configuration:**
- Host: `localhost`
- Port: `3306`
- Database: `vibestream_db`
- Username: `root`
- Password: `` (empty)

**Files to Update:**
- `web/WEB-INF/login.jsp`
- `web/WEB-INF/userOperations.jsp`
- `web/WEB-INF/songOperations.jsp`
- `web/WEB-INF/playlistOperations.jsp`
- `web/WEB-INF/settingsOperations.jsp`

**Example:**
```java
Connection con = DriverManager.getConnection(
    "jdbc:mysql://localhost:3306/vibestream_db?useSSL=false&serverTimezone=UTC",
    "root",
    "your_password_here"
);
```

### 3.2 Update MySQL Driver
For MySQL Connector/J 8.x, the driver is already set to `com.mysql.cj.jdbc.Driver`.
If you're using MySQL Connector/J 5.x, change it to `com.mysql.jdbc.Driver`.

## Step 4: Configure NetBeans Project

### 4.1 Set Up GlassFish Server
1. In NetBeans, go to Tools → Servers
2. Add GlassFish Server if not already added
3. Configure server settings

### 4.2 Configure Project
1. Right-click on project → Properties
2. Under "Libraries", ensure MySQL Connector/J 8.4.0 is included
3. Under "Sources", ensure source encoding is UTF-8
4. Under "Run", configure server and context path

## Step 5: Deploy and Run

### 5.1 Build Project
1. Right-click on project → Clean and Build
2. Ensure no compilation errors

### 5.2 Run Project
1. Right-click on project → Run
2. NetBeans will deploy to GlassFish server
3. Open browser to `http://localhost:8080/Vibestream/`

## Step 6: Test Application

### 6.1 Test Registration
1. Click "Login" button
2. Click "Sign up" link
3. Create a new account
4. Verify account creation in database

### 6.2 Test Login
1. Login with registered credentials
2. Verify session is created
3. Check profile page loads correctly

### 6.3 Test Songs
1. Browse songs on home page
2. Click on a song to play
3. Test like/unlike functionality (requires login)

### 6.4 Test Playlists
1. Create a playlist
2. Add songs to playlist
3. View playlist songs
4. Delete playlist

## Troubleshooting

### Issue: "ClassNotFoundException: org.json.simple.JSONObject"
**Solution:** Add json-simple.jar to `web/WEB-INF/lib/` directory

### Issue: "Cannot connect to database"
**Solution:** 
1. Check MySQL server is running
2. Verify database name, username, and password
3. Check MySQL port (default: 3306)
4. Verify database exists

### Issue: "Driver not found"
**Solution:**
1. Verify MySQL Connector/J is in `web/WEB-INF/lib/`
2. Check driver class name matches your MySQL version
3. For MySQL 8.x: `com.mysql.cj.jdbc.Driver`
4. For MySQL 5.x: `com.mysql.jdbc.Driver`

### Issue: "Session not persisting"
**Solution:**
1. Check server session configuration
2. Verify cookies are enabled in browser
3. Check session timeout settings

### Issue: "AJAX requests failing"
**Solution:**
1. Check browser console for errors
2. Verify JSP files are accessible
3. Check server logs for errors
4. Verify API_BASE path in `api.js` is correct

## File Structure

```
Vibestream/
├── web/
│   ├── index.html          # Main HTML file
│   ├── style.css           # CSS styles
│   ├── script.js           # Main JavaScript
│   ├── api.js              # API helper functions
│   └── WEB-INF/
│       ├── login.jsp                    # Login/Register API
│       ├── userOperations.jsp           # User profile API
│       ├── songOperations.jsp           # Song operations API
│       ├── playlistOperations.jsp       # Playlist operations API
│       ├── settingsOperations.jsp       # Settings API
│       └── lib/
│           ├── mysql-connector-j-8.4.0.jar
│           └── json-simple.jar          # (Need to add)
├── DATABASE_SETUP.md       # Database schema and setup
└── SETUP_INSTRUCTIONS.md   # This file
```

## API Endpoints

All API endpoints are JSP files in `web/WEB-INF/`:

### Authentication
- `login.jsp?action=login` - User login
- `login.jsp?action=register` - User registration

### User Operations
- `userOperations.jsp?action=getProfile` - Get user profile
- `userOperations.jsp?action=updateProfile` - Update user profile
- `userOperations.jsp?action=deleteAccount` - Delete user account
- `userOperations.jsp?action=getStats` - Get user statistics

### Song Operations
- `songOperations.jsp?action=getAllSongs` - Get all songs
- `songOperations.jsp?action=getTrendingSongs` - Get trending songs
- `songOperations.jsp?action=getLikedSongs` - Get user's liked songs
- `songOperations.jsp?action=toggleLike` - Like/unlike song
- `songOperations.jsp?action=checkLikeStatus` - Check if song is liked

### Playlist Operations
- `playlistOperations.jsp?action=getPlaylists` - Get user's playlists
- `playlistOperations.jsp?action=getPlaylistSongs` - Get songs in playlist
- `playlistOperations.jsp?action=createPlaylist` - Create playlist
- `playlistOperations.jsp?action=addSongToPlaylist` - Add song to playlist
- `playlistOperations.jsp?action=removeSongFromPlaylist` - Remove song from playlist
- `playlistOperations.jsp?action=deletePlaylist` - Delete playlist

### Settings Operations
- `settingsOperations.jsp?action=getSettings` - Get user settings
- `settingsOperations.jsp?action=updateSettings` - Update user settings

## Security Notes

1. **Password Security:** Currently, passwords are stored in plain text. For production, implement password hashing (BCrypt, SHA-256, etc.)

2. **SQL Injection:** All queries use PreparedStatement to prevent SQL injection

3. **Session Management:** User sessions are managed using HttpSession

4. **Input Validation:** Add server-side input validation for all user inputs

5. **Error Handling:** Implement proper error handling and logging

## Additional Features to Implement

1. **Password Hashing:** Use BCrypt or similar for password storage
2. **Email Verification:** Add email verification for new accounts
3. **Password Recovery:** Implement password reset functionality
4. **File Upload:** Add profile image upload functionality
5. **Audio Playback:** Integrate actual audio file playback
6. **Search Functionality:** Add search for songs, artists, playlists
7. **Social Features:** Add user following, sharing playlists
8. **Recommendations:** Implement song recommendations based on listening history

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review server logs
3. Check browser console for JavaScript errors
4. Verify database connection and data

## License

This project is for educational purposes.

