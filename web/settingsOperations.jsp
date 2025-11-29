<%@page contentType="application/json" pageEncoding="UTF-8"%>
<%@page import="java.sql.*" %>
<%@page import="org.json.simple.JSONObject" %>
<%
    response.setContentType("application/json");
    response.setCharacterEncoding("UTF-8");
    
    JSONObject jsonResponse = new JSONObject();
    
    // Check if user is logged in
    Integer userId = (Integer) session.getAttribute("userId");
    if (userId == null) {
        jsonResponse.put("success", false);
        jsonResponse.put("message", "User not logged in");
        out.print(jsonResponse.toString());
        out.flush();
        return;
    }
    
    String action = request.getParameter("action");
    
    try {
        Class.forName("com.mysql.cj.jdbc.Driver");
        Connection con = DriverManager.getConnection(
            "jdbc:mysql://localhost:3306/vibestream_db?useSSL=false&serverTimezone=UTC",
            "root",
            ""
        );
        
        if ("getSettings".equals(action)) {
            // Get user settings
            PreparedStatement ps = con.prepareStatement(
                "SELECT public_profile, show_activity, allow_followers, email_notif, push_notif, theme " +
                "FROM user_settings WHERE user_id = ?"
            );
            ps.setInt(1, userId);
            
            ResultSet rs = ps.executeQuery();
            
            if (rs.next()) {
                jsonResponse.put("success", true);
                jsonResponse.put("publicProfile", rs.getBoolean("public_profile"));
                jsonResponse.put("showActivity", rs.getBoolean("show_activity"));
                jsonResponse.put("allowFollowers", rs.getBoolean("allow_followers"));
                jsonResponse.put("emailNotif", rs.getBoolean("email_notif"));
                jsonResponse.put("pushNotif", rs.getBoolean("push_notif"));
                jsonResponse.put("theme", rs.getString("theme") != null ? rs.getString("theme") : "default");
            } else {
                // Create default settings if not exists
                PreparedStatement insertPs = con.prepareStatement(
                    "INSERT INTO user_settings (user_id) VALUES (?)"
                );
                insertPs.setInt(1, userId);
                insertPs.executeUpdate();
                insertPs.close();
                
                jsonResponse.put("success", true);
                jsonResponse.put("publicProfile", true);
                jsonResponse.put("showActivity", true);
                jsonResponse.put("allowFollowers", true);
                jsonResponse.put("emailNotif", true);
                jsonResponse.put("pushNotif", true);
                jsonResponse.put("theme", "default");
            }
            
            rs.close();
            ps.close();
            
        } else if ("updateSettings".equals(action)) {
            // Update user settings
            String publicProfile = request.getParameter("publicProfile");
            String showActivity = request.getParameter("showActivity");
            String allowFollowers = request.getParameter("allowFollowers");
            String emailNotif = request.getParameter("emailNotif");
            String pushNotif = request.getParameter("pushNotif");
            String theme = request.getParameter("theme");
            String currentPassword = request.getParameter("currentPassword");
            String newPassword = request.getParameter("newPassword");
            
            // Update settings
            PreparedStatement ps = con.prepareStatement(
                "UPDATE user_settings SET " +
                "public_profile = ?, show_activity = ?, allow_followers = ?, " +
                "email_notif = ?, push_notif = ?, theme = ? " +
                "WHERE user_id = ?"
            );
            ps.setBoolean(1, "true".equals(publicProfile));
            ps.setBoolean(2, "true".equals(showActivity));
            ps.setBoolean(3, "true".equals(allowFollowers));
            ps.setBoolean(4, "true".equals(emailNotif));
            ps.setBoolean(5, "true".equals(pushNotif));
            ps.setString(6, theme != null ? theme : "default");
            ps.setInt(7, userId);
            
            int result = ps.executeUpdate();
            
            if (result > 0) {
                jsonResponse.put("success", true);
                jsonResponse.put("message", "Settings updated successfully");
            } else {
                // Create settings if not exists
                PreparedStatement insertPs = con.prepareStatement(
                    "INSERT INTO user_settings (user_id, public_profile, show_activity, allow_followers, email_notif, push_notif, theme) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?)"
                );
                insertPs.setInt(1, userId);
                insertPs.setBoolean(2, "true".equals(publicProfile));
                insertPs.setBoolean(3, "true".equals(showActivity));
                insertPs.setBoolean(4, "true".equals(allowFollowers));
                insertPs.setBoolean(5, "true".equals(emailNotif));
                insertPs.setBoolean(6, "true".equals(pushNotif));
                insertPs.setString(7, theme != null ? theme : "default");
                insertPs.executeUpdate();
                insertPs.close();
                
                jsonResponse.put("success", true);
                jsonResponse.put("message", "Settings created successfully");
            }
            
            ps.close();
            
            // Update password if provided
            if (currentPassword != null && newPassword != null && 
                !currentPassword.isEmpty() && !newPassword.isEmpty()) {
                // Verify current password
                PreparedStatement verifyPs = con.prepareStatement(
                    "SELECT password FROM users WHERE user_id = ? AND password = ?"
                );
                verifyPs.setInt(1, userId);
                verifyPs.setString(2, currentPassword);
                ResultSet verifyRs = verifyPs.executeQuery();
                
                if (verifyRs.next()) {
                    // Update password
                    PreparedStatement updatePasswordPs = con.prepareStatement(
                        "UPDATE users SET password = ? WHERE user_id = ?"
                    );
                    updatePasswordPs.setString(1, newPassword);
                    updatePasswordPs.setInt(2, userId);
                    updatePasswordPs.executeUpdate();
                    updatePasswordPs.close();
                    
                    jsonResponse.put("passwordUpdated", true);
                    jsonResponse.put("message", "Settings and password updated successfully");
                } else {
                    jsonResponse.put("passwordUpdated", false);
                    jsonResponse.put("passwordError", "Current password is incorrect");
                }
                
                verifyRs.close();
                verifyPs.close();
            }
            
        } else {
            jsonResponse.put("success", false);
            jsonResponse.put("message", "Invalid action");
        }
        
        con.close();
        
    } catch (Exception e) {
        jsonResponse.put("success", false);
        jsonResponse.put("message", "Error: " + e.getMessage());
        e.printStackTrace();
    }
    
    out.print(jsonResponse.toString());
    out.flush();
%>

