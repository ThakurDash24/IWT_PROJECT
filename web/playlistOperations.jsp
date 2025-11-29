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
        
        if ("getPlaylists".equals(action)) {
            // Get user's playlists
            PreparedStatement ps = con.prepareStatement(
                "SELECT p.playlist_id, p.name, p.created_at, " +
                "COUNT(ps.song_id) as song_count " +
                "FROM playlists p " +
                "LEFT JOIN playlist_songs ps ON p.playlist_id = ps.playlist_id " +
                "WHERE p.user_id = ? " +
                "GROUP BY p.playlist_id " +
                "ORDER BY p.created_at DESC"
            );
            ps.setInt(1, userId);
            
            ResultSet rs = ps.executeQuery();
            
            JSONArray playlists = new JSONArray();
            while (rs.next()) {
                JSONObject playlist = new JSONObject();
                playlist.put("playlistId", rs.getInt("playlist_id"));
                playlist.put("name", rs.getString("name"));
                playlist.put("songCount", rs.getInt("song_count"));
                playlist.put("createdAt", rs.getTimestamp("created_at").toString());
                playlists.add(playlist);
            }
            
            jsonResponse.put("success", true);
            jsonResponse.put("playlists", playlists);
            
            rs.close();
            ps.close();
            
        } else if ("getPlaylistSongs".equals(action)) {
            // Get songs in a playlist
            String playlistIdStr = request.getParameter("playlistId");
            if (playlistIdStr == null || playlistIdStr.isEmpty()) {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "Playlist ID is required");
            } else {
                int playlistId = Integer.parseInt(playlistIdStr);
                
                // Verify playlist belongs to user
                PreparedStatement verifyPs = con.prepareStatement(
                    "SELECT playlist_id FROM playlists WHERE playlist_id = ? AND user_id = ?"
                );
                verifyPs.setInt(1, playlistId);
                verifyPs.setInt(2, userId);
                ResultSet verifyRs = verifyPs.executeQuery();
                
                if (verifyRs.next()) {
                    PreparedStatement ps = con.prepareStatement(
                        "SELECT s.song_id, s.title, s.artist, s.genre, s.cover_url, s.duration " +
                        "FROM songs s " +
                        "INNER JOIN playlist_songs ps ON s.song_id = ps.song_id " +
                        "WHERE ps.playlist_id = ? " +
                        "ORDER BY ps.added_at DESC"
                    );
                    ps.setInt(1, playlistId);
                    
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
                } else {
                    jsonResponse.put("success", false);
                    jsonResponse.put("message", "Playlist not found or access denied");
                }
                
                verifyRs.close();
                verifyPs.close();
            }
            
        } else if ("createPlaylist".equals(action)) {
            // Create a new playlist
            String name = request.getParameter("name");
            String songIdStr = request.getParameter("songId");
            
            if (name == null || name.isEmpty()) {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "Playlist name is required");
            } else {
                PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO playlists (user_id, name) VALUES (?, ?)",
                    Statement.RETURN_GENERATED_KEYS
                );
                ps.setInt(1, userId);
                ps.setString(2, name);
                
                int result = ps.executeUpdate();
                
                if (result > 0) {
                    ResultSet generatedKeys = ps.getGeneratedKeys();
                    if (generatedKeys.next()) {
                        int playlistId = generatedKeys.getInt(1);
                        
                        // Add song to playlist if provided
                        if (songIdStr != null && !songIdStr.isEmpty()) {
                            int songId = Integer.parseInt(songIdStr);
                            
                            PreparedStatement addSongPs = con.prepareStatement(
                                "INSERT INTO playlist_songs (playlist_id, song_id) VALUES (?, ?)"
                            );
                            addSongPs.setInt(1, playlistId);
                            addSongPs.setInt(2, songId);
                            addSongPs.executeUpdate();
                            addSongPs.close();
                        }
                        
                        jsonResponse.put("success", true);
                        jsonResponse.put("message", "Playlist created successfully");
                        jsonResponse.put("playlistId", playlistId);
                    }
                    generatedKeys.close();
                } else {
                    jsonResponse.put("success", false);
                    jsonResponse.put("message", "Failed to create playlist");
                }
                
                ps.close();
            }
            
        } else if ("addSongToPlaylist".equals(action)) {
            // Add song to playlist
            String playlistIdStr = request.getParameter("playlistId");
            String songIdStr = request.getParameter("songId");
            
            if (playlistIdStr == null || songIdStr == null || 
                playlistIdStr.isEmpty() || songIdStr.isEmpty()) {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "Playlist ID and Song ID are required");
            } else {
                int playlistId = Integer.parseInt(playlistIdStr);
                int songId = Integer.parseInt(songIdStr);
                
                // Verify playlist belongs to user
                PreparedStatement verifyPs = con.prepareStatement(
                    "SELECT playlist_id FROM playlists WHERE playlist_id = ? AND user_id = ?"
                );
                verifyPs.setInt(1, playlistId);
                verifyPs.setInt(2, userId);
                ResultSet verifyRs = verifyPs.executeQuery();
                
                if (verifyRs.next()) {
                    // Check if song already in playlist
                    PreparedStatement checkPs = con.prepareStatement(
                        "SELECT * FROM playlist_songs WHERE playlist_id = ? AND song_id = ?"
                    );
                    checkPs.setInt(1, playlistId);
                    checkPs.setInt(2, songId);
                    ResultSet checkRs = checkPs.executeQuery();
                    
                    if (checkRs.next()) {
                        jsonResponse.put("success", false);
                        jsonResponse.put("message", "Song already in playlist");
                    } else {
                        PreparedStatement addPs = con.prepareStatement(
                            "INSERT INTO playlist_songs (playlist_id, song_id) VALUES (?, ?)"
                        );
                        addPs.setInt(1, playlistId);
                        addPs.setInt(2, songId);
                        addPs.executeUpdate();
                        addPs.close();
                        
                        jsonResponse.put("success", true);
                        jsonResponse.put("message", "Song added to playlist");
                    }
                    
                    checkRs.close();
                    checkPs.close();
                } else {
                    jsonResponse.put("success", false);
                    jsonResponse.put("message", "Playlist not found or access denied");
                }
                
                verifyRs.close();
                verifyPs.close();
            }
            
        } else if ("removeSongFromPlaylist".equals(action)) {
            // Remove song from playlist
            String playlistIdStr = request.getParameter("playlistId");
            String songIdStr = request.getParameter("songId");
            
            if (playlistIdStr == null || songIdStr == null || 
                playlistIdStr.isEmpty() || songIdStr.isEmpty()) {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "Playlist ID and Song ID are required");
            } else {
                int playlistId = Integer.parseInt(playlistIdStr);
                int songId = Integer.parseInt(songIdStr);
                
                // Verify playlist belongs to user
                PreparedStatement verifyPs = con.prepareStatement(
                    "SELECT playlist_id FROM playlists WHERE playlist_id = ? AND user_id = ?"
                );
                verifyPs.setInt(1, playlistId);
                verifyPs.setInt(2, userId);
                ResultSet verifyRs = verifyPs.executeQuery();
                
                if (verifyRs.next()) {
                    PreparedStatement deletePs = con.prepareStatement(
                        "DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?"
                    );
                    deletePs.setInt(1, playlistId);
                    deletePs.setInt(2, songId);
                    deletePs.executeUpdate();
                    deletePs.close();
                    
                    jsonResponse.put("success", true);
                    jsonResponse.put("message", "Song removed from playlist");
                } else {
                    jsonResponse.put("success", false);
                    jsonResponse.put("message", "Playlist not found or access denied");
                }
                
                verifyRs.close();
                verifyPs.close();
            }
            
        } else if ("deletePlaylist".equals(action)) {
            // Delete playlist
            String playlistIdStr = request.getParameter("playlistId");
            
            if (playlistIdStr == null || playlistIdStr.isEmpty()) {
                jsonResponse.put("success", false);
                jsonResponse.put("message", "Playlist ID is required");
            } else {
                int playlistId = Integer.parseInt(playlistIdStr);
                
                // Verify playlist belongs to user
                PreparedStatement verifyPs = con.prepareStatement(
                    "SELECT playlist_id FROM playlists WHERE playlist_id = ? AND user_id = ?"
                );
                verifyPs.setInt(1, playlistId);
                verifyPs.setInt(2, userId);
                ResultSet verifyRs = verifyPs.executeQuery();
                
                if (verifyRs.next()) {
                    PreparedStatement deletePs = con.prepareStatement(
                        "DELETE FROM playlists WHERE playlist_id = ?"
                    );
                    deletePs.setInt(1, playlistId);
                    deletePs.executeUpdate();
                    deletePs.close();
                    
                    jsonResponse.put("success", true);
                    jsonResponse.put("message", "Playlist deleted successfully");
                } else {
                    jsonResponse.put("success", false);
                    jsonResponse.put("message", "Playlist not found or access denied");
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

