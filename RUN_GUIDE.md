# How to Run Vibestream with XAMPP and NetBeans

## 1. Database Setup (XAMPP)
Since you are using XAMPP, we will use it to host the MySQL database.

1.  **Start XAMPP Control Panel**.
2.  Start **Apache** and **MySQL** modules.
3.  Click **Admin** next to MySQL to open phpMyAdmin (or go to `http://localhost/phpmyadmin`).
4.  Click **New** to create a database.
5.  Database name: `vibestream_db`
6.  Click **Create**.
7.  Select the `vibestream_db` database on the left.
8.  Go to the **SQL** tab.
9.  Copy and paste the SQL commands from `DATABASE_SETUP.md` (sections "Tables Creation" and "Sample Data Insertion") to create the tables and insert data.
    *   *Note: You can skip the "Database Creation" part in the SQL since you just created it manually.*

## 2. Project Configuration

### JSP Files Location
I have moved your JSP files from `WEB-INF` to the `web` folder so they can be accessed by your frontend code.

### Dependencies (Crucial Step)
Your code uses `org.json.simple.JSONObject`. You **MUST** add the `json-simple` library for the code to work.

1.  Download `json-simple-1.1.1.jar` from [Maven Repository](https://mvnrepository.com/artifact/com.googlecode.json-simple/json-simple/1.1.1).
2.  Create a folder named `lib` inside `web/WEB-INF/` (i.e., `web/WEB-INF/lib`).
3.  Paste the downloaded jar file into `web/WEB-INF/lib`.
4.  **In NetBeans**:
    *   Right-click your project > **Properties**.
    *   Go to **Libraries**.
    *   Click **Add JAR/Folder**.
    *   Select the `json-simple-1.1.1.jar` you just downloaded.

## 3. Running the Application
1.  Open the project in **NetBeans**.
2.  Right-click the project and select **Run**.
3.  NetBeans should start the **Tomcat** server (or GlassFish) and deploy your application.
4.  The browser will open `index.html`.
5.  Test the Login/Register functionality.

## Troubleshooting
*   **"Class not found: com.mysql.cj.jdbc.Driver"**: This means the MySQL JDBC driver is missing. Add `mysql-connector-j` jar to your library just like you did for `json-simple`. NetBeans usually includes this, but if not, download it.
*   **"Class not found: org.json.simple.JSONObject"**: You missed adding the `json-simple` jar.
*   **Connection Error**: Ensure XAMPP MySQL is running and the password in `login.jsp` (currently empty `""`) matches your XAMPP MySQL root password.
