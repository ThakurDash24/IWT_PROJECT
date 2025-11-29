<%@page contentType="application/json" pageEncoding="UTF-8"%>
<%@page import="java.sql.*" %>
<%@page import="org.json.simple.JSONObject" %>
<%
    response.setContentType("application/json");
    response.setCharacterEncoding("UTF-8");
    
    JSONObject jsonResponse = new JSONObject();
    
    String action = request.getParameter("action");
    
    if ("login".equals(action)) {
        try {
            String email = request.getParameter("email");
            String password = request.getParameter("password");
            
            if (email == null || password == null || email.isEmpty() || password.isEmpty()) {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "Email and password are required");
            } else {
                // Load MySQL Driver
                Class.forName("com.mysql.cj.jdbc.Driver");
                Connection con = DriverManager.getConnection(
                    "jdbc:mysql://localhost:3306/vibestream_db?useSSL=false&serverTimezone=UTC",
                    "root",
                    ""
                );
                
                PreparedStatement ps = con.prepareStatement(
                    "SELECT user_id, name, email, bio, location, profile_image_url FROM users WHERE email = ? AND password = ?"
                );
                ps.setString(1, email);
                ps.setString(2, password);
                
                ResultSet rs = ps.executeQuery();
                
                if (rs.next()) {
                    // User found
                    jsonResponse.put("success", true);
                    jsonResponse.put("message", "Login successful");
                    
                    JSONObject user = new JSONObject();
                    user.put("userId", rs.getInt("user_id"));
                    user.put("name", rs.getString("name"));
                    user.put("email", rs.getString("email"));
                    user.put("bio", rs.getString("bio") != null ? rs.getString("bio") : "");
                    user.put("location", rs.getString("location") != null ? rs.getString("location") : "");
                    user.put("profileImageUrl", rs.getString("profile_image_url") != null ? rs.getString("profile_image_url") : "");
                    
                    jsonResponse.put("user", user);
                    
                    // Store user_id in session
                    session.setAttribute("userId", rs.getInt("user_id"));
                    session.setAttribute("userEmail", rs.getString("email"));
                    session.setAttribute("userName", rs.getString("name"));
                } else {
                    jsonResponse.put("success", false);
                    jsonResponse.put("message", "Invalid email or password");
                }
                
                rs.close();
                ps.close();
                con.close();
            }
        } catch (Exception e) {
            jsonResponse.put("success", false);
            jsonResponse.put("message", "Error: " + e.getMessage());
            e.printStackTrace();
        }
    } else if ("register".equals(action)) {
        try {
            String name = request.getParameter("name");
            String email = request.getParameter("email");
            String password = request.getParameter("password");
            
            if (name == null || email == null || password == null || 
                name.isEmpty() || email.isEmpty() || password.isEmpty()) {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "Name, email and password are required");
            } else {
                // Load MySQL Driver
                Class.forName("com.mysql.cj.jdbc.Driver");
                Connection con = DriverManager.getConnection(
                    "jdbc:mysql://localhost:3306/vibestream_db?useSSL=false&serverTimezone=UTC",
                    "root",
                    ""
                );
                
                // Check if email already exists
                PreparedStatement checkPs = con.prepareStatement(
                    "SELECT user_id FROM users WHERE email = ?"
                );
                checkPs.setString(1, email);
                ResultSet checkRs = checkPs.executeQuery();
                
                if (checkRs.next()) {
                    jsonResponse.put("success", false);
                    jsonResponse.put("message", "Email already exists");
                } else {
                    // Insert new user
                    PreparedStatement insertPs = con.prepareStatement(
                        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
                        Statement.RETURN_GENERATED_KEYS
                    );
                    insertPs.setString(1, name);
                    insertPs.setString(2, email);
                    insertPs.setString(3, password);
                    
                    int result = insertPs.executeUpdate();
                    
                    if (result > 0) {
                        // Get generated user_id
                        ResultSet generatedKeys = insertPs.getGeneratedKeys();
                        if (generatedKeys.next()) {
                            int userId = generatedKeys.getInt(1);
                            
                            // Create default settings
                            PreparedStatement settingsPs = con.prepareStatement(
                                "INSERT INTO user_settings (user_id) VALUES (?)"
                            );
                            settingsPs.setInt(1, userId);
                            settingsPs.executeUpdate();
                            settingsPs.close();
                            
                            jsonResponse.put("success", true);
                            jsonResponse.put("message", "Registration successful");
                            
                            JSONObject user = new JSONObject();
                            user.put("userId", userId);
                            user.put("name", name);
                            user.put("email", email);
                            user.put("bio", "");
                            user.put("location", "");
                            user.put("profileImageUrl", "");
                            
                            jsonResponse.put("user", user);
                            
                            // Store in session
                            session.setAttribute("userId", userId);
                            session.setAttribute("userEmail", email);
                            session.setAttribute("userName", name);
                        }
                        generatedKeys.close();
                    } else {
                        jsonResponse.put("success", false);
                        jsonResponse.put("message", "Registration failed");
                    }
                    
                    insertPs.close();
                }
                
                checkRs.close();
                checkPs.close();
                con.close();
            }
        } catch (Exception e) {
            jsonResponse.put("success", false);
            jsonResponse.put("message", "Error: " + e.getMessage());
            e.printStackTrace();
        }
    } else {
        jsonResponse.put("success", false);
        jsonResponse.put("message", "Invalid action");
    }
    
    out.print(jsonResponse.toString());
    out.flush();
%>

