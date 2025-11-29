<%@page contentType="application/json" pageEncoding="UTF-8"%>
<%@page import="java.sql.*" %>
<%@page import="org.json.simple.JSONObject" %>
<%@page import="org.json.simple.JSONArray" %>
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
        
        if ("getProfile".equals(action)) {
            // Get user profile
            PreparedStatement ps = con.prepareStatement(
                "SELECT user_id, name, email, bio, location, profile_image_url FROM users WHERE user_id = ?"
            );
            ps.setInt(1, userId);
            
            ResultSet rs = ps.executeQuery();
            
            if (rs.next()) {
                jsonResponse.put("success", true);
                
                JSONObject user = new JSONObject();
                user.put("userId", rs.getInt("user_id"));
                user.put("name", rs.getString("name"));
                user.put("email", rs.getString("email"));
                user.put("bio", rs.getString("bio") != null ? rs.getString("bio") : "");
                user.put("location", rs.getString("location") != null ? rs.getString("location") : "");
                user.put("profileImageUrl", rs.getString("profile_image_url") != null ? rs.getString("profile_image_url") : "");
                
                jsonResponse.put("user", user);
            } else {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "User not found");
            }
            
            rs.close();
            ps.close();
            
        } else if ("updateProfile".equals(action)) {
            // Update user profile
            String name = request.getParameter("name");
            String email = request.getParameter("email");
            String bio = request.getParameter("bio");
            String location = request.getParameter("location");
            
            PreparedStatement ps = con.prepareStatement(
                "UPDATE users SET name = ?, email = ?, bio = ?, location = ? WHERE user_id = ?"
            );
            ps.setString(1, name);
            ps.setString(2, email);
            ps.setString(3, bio != null ? bio : "");
            ps.setString(4, location != null ? location : "");
            ps.setInt(5, userId);
            
            int result = ps.executeUpdate();
            
            if (result > 0) {
                jsonResponse.put("success", true);
                jsonResponse.put("message", "Profile updated successfully");
                
                // Update session
                session.setAttribute("userName", name);
                session.setAttribute("userEmail", email);
            } else {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "Failed to update profile");
            }
            
            ps.close();
            
        } else if ("deleteAccount".equals(action)) {
            // Delete user account (CASCADE will delete related records)
            PreparedStatement ps = con.prepareStatement(
                "DELETE FROM users WHERE user_id = ?"
            );
            ps.setInt(1, userId);
            
            int result = ps.executeUpdate();
            
            if (result > 0) {
                jsonResponse.put("success", true);
                jsonResponse.put("message", "Account deleted successfully");
                
                // Invalidate session
                session.invalidate();
            } else {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "Failed to delete account");
            }
            
            ps.close();
            
        } else if ("getStats".equals(action)) {
            // Get user statistics
            // Liked songs count
            PreparedStatement likedPs = con.prepareStatement(
                "SELECT COUNT(*) as count FROM liked_songs WHERE user_id = ?"
            );
            likedPs.setInt(1, userId);
            ResultSet likedRs = likedPs.executeQuery();
            int likedCount = 0;
            if (likedRs.next()) {
                likedCount = likedRs.getInt("count");
            }
            likedRs.close();
            likedPs.close();
            
            // Playlists count
            PreparedStatement playlistsPs = con.prepareStatement(
                "SELECT COUNT(*) as count FROM playlists WHERE user_id = ?"
            );
            playlistsPs.setInt(1, userId);
            ResultSet playlistsRs = playlistsPs.executeQuery();
            int playlistsCount = 0;
            if (playlistsRs.next()) {
                playlistsCount = playlistsRs.getInt("count");
            }
            playlistsRs.close();
            playlistsPs.close();
            
            jsonResponse.put("success", true);
            jsonResponse.put("likedSongs", likedCount);
            jsonResponse.put("playlists", playlistsCount);
            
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

