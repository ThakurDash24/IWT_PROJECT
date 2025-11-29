# Vibestream Database Setup Instructions

## Database Configuration
- **Database Name:** `vibestream_db`
- **Host:** `localhost`
- **Port:** `3306`
- **Username:** `root`
- **Password:** `` (empty, adjust as needed)
- **Connection URL:** `jdbc:mysql://localhost:3306/vibestream_db?useSSL=false&serverTimezone=UTC`

## Database Creation
```sql
CREATE DATABASE IF NOT EXISTS vibestream_db;
USE vibestream_db;
```

## Tables Creation

### 1. users Table
Stores user account information.
```sql
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    bio TEXT,
    location VARCHAR(100),
    profile_image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 2. songs Table
Stores song information.
```sql
CREATE TABLE songs (
    song_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    artist VARCHAR(200) NOT NULL,
    genre VARCHAR(50),
    cover_url VARCHAR(500),
    duration INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. playlists Table
Stores user playlists.
```sql
CREATE TABLE playlists (
    playlist_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
```

### 4. playlist_songs Table
Junction table for playlists and songs (many-to-many relationship).
```sql
CREATE TABLE playlist_songs (
    playlist_id INT NOT NULL,
    song_id INT NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (playlist_id, song_id),
    FOREIGN KEY (playlist_id) REFERENCES playlists(playlist_id) ON DELETE CASCADE,
    FOREIGN KEY (song_id) REFERENCES songs(song_id) ON DELETE CASCADE
);
```

### 5. liked_songs Table
Stores user's liked songs.
```sql
CREATE TABLE liked_songs (
    user_id INT NOT NULL,
    song_id INT NOT NULL,
    liked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, song_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (song_id) REFERENCES songs(song_id) ON DELETE CASCADE
);
```

### 6. user_settings Table
Stores user preferences and settings.
```sql
CREATE TABLE user_settings (
    user_id INT PRIMARY KEY,
    public_profile BOOLEAN DEFAULT TRUE,
    show_activity BOOLEAN DEFAULT TRUE,
    allow_followers BOOLEAN DEFAULT TRUE,
    email_notif BOOLEAN DEFAULT TRUE,
    push_notif BOOLEAN DEFAULT TRUE,
    theme VARCHAR(50) DEFAULT 'default',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
```

### 7. user_activity Table (Optional)
Stores user activity logs.
```sql
CREATE TABLE user_activity (
    activity_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    activity_type VARCHAR(50) NOT NULL,
    activity_description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
```

## Sample Data Insertion

### Insert Sample Songs
```sql
INSERT INTO songs (title, artist, genre, cover_url, duration) VALUES
('Blinding Lights', 'The Weeknd', 'romance', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&h=300&fit=crop', 200),
('Perfect', 'Ed Sheeran', 'romance', 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=300&fit=crop', 263),
('Shallow', 'Lady Gaga & Bradley Cooper', 'romance', 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300&h=300&fit=crop', 216),
('First Person Shooter', 'Drake ft. J. Cole', 'hiphop', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop', 248),
('Like That', 'Future, Metro Boomin, Kendrick Lamar', 'hiphop', 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop', 267),
('Bones', 'Imagine Dragons', 'rock', 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=300&h=300&fit=crop', 164),
('The Emptiness Machine', 'Linkin Park', 'rock', 'https://images.unsplash.com/photo-1501612780327-45045538702b?w=300&h=300&fit=crop', 189),
('Clair de Lune', 'Claude Debussy', 'classical', 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=300&h=300&fit=crop', 300),
('Für Elise', 'Ludwig van Beethoven', 'classical', 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=300&h=300&fit=crop', 175),
('Destiny', 'Alesso & SACHA', 'edm', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop', 190),
('Ocean', 'Calvin Harris & Jessie Reyez', 'edm', 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&h=300&fit=crop', 207);
```

## Important Notes

1. **Password Hashing:** For production, use password hashing (BCrypt, SHA-256, etc.). The current implementation stores plain text passwords for simplicity.

2. **Connection Driver:** 
   - For MySQL Connector/J 8.x: Use `com.mysql.cj.jdbc.Driver`
   - For MySQL Connector/J 5.x: Use `com.mysql.jdbc.Driver`

3. **JSON Library:** The JSP files use `org.json.simple.JSONObject` for JSON responses. You need to add `json-simple.jar` to your project:
   - Download from: https://mvnrepository.com/artifact/com.googlecode.json-simple/json-simple/1.1.1
   - Place the JAR file in `web/WEB-INF/lib/` directory
   - In NetBeans: Right-click project → Properties → Libraries → Add JAR/Folder → Select json-simple.jar

4. **Security:** 
   - Change the database password from empty to a secure password
   - Use prepared statements (already implemented)
   - Implement proper session management
   - Add input validation and sanitization

4. **Database User:** Create a dedicated database user with limited privileges instead of using root:
```sql
CREATE USER 'vibestream_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON vibestream_db.* TO 'vibestream_user'@'localhost';
FLUSH PRIVILEGES;
```

## JSP File Structure

The following JSP files need to be created:
1. `login.jsp` - User login
2. `register.jsp` - User registration
3. `userOperations.jsp` - User profile operations (GET, UPDATE)
4. `playlistOperations.jsp` - Playlist CRUD operations
5. `songOperations.jsp` - Song operations (GET songs, like/unlike)
6. `settingsOperations.jsp` - User settings operations

All JSP files should return JSON responses for AJAX calls.

