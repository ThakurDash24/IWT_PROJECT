<%@page contentType="application/json" pageEncoding="UTF-8"%>
<%@page import="java.sql.*" %>
<%@page import="org.json.simple.JSONObject" %>
<%@page import="org.json.simple.JSONArray" %>
<%
    response.setContentType("application/json");
    response.setCharacterEncoding("UTF-8");
    
    JSONObject jsonResponse = new JSONObject();
    
    String action = request.getParameter("action");
    Integer userId = (Integer) session.getAttribute("userId");
    
    try {
        Class.forName("com.mysql.cj.jdbc.Driver");
        Connection con = DriverManager.getConnection(
            "jdbc:mysql://localhost:3306/vibestream_db?useSSL=false&serverTimezone=UTC",
            "root",
            ""
        );
        
        if ("getAllSongs".equals(action)) {
            // Get all songs
            String genre = request.getParameter("genre");
            
            PreparedStatement ps;
            if (genre != null && !genre.isEmpty() && !"all".equals(genre)) {
                ps = con.prepareStatement(
                    "SELECT song_id, title, artist, genre, cover_url, duration FROM songs WHERE genre = ? ORDER BY title"
                );
                ps.setString(1, genre);
            } else {
                ps = con.prepareStatement(
                    "SELECT song_id, title, artist, genre, cover_url, duration FROM songs ORDER BY title"
                );
            }
            
            ResultSet rs = ps.executeQuery();
            
            JSONArray songs = new JSONArray();
            while (rs.next()) {
                JSONObject song = new JSONObject();
                song.put("songId", rs.getInt("song_id"));
                song.put("title", rs.getString("title"));
                song.put("artist", rs.getString("artist"));
                song.put("genre", rs.getString("genre"));
                song.put("coverUrl", rs.getString("cover_url"));
                song.put("duration", rs.getInt("duration"));
                songs.add(song);
            }
            
            jsonResponse.put("success", true);
            jsonResponse.put("songs", songs);
            
            rs.close();
            ps.close();
            
        } else if ("getTrendingSongs".equals(action)) {
            // Get trending songs (songs with most likes)
            PreparedStatement ps = con.prepareStatement(
                "SELECT s.song_id, s.title, s.artist, s.genre, s.cover_url, s.duration, " +
                "COUNT(ls.user_id) as like_count " +
                "FROM songs s " +
                "LEFT JOIN liked_songs ls ON s.song_id = ls.song_id " +
                "GROUP BY s.song_id " +
                "ORDER BY like_count DESC, s.title " +
                "LIMIT 10"
            );
            
            ResultSet rs = ps.executeQuery();
            
            JSONArray songs = new JSONArray();
            while (rs.next()) {
                JSONObject song = new JSONObject();
                song.put("songId", rs.getInt("song_id"));
                song.put("title", rs.getString("title"));
                song.put("artist", rs.getString("artist"));
                song.put("genre", rs.getString("genre"));
                song.put("coverUrl", rs.getString("cover_url"));
                song.put("duration", rs.getInt("duration"));
                songs.add(song);
            }
            
            jsonResponse.put("success", true);
            jsonResponse.put("songs", songs);
            
            rs.close();
            ps.close();
            
        } else if ("getLikedSongs".equals(action)) {
            // Get user's liked songs
            if (userId == null) {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "User not logged in");
            } else {
                PreparedStatement ps = con.prepareStatement(
                    "SELECT s.song_id, s.title, s.artist, s.genre, s.cover_url, s.duration " +
                    "FROM songs s " +
                    "INNER JOIN liked_songs ls ON s.song_id = ls.song_id " +
                    "WHERE ls.user_id = ? " +
                    "ORDER BY ls.liked_at DESC"
                );
                ps.setInt(1, userId);
                
                ResultSet rs = ps.executeQuery();
                
                JSONArray songs = new JSONArray();
                while (rs.next()) {
                    JSONObject song = new JSONObject();
                    song.put("songId", rs.getInt("song_id"));
                    song.put("title", rs.getString("title"));
                    song.put("artist", rs.getString("artist"));
                    song.put("genre", rs.getString("genre"));
                    song.put("coverUrl", rs.getString("cover_url"));
                    song.put("duration", rs.getInt("duration"));
                    songs.add(song);
                }
                
                jsonResponse.put("success", true);
                jsonResponse.put("songs", songs);
                
                rs.close();
                ps.close();
            }
            
        } else if ("toggleLike".equals(action)) {
            // Toggle like/unlike song
            if (userId == null) {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "User not logged in");
            } else {
                String songIdStr = request.getParameter("songId");
                if (songIdStr == null || songIdStr.isEmpty()) {
                    jsonResponse.put("success", false);
                    jsonResponse.put("message", "Song ID is required");
                } else {
                    int songId = Integer.parseInt(songIdStr);
                    
                    // Check if already liked
                    PreparedStatement checkPs = con.prepareStatement(
                        "SELECT * FROM liked_songs WHERE user_id = ? AND song_id = ?"
                    );
                    checkPs.setInt(1, userId);
                    checkPs.setInt(2, songId);
                    ResultSet checkRs = checkPs.executeQuery();
                    
                    if (checkRs.next()) {
                        // Unlike
                        PreparedStatement deletePs = con.prepareStatement(
                            "DELETE FROM liked_songs WHERE user_id = ? AND song_id = ?"
                        );
                        deletePs.setInt(1, userId);
                        deletePs.setInt(2, songId);
                        deletePs.executeUpdate();
                        deletePs.close();
                        
                        jsonResponse.put("success", true);
                        jsonResponse.put("liked", false);
                        jsonResponse.put("message", "Song unliked");
                    } else {
                        // Like
                        PreparedStatement insertPs = con.prepareStatement(
                            "INSERT INTO liked_songs (user_id, song_id) VALUES (?, ?)"
                        );
                        insertPs.setInt(1, userId);
                        insertPs.setInt(2, songId);
                        insertPs.executeUpdate();
                        insertPs.close();
                        
                        jsonResponse.put("success", true);
                        jsonResponse.put("liked", true);
                        jsonResponse.put("message", "Song liked");
                    }
                    
                    checkRs.close();
                    checkPs.close();
                }
            }
            
        } else if ("checkLikeStatus".equals(action)) {
            // Check if song is liked by user
            if (userId == null) {
                jsonResponse.put("liked", false);
            } else {
                String songIdStr = request.getParameter("songId");
                if (songIdStr != null && !songIdStr.isEmpty()) {
                    int songId = Integer.parseInt(songIdStr);
                    
                    PreparedStatement ps = con.prepareStatement(
                        "SELECT * FROM liked_songs WHERE user_id = ? AND song_id = ?"
                    );
                    ps.setInt(1, userId);
                    ps.setInt(2, songId);
                    ResultSet rs = ps.executeQuery();
                    
                    jsonResponse.put("liked", rs.next());
                    
                    rs.close();
                    ps.close();
                } else {
                    jsonResponse.put("liked", false);
                }
            }
            jsonResponse.put("success", true);
            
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

