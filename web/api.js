// API Helper Functions for JSP Backend
// NOTE: If JSP files are in WEB-INF/, they are not directly accessible.
// Option 1: Move JSP files to web root and use: const API_BASE = '';
// Option 2: Create servlet mappings in web.xml and use: const API_BASE = 'api/';
// For development, move JSP files to web root (web/) directory
const API_BASE = '';  // Change this based on your configuration

// Helper function to make AJAX requests
function apiRequest(url, params, method = 'POST') {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(method, url, true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    try {
                        const response = JSON.parse(xhr.responseText);
                        resolve(response);
                    } catch (e) {
                        console.error('JSON parse error:', e);
                        reject({success: false, message: 'Invalid response from server'});
                    }
                } else {
                    reject({success: false, message: 'Server error: ' + xhr.status});
                }
            }
        };
        
        xhr.onerror = function() {
            reject({success: false, message: 'Network error'});
        };
        
        // Build query string
        let queryString = '';
        if (params) {
            const queryParts = [];
            for (const key in params) {
                if (params.hasOwnProperty(key)) {
                    queryParts.push(encodeURIComponent(key) + '=' + encodeURIComponent(params[key]));
                }
            }
            queryString = queryParts.join('&');
        }
        
        if (method === 'POST') {
            xhr.send(queryString);
        } else {
            xhr.send();
        }
    });
}

// Login API
async function loginUser(email, password) {
    try {
        const response = await apiRequest(API_BASE + 'login.jsp', {
            action: 'login',
            email: email,
            password: password
        });
        return response;
    } catch (error) {
        console.error('Login error:', error);
        return error;
    }
}

// Register API
async function registerUser(name, email, password) {
    try {
        const response = await apiRequest(API_BASE + 'login.jsp', {
            action: 'register',
            name: name,
            email: email,
            password: password
        });
        return response;
    } catch (error) {
        console.error('Register error:', error);
        return error;
    }
}

// User Operations API
async function getUserProfile() {
    try {
        const response = await apiRequest(API_BASE + 'userOperations.jsp', {
            action: 'getProfile'
        });
        return response;
    } catch (error) {
        console.error('Get profile error:', error);
        return error;
    }
}

async function updateUserProfile(name, email, bio, location) {
    try {
        const response = await apiRequest(API_BASE + 'userOperations.jsp', {
            action: 'updateProfile',
            name: name,
            email: email,
            bio: bio || '',
            location: location || ''
        });
        return response;
    } catch (error) {
        console.error('Update profile error:', error);
        return error;
    }
}

async function deleteUserAccount() {
    try {
        const response = await apiRequest(API_BASE + 'userOperations.jsp', {
            action: 'deleteAccount'
        });
        return response;
    } catch (error) {
        console.error('Delete account error:', error);
        return error;
    }
}

async function getUserStats() {
    try {
        const response = await apiRequest(API_BASE + 'userOperations.jsp', {
            action: 'getStats'
        });
        return response;
    } catch (error) {
        console.error('Get stats error:', error);
        return error;
    }
}

// Song Operations API
async function getAllSongs(genre = null) {
    try {
        const params = {action: 'getAllSongs'};
        if (genre) params.genre = genre;
        const response = await apiRequest(API_BASE + 'songOperations.jsp', params);
        return response;
    } catch (error) {
        console.error('Get songs error:', error);
        return error;
    }
}

async function getTrendingSongs() {
    try {
        const response = await apiRequest(API_BASE + 'songOperations.jsp', {
            action: 'getTrendingSongs'
        });
        return response;
    } catch (error) {
        console.error('Get trending songs error:', error);
        return error;
    }
}

async function getLikedSongs() {
    try {
        const response = await apiRequest(API_BASE + 'songOperations.jsp', {
            action: 'getLikedSongs'
        });
        return response;
    } catch (error) {
        console.error('Get liked songs error:', error);
        return error;
    }
}

async function toggleLikeSong(songId) {
    try {
        const response = await apiRequest(API_BASE + 'songOperations.jsp', {
            action: 'toggleLike',
            songId: songId
        });
        return response;
    } catch (error) {
        console.error('Toggle like error:', error);
        return error;
    }
}

async function checkLikeStatus(songId) {
    try {
        const response = await apiRequest(API_BASE + 'songOperations.jsp', {
            action: 'checkLikeStatus',
            songId: songId
        });
        return response;
    } catch (error) {
        console.error('Check like status error:', error);
        return error;
    }
}

// Playlist Operations API
async function getPlaylists() {
    try {
        const response = await apiRequest(API_BASE + 'playlistOperations.jsp', {
            action: 'getPlaylists'
        });
        return response;
    } catch (error) {
        console.error('Get playlists error:', error);
        return error;
    }
}

async function getPlaylistSongs(playlistId) {
    try {
        const response = await apiRequest(API_BASE + 'playlistOperations.jsp', {
            action: 'getPlaylistSongs',
            playlistId: playlistId
        });
        return response;
    } catch (error) {
        console.error('Get playlist songs error:', error);
        return error;
    }
}

async function createPlaylist(name, songId = null) {
    try {
        const params = {
            action: 'createPlaylist',
            name: name
        };
        if (songId) params.songId = songId;
        const response = await apiRequest(API_BASE + 'playlistOperations.jsp', params);
        return response;
    } catch (error) {
        console.error('Create playlist error:', error);
        return error;
    }
}

async function addSongToPlaylist(playlistId, songId) {
    try {
        const response = await apiRequest(API_BASE + 'playlistOperations.jsp', {
            action: 'addSongToPlaylist',
            playlistId: playlistId,
            songId: songId
        });
        return response;
    } catch (error) {
        console.error('Add song to playlist error:', error);
        return error;
    }
}

async function removeSongFromPlaylist(playlistId, songId) {
    try {
        const response = await apiRequest(API_BASE + 'playlistOperations.jsp', {
            action: 'removeSongFromPlaylist',
            playlistId: playlistId,
            songId: songId
        });
        return response;
    } catch (error) {
        console.error('Remove song from playlist error:', error);
        return error;
    }
}

async function deletePlaylist(playlistId) {
    try {
        const response = await apiRequest(API_BASE + 'playlistOperations.jsp', {
            action: 'deletePlaylist',
            playlistId: playlistId
        });
        return response;
    } catch (error) {
        console.error('Delete playlist error:', error);
        return error;
    }
}

// Settings Operations API
async function getSettings() {
    try {
        const response = await apiRequest(API_BASE + 'settingsOperations.jsp', {
            action: 'getSettings'
        });
        return response;
    } catch (error) {
        console.error('Get settings error:', error);
        return error;
    }
}

async function updateSettings(settings) {
    try {
        const params = {
            action: 'updateSettings',
            publicProfile: settings.publicProfile ? 'true' : 'false',
            showActivity: settings.showActivity ? 'true' : 'false',
            allowFollowers: settings.allowFollowers ? 'true' : 'false',
            emailNotif: settings.emailNotif ? 'true' : 'false',
            pushNotif: settings.pushNotif ? 'true' : 'false',
            theme: settings.theme || 'default'
        };
        if (settings.currentPassword) params.currentPassword = settings.currentPassword;
        if (settings.newPassword) params.newPassword = settings.newPassword;
        
        const response = await apiRequest(API_BASE + 'settingsOperations.jsp', params);
        return response;
    } catch (error) {
        console.error('Update settings error:', error);
        return error;
    }
}

