// Theme selection
const themeButtons = document.querySelectorAll('.theme-btn');
const body = document.body;

themeButtons.forEach(button => {
    button.addEventListener('click', function () {
        const theme = this.getAttribute('data-theme');
        body.className = '';
        body.classList.add(`theme-${theme}`);
        themeButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        window.currentTheme = theme;

        if (isLoggedIn) {
            saveToLocalStorage();
        }
    });
});

// Navigation
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.page-section');

navLinks.forEach(link => {
    link.addEventListener('click', function (e) {
        e.preventDefault();
        const page = this.getAttribute('data-page');
        navLinks.forEach(l => l.classList.remove('active'));
        this.classList.add('active');
        sections.forEach(section => section.classList.remove('active'));
        document.getElementById(page).classList.add('active');
    });
});

// Music Player
let isPlaying = false;
let currentProgress = 0;
let songDuration = 225;
let progressInterval;
let currentSong = null;

function playSong(title, artist, coverUrl, songId, duration) {
    currentSong = {
        title,
        artist,
        coverUrl,
        songId: songId || null,
        duration: duration || 225
    };

    if (duration) {
        songDuration = duration;
    }

    document.getElementById('trackTitle').textContent = title;
    document.getElementById('trackArtist').textContent = artist;
    document.getElementById('fullPlayerTitle').textContent = title;
    document.getElementById('fullPlayerArtist').textContent = artist;

    if (coverUrl) {
        const miniCoverEl = document.getElementById('miniCover');
        if (miniCoverEl) {
            miniCoverEl.innerHTML = `<img src="${coverUrl}" alt="Cover">`;
        }
        const fullCoverEl = document.getElementById('fullPlayerCover');
        if (fullCoverEl) {
            fullCoverEl.src = coverUrl;
        }
    }

    // Update like button state
    updateLikeButton();

    isPlaying = true;
    const playBtn = document.getElementById('playBtn');
    const fullPlayBtn = document.getElementById('fullPlayBtn');
    if (playBtn) playBtn.textContent = '⏸️';
    if (fullPlayBtn) fullPlayBtn.textContent = '⏸️';
    currentProgress = 0;
    updateProgress();
    startProgress();
}

function togglePlay() {
    isPlaying = !isPlaying;
    const playIcon = isPlaying ? '⏸️' : '▶️';
    document.getElementById('playBtn').textContent = playIcon;
    document.getElementById('fullPlayBtn').textContent = playIcon;

    if (isPlaying) {
        startProgress();
    } else {
        stopProgress();
    }
}

function startProgress() {
    stopProgress();
    progressInterval = setInterval(() => {
        if (currentProgress < songDuration) {
            currentProgress += 1;
            updateProgress();
        } else {
            nextTrack();
        }
    }, 1000);
}

function stopProgress() {
    if (progressInterval) {
        clearInterval(progressInterval);
    }
}

function updateProgress() {
    const percentage = (currentProgress / songDuration) * 100;
    document.getElementById('progressFill').style.width = percentage + '%';
    document.getElementById('fullProgressFill').style.width = percentage + '%';
    document.getElementById('currentTime').textContent = formatTime(currentProgress);
    document.getElementById('totalTime').textContent = formatTime(songDuration);
    document.getElementById('fullCurrentTime').textContent = formatTime(currentProgress);
    document.getElementById('fullTotalTime').textContent = formatTime(songDuration);
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins + ':' + (secs < 10 ? '0' : '') + secs;
}

function seekTo(event) {
    const progressBar = event.currentTarget;
    const clickPosition = event.offsetX;
    const barWidth = progressBar.offsetWidth;
    const percentage = clickPosition / barWidth;
    currentProgress = Math.floor(percentage * songDuration);
    updateProgress();
}

function setVolume(event) {
    const volumeBar = event.currentTarget;
    const clickPosition = event.offsetX;
    const barWidth = volumeBar.offsetWidth;
    const percentage = (clickPosition / barWidth) * 100;
    document.getElementById('volumeFill').style.width = percentage + '%';
    document.getElementById('fullVolumeFill').style.width = percentage + '%';
}

const allSongs = [
    { title: 'Blinding Lights', artist: 'The Weeknd', cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=100&h=100&fit=crop', duration: 200 },
    { title: 'Perfect', artist: 'Ed Sheeran', cover: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=100&h=100&fit=crop', duration: 263 },
    { title: 'Shallow', artist: 'Lady Gaga & Bradley Cooper', cover: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=100&h=100&fit=crop', duration: 216 },
    { title: 'First Person Shooter', artist: 'Drake ft. J. Cole', cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop', duration: 248 },
    { title: 'Like That', artist: 'Future, Metro Boomin, Kendrick Lamar', cover: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=100&h=100&fit=crop', duration: 267 },
    { title: 'Bones', artist: 'Imagine Dragons', cover: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=100&h=100&fit=crop', duration: 164 },
    { title: 'The Emptiness Machine', artist: 'Linkin Park', cover: 'https://images.unsplash.com/photo-1501612780327-45045538702b?w=100&h=100&fit=crop', duration: 189 },
    { title: 'Clair de Lune', artist: 'Claude Debussy', cover: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=100&h=100&fit=crop', duration: 300 },
    { title: 'Für Elise', artist: 'Ludwig van Beethoven', cover: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=100&h=100&fit=crop', duration: 175 },
    { title: 'Destiny', artist: 'Alesso & SACHA', cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=100&h=100&fit=crop', duration: 190 },
    { title: 'Ocean', artist: 'Calvin Harris & Jessie Reyez', cover: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=100&h=100&fit=crop', duration: 207 }
];

let currentSongIndex = 0;

function previousTrack() {
    currentSongIndex = (currentSongIndex - 1 + allSongs.length) % allSongs.length;
    const song = allSongs[currentSongIndex];
    songDuration = song.duration;
    playSong(song.title, song.artist, song.cover);
}

function nextTrack() {
    currentSongIndex = (currentSongIndex + 1) % allSongs.length;
    const song = allSongs[currentSongIndex];
    songDuration = song.duration;
    playSong(song.title, song.artist, song.cover);
}

// Full Screen Player
function openFullPlayer() {
    document.getElementById('fullPlayer').classList.add('active');
}

function closeFullPlayer() {
    document.getElementById('fullPlayer').classList.remove('active');
}

// Like Functionality
let likedSongs = [];

async function toggleLike() {
    if (!currentSong) {
        alert('Please play a song first!');
        return;
    }

    if (!isLoggedIn) {
        alert('Please login to like songs');
        return;
    }

    // Find songId from currentSong
    const songId = currentSong.songId;
    if (!songId) {
        alert('Song ID not found');
        return;
    }

    try {
        const response = await toggleLikeSong(songId);

        if (response.success) {
            // Update local liked songs array
            if (response.liked) {
                if (!likedSongs.find(s => s.songId === songId)) {
                    likedSongs.push(currentSong);
                }
            } else {
                likedSongs = likedSongs.filter(s => s.songId !== songId);
            }

            updateLikeButton();
            updateLikedSongsCount();

            // Reload liked songs display
            renderLikedSongs();

            // Reload user stats
            const statsResponse = await getUserStats();
            if (statsResponse.success) {
                document.getElementById('likedSongsStatCount').textContent = statsResponse.likedSongs || 0;
            }
        } else {
            alert(response.message || 'Failed to like/unlike song');
        }
    } catch (error) {
        console.error('Toggle like error:', error);
        alert('An error occurred. Please try again.');
    }
}

async function updateLikeButton() {
    if (!currentSong) return;

    if (!isLoggedIn) {
        document.getElementById('likeIcon').textContent = '🤍';
        document.getElementById('miniLikeIcon').textContent = '🤍';
        return;
    }

    const songId = currentSong.songId;
    if (!songId) {
        document.getElementById('likeIcon').textContent = '🤍';
        document.getElementById('miniLikeIcon').textContent = '🤍';
        return;
    }

    try {
        const response = await checkLikeStatus(songId);
        if (response.success) {
            const likeIcon = response.liked ? '❤️' : '🤍';
            document.getElementById('likeIcon').textContent = likeIcon;
            document.getElementById('miniLikeIcon').textContent = likeIcon;
        }
    } catch (error) {
        console.error('Check like status error:', error);
        // Fallback to local check
        const isLiked = likedSongs.some(s => s.songId === songId);
        const likeIcon = isLiked ? '❤️' : '🤍';
        document.getElementById('likeIcon').textContent = likeIcon;
        document.getElementById('miniLikeIcon').textContent = likeIcon;
    }
}

function updateLikedSongsCount() {
    const count = likedSongs.length;
    document.getElementById('likedSongsStatCount').textContent = count;
    document.getElementById('likedSongsCount').textContent = `${count} songs`;
}

function renderLikedSongs(showAll = false) {
    const container = document.getElementById('likedSongsContainer');
    if (!container) return;

    if (!isLoggedIn || likedSongs.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No liked songs yet. Start liking songs!</p>';
        return;
    }

    // Check if songs list already exists and is visible
    const existingSongsDiv = document.getElementById('liked-songs-list');
    const isCurrentlyVisible = existingSongsDiv && existingSongsDiv.classList.contains('show');

    // Determine content to show
    let songsContent;
    if (!isCurrentlyVisible && !showAll) {
        // Collapsed state - show placeholder
        songsContent = '<p style="text-align: center; color: var(--text-secondary); padding: 1rem;">Click to load songs...</p>';
    } else {
        // Expanded state - show songs
        const displayCount = showAll ? likedSongs.length : 2;
        const songsToShow = likedSongs.slice(0, displayCount);
        const hasMore = likedSongs.length > displayCount;

        const songsHtml = songsToShow.map(song => {
            const title = escapeHtml(song.title);
            const artist = escapeHtml(song.artist);
            const coverUrl = song.coverUrl || 'https://via.placeholder.com/50';
            const songId = song.songId || 0;
            const duration = song.duration || 225;
            return `
                <div class="playlist-song" style="display: flex; align-items: center; padding: 0.75rem; border-bottom: 1px solid var(--border-color); cursor: pointer;" 
                     onclick="playSong('${title.replace(/'/g, "\\'")}', '${artist.replace(/'/g, "\\'")}', '${coverUrl}', ${songId}, ${duration})">
                    <img src="${coverUrl}" alt="Cover" style="width: 50px; height: 50px; border-radius: 4px; margin-right: 1rem; object-fit: cover;">
                    <div style="flex: 1;">
                        <div style="font-weight: 500; color: var(--text-primary);">${title}</div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary);">${artist}</div>
                    </div>
                    <div style="font-size: 0.875rem; color: var(--text-secondary);">${formatTime(duration)}</div>
                </div>
            `;
        }).join('');

        const loadMoreButton = hasMore ? `
            <div style="text-align: center; padding: 1.5rem 1rem;">
                <button onclick="renderLikedSongs(true)" 
                        style="padding: 0.75rem 2rem; 
                               background: rgba(99, 102, 241, 0.15); 
                               backdrop-filter: blur(10px); 
                               -webkit-backdrop-filter: blur(10px);
                               color: #6366f1; 
                               border: 1px solid rgba(99, 102, 241, 0.3); 
                               border-radius: 8px; 
                               cursor: pointer; 
                               font-size: 0.875rem; 
                               font-weight: 600; 
                               transition: all 0.3s ease;
                               box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                               display: inline-flex;
                               align-items: center;
                               gap: 0.5rem;" 
                        onmouseover="this.style.background='rgba(99, 102, 241, 0.25)'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 12px rgba(99, 102, 241, 0.2)';" 
                        onmouseout="this.style.background='rgba(99, 102, 241, 0.15)'; this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 6px rgba(0, 0, 0, 0.1)';">
                    <span>Load More</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                    <span style="opacity: 0.8;">(${likedSongs.length - displayCount})</span>
                </button>
            </div>
        ` : '';

        songsContent = songsHtml + loadMoreButton;
    }

    container.innerHTML = `
        <div class="playlist-item">
            <div class="playlist-header" onclick="toggleLikedSongs()" style="cursor: pointer;">
                <div class="playlist-name">❤️ Liked Songs</div>
                <div class="playlist-count">${likedSongs.length} songs</div>
            </div>
            <div class="playlist-songs" id="liked-songs-list">
                ${songsContent}
            </div>
        </div>
    `;
}

function toggleLikedSongs() {
    const songsDiv = document.getElementById('liked-songs-list');
    if (!songsDiv) return;

    if (songsDiv.classList.contains('show')) {
        // Collapse
        songsDiv.classList.remove('show');
        songsDiv.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 1rem;">Click to load songs...</p>';
    } else {
        // Expand - add show class and render songs
        songsDiv.classList.add('show');

        // Render the songs
        const displayCount = 2;
        const songsToShow = likedSongs.slice(0, displayCount);
        const hasMore = likedSongs.length > displayCount;

        const songsHtml = songsToShow.map(song => {
            const title = escapeHtml(song.title);
            const artist = escapeHtml(song.artist);
            const coverUrl = song.coverUrl || 'https://via.placeholder.com/50';
            const songId = song.songId || 0;
            const duration = song.duration || 225;
            return `
                <div class="playlist-song" style="display: flex; align-items: center; padding: 0.75rem; border-bottom: 1px solid var(--border-color); cursor: pointer;" 
                     onclick="playSong('${title.replace(/'/g, "\\'")}', '${artist.replace(/'/g, "\\'")}', '${coverUrl}', ${songId}, ${duration})">
                    <img src="${coverUrl}" alt="Cover" style="width: 50px; height: 50px; border-radius: 4px; margin-right: 1rem; object-fit: cover;">
                    <div style="flex: 1;">
                        <div style="font-weight: 500; color: var(--text-primary);">${title}</div>
                        <div style="font-size: 0.875rem; color: var(--text-secondary);">${artist}</div>
                    </div>
                    <div style="font-size: 0.875rem; color: var(--text-secondary);">${formatTime(duration)}</div>
                </div>
            `;
        }).join('');

        const loadMoreButton = hasMore ? `
            <div style="text-align: center; padding: 1.5rem 1rem;">
                <button onclick="renderLikedSongs(true)" 
                        style="padding: 0.75rem 2rem; 
                               background: rgba(99, 102, 241, 0.15); 
                               backdrop-filter: blur(10px); 
                               -webkit-backdrop-filter: blur(10px);
                               color: #6366f1; 
                               border: 1px solid rgba(99, 102, 241, 0.3); 
                               border-radius: 8px; 
                               cursor: pointer; 
                               font-size: 0.875rem; 
                               font-weight: 600; 
                               transition: all 0.3s ease;
                               box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                               display: inline-flex;
                               align-items: center;
                               gap: 0.5rem;" 
                        onmouseover="this.style.background='rgba(99, 102, 241, 0.25)'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 12px rgba(99, 102, 241, 0.2)';" 
                        onmouseout="this.style.background='rgba(99, 102, 241, 0.15)'; this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 6px rgba(0, 0, 0, 0.1)';">
                    <span>Load More</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                    <span style="opacity: 0.8;">(${likedSongs.length - displayCount})</span>
                </button>
            </div>
        ` : '';

        songsDiv.innerHTML = songsHtml + loadMoreButton;
    }
}

// Playlist Management
let userPlaylists = [];
let playlistSongsCache = {}; // Store songs for each playlist
let songToAdd = null;

function showPlaylistModal() {
    if (!currentSong) {
        alert('Please play a song first!');
        return;
    }

    songToAdd = currentSong;
    renderPlaylistsList();
    document.getElementById('playlistModal').style.display = 'block';
}

function closePlaylistModal() {
    document.getElementById('playlistModal').style.display = 'none';
    songToAdd = null;
}

function showCreatePlaylist() {
    closePlaylistModal();
    document.getElementById('createPlaylistModal').style.display = 'block';
}

function closeCreatePlaylist() {
    document.getElementById('createPlaylistModal').style.display = 'none';
    document.getElementById('playlistName').value = '';
}

async function handleCreatePlaylist(event) {
    event.preventDefault();

    if (!isLoggedIn) {
        alert('Please login to create playlists');
        return;
    }

    const playlistName = document.getElementById('playlistName').value.trim();

    if (playlistName) {
        const songId = songToAdd ? songToAdd.songId : null;

        const submitBtn = event.target.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Creating...';
        submitBtn.disabled = true;

        try {
            const response = await createPlaylist(playlistName, songId);

            if (response.success) {
                // Reload playlists
                const playlistsResponse = await getPlaylists();
                if (playlistsResponse.success) {
                    userPlaylists = playlistsResponse.playlists || [];
                    renderUserPlaylists();

                    const statsResponse = await getUserStats();
                    if (statsResponse.success) {
                        document.getElementById('playlistsCount').textContent = statsResponse.playlists || 0;
                    }
                }

                closeCreatePlaylist();

                if (songToAdd) {
                    alert(`"${songToAdd.title}" added to "${playlistName}"!`);
                    songToAdd = null;
                } else {
                    alert(`Playlist "${playlistName}" created successfully!`);
                }
            } else {
                alert(response.message || 'Failed to create playlist');
            }
        } catch (error) {
            console.error('Create playlist error:', error);
            alert('An error occurred. Please try again.');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }
}

function renderPlaylistsList() {
    const container = document.getElementById('playlistsList');

    if (!isLoggedIn || userPlaylists.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No playlists yet. Create one!</p>';
        return;
    }

    container.innerHTML = userPlaylists.map(playlist => `
        <div class="playlist-option" onclick="addSongToPlaylistById(${playlist.playlistId})">
            <div class="playlist-option-name">${escapeHtml(playlist.name)}</div>
            <div class="playlist-option-count">${playlist.songCount || 0} songs</div>
        </div>
    `).join('');
}

async function addSongToPlaylistById(playlistId) {
    if (!songToAdd) return;

    if (!isLoggedIn) {
        alert('Please login to add songs to playlists');
        return;
    }

    const songId = songToAdd.songId;
    if (!songId) {
        alert('Song ID not found');
        return;
    }

    try {
        const response = await addSongToPlaylist(playlistId, songId);

        if (response.success) {
            alert(`"${songToAdd.title}" added to playlist!`);

            // Reload playlists
            const playlistsResponse = await getPlaylists();
            if (playlistsResponse.success) {
                userPlaylists = playlistsResponse.playlists || [];
                renderUserPlaylists();
            }
        } else {
            alert(response.message || 'Failed to add song to playlist');
        }
    } catch (error) {
        console.error('Add song to playlist error:', error);
        alert('An error occurred. Please try again.');
    }

    closePlaylistModal();
}

async function renderUserPlaylists() {
    const container = document.getElementById('userPlaylistsContainer');

    if (!isLoggedIn || userPlaylists.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No playlists yet. Add songs to create playlists!</p>';
        return;
    }

    container.innerHTML = userPlaylists.map(playlist => `
        <div class="playlist-item">
            <div class="playlist-header" onclick="togglePlaylistSongs(${playlist.playlistId})">
                <div class="playlist-name">${escapeHtml(playlist.name)}</div>
                <div class="playlist-count">${playlist.songCount || 0} songs</div>
            </div>
            <div class="playlist-songs" id="playlist-songs-${playlist.playlistId}">
                <p style="text-align: center; color: var(--text-secondary); padding: 1rem;">Click to load songs...</p>
            </div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function togglePlaylistSongs(playlistId) {
    const songsDiv = document.getElementById(`playlist-songs-${playlistId}`);
    if (!songsDiv) return;

    const isVisible = songsDiv.classList.contains('show');

    if (!isVisible) {
        // Load songs for this playlist
        songsDiv.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 1rem;">Loading...</p>';
        songsDiv.classList.add('show');

        try {
            const response = await getPlaylistSongs(playlistId);
            if (response.success && response.songs) {
                if (response.songs.length === 0) {
                    songsDiv.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 1rem;">No songs in this playlist</p>';
                } else {
                    // Cache the songs for this playlist
                    playlistSongsCache[playlistId] = response.songs;
                    renderPlaylistSongs(playlistId, false);
                }
            } else {
                songsDiv.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 1rem;">Failed to load songs</p>';
            }
        } catch (error) {
            console.error('Load playlist songs error:', error);
            songsDiv.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 1rem;">Error loading songs</p>';
        }
    } else {
        songsDiv.classList.remove('show');
    }
}

function renderPlaylistSongs(playlistId, showAll = false) {
    const songsDiv = document.getElementById(`playlist-songs-${playlistId}`);
    if (!songsDiv) return;

    const songs = playlistSongsCache[playlistId];
    if (!songs) return;

    const displayCount = showAll ? songs.length : 2;
    const songsToShow = songs.slice(0, displayCount);
    const hasMore = songs.length > displayCount;

    const songsHtml = songsToShow.map(song => {
        const title = escapeHtml(song.title);
        const artist = escapeHtml(song.artist);
        const coverUrl = song.coverUrl || 'https://via.placeholder.com/50';
        const songId = song.songId || 0;
        const duration = song.duration || 225;
        return `
            <div class="playlist-song" style="display: flex; align-items: center; padding: 0.75rem; border-bottom: 1px solid var(--border-color); cursor: pointer;" 
                 onclick="playSong('${title.replace(/'/g, "\\'")}', '${artist.replace(/'/g, "\\'")}', '${coverUrl}', ${songId}, ${duration})">
                <img src="${coverUrl}" alt="Cover" style="width: 50px; height: 50px; border-radius: 4px; margin-right: 1rem; object-fit: cover;">
                <div style="flex: 1;">
                    <div style="font-weight: 500; color: var(--text-primary);">${title}</div>
                    <div style="font-size: 0.875rem; color: var(--text-secondary);">${artist}</div>
                </div>
                <div style="font-size: 0.875rem; color: var(--text-secondary);">${formatTime(duration)}</div>
            </div>
        `;
    }).join('');

    const loadMoreButton = hasMore ? `
        <div style="text-align: center; padding: 1.5rem 1rem;">
            <button onclick="event.stopPropagation(); renderPlaylistSongs(${playlistId}, true)" 
                    style="padding: 0.75rem 2rem; 
                           background: rgba(99, 102, 241, 0.15); 
                           backdrop-filter: blur(10px); 
                           -webkit-backdrop-filter: blur(10px);
                           color: #6366f1; 
                           border: 1px solid rgba(99, 102, 241, 0.3); 
                           border-radius: 8px; 
                           cursor: pointer; 
                           font-size: 0.875rem; 
                           font-weight: 600; 
                           transition: all 0.3s ease;
                           box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                           display: inline-flex;
                           align-items: center;
                           gap: 0.5rem;" 
                    onmouseover="this.style.background='rgba(99, 102, 241, 0.25)'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 12px rgba(99, 102, 241, 0.2)';" 
                    onmouseout="this.style.background='rgba(99, 102, 241, 0.15)'; this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 6px rgba(0, 0, 0, 0.1)';">
                <span>Load More</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
                <span style="opacity: 0.8;">(${songs.length - displayCount})</span>
            </button>
        </div>
    ` : '';

    songsDiv.innerHTML = songsHtml + loadMoreButton;
}


function updatePlaylistsCount() {
    document.getElementById('playlistsCount').textContent = userPlaylists.length;
}

// Login System with LocalStorage
let isLoggedIn = false;
let currentUser = null;

window.addEventListener('DOMContentLoaded', function () {
    // Load songs from database
    loadSongsFromDatabase();

    // Try to load user session if exists
    loadFromLocalStorage();
});

// Load songs from database
async function loadSongsFromDatabase() {
    try {
        // Load all songs for home page
        const songsResponse = await getAllSongs();
        if (songsResponse.success && songsResponse.songs) {
            // Store songs globally for later use
            window.allSongs = songsResponse.songs;

            // Load trending songs
            const trendingResponse = await getTrendingSongs();
            if (trendingResponse.success && trendingResponse.songs) {
                renderTrendingSongs(trendingResponse.songs);
            }

            // Render songs by genre on browse page
            renderSongsByGenre(songsResponse.songs);
        }
    } catch (error) {
        console.error('Error loading songs:', error);
        // Fallback to hardcoded songs if database fails
    }
}

function renderTrendingSongs(songs) {
    const trendingGrid = document.getElementById('trendingSongsGrid');
    if (!trendingGrid) return;

    if (songs.length === 0) {
        trendingGrid.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No songs available</p>';
        return;
    }

    trendingGrid.innerHTML = songs.slice(0, 6).map(song => {
        const title = escapeHtml(song.title);
        const artist = escapeHtml(song.artist);
        const coverUrl = song.coverUrl || 'https://via.placeholder.com/300';
        const songId = song.songId || 0;
        const duration = song.duration || 225;
        return `
            <div class="music-card" onclick="playSong('${title.replace(/'/g, "\\'")}', '${artist.replace(/'/g, "\\'")}', '${coverUrl}', ${songId}, ${duration})">
                <img src="${coverUrl}" alt="Album Cover" class="album-cover" onerror="this.src='https://via.placeholder.com/300'">
                <div class="music-title">${title}</div>
                <div class="music-artist">${artist}</div>
            </div>
        `;
    }).join('');
}

function renderSongsByGenre(songs) {
    const browseSection = document.getElementById('browse');
    if (!browseSection) return;

    const genres = ['romance', 'hiphop', 'rock', 'classical', 'edm'];
    genres.forEach(genre => {
        const genreSongs = songs.filter(s => s.genre === genre);
        if (genreSongs.length > 0) {
            const genreTitle = browseSection.querySelector(`h3:contains('${genre.charAt(0).toUpperCase() + genre.slice(1)}')`);
            // This would need more complex DOM manipulation
            // For now, we'll rely on the HTML structure
        }
    });
}

function saveToLocalStorage() {
    if (currentUser) {
        localStorage.setItem('vibestreamUser', JSON.stringify({
            ...currentUser,
            theme: window.currentTheme || 'default',
            likedSongs: likedSongs,
            playlists: userPlaylists
        }));
    }
}

function loadFromLocalStorage() {
    const savedUser = localStorage.getItem('vibestreamUser');
    if (savedUser) {
        const userData = JSON.parse(savedUser);
        currentUser = userData;
        isLoggedIn = true;

        // Load liked songs and playlists
        likedSongs = userData.likedSongs || [];
        userPlaylists = userData.playlists || [];

        updateProfilePage();
        updateLikedSongsCount();
        updatePlaylistsCount();
        renderUserPlaylists();

        // Apply saved theme
        if (userData.theme && userData.theme !== 'default') {
            body.classList.add(`theme-${userData.theme}`);
            const themeBtn = document.querySelector(`[data-theme="${userData.theme}"]`);
            if (themeBtn) {
                themeButtons.forEach(btn => btn.classList.remove('active'));
                themeBtn.classList.add('active');
            }
        }
    }
}

function showLoginPage() {
    document.getElementById('loginModal').style.display = 'block';
}

function closeLoginPage() {
    document.getElementById('loginModal').style.display = 'none';
}

function showSignupPage() {
    closeLoginPage();
    document.getElementById('signupModal').style.display = 'block';
}

function closeSignupPage() {
    document.getElementById('signupModal').style.display = 'none';
}

function showLoginFromSignup() {
    closeSignupPage();
    showLoginPage();
}

async function handleSignup(event) {
    event.preventDefault();

    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
    }

    const submitBtn = event.target.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Signing up...';
    submitBtn.disabled = true;

    try {
        const response = await registerUser(name, email, password);

        if (response.success) {
            currentUser = response.user;
            isLoggedIn = true;

            // Load user data
            await loadUserData();

            updateProfilePage();
            closeSignupPage();

            alert('Registration successful! Welcome to Vibestream.');

            navLinks.forEach(l => l.classList.remove('active'));
            navLinks[0].classList.add('active');
            sections.forEach(section => section.classList.remove('active'));
            document.getElementById('home').classList.add('active');
        } else {
            alert(response.message || 'Registration failed. Please try again.');
        }
    } catch (error) {
        console.error('Signup error:', error);
        alert('An error occurred. Please check your connection and try again.');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (email && password) {
        // Show loading state
        const submitBtn = event.target.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Logging in...';
        submitBtn.disabled = true;

        try {
            const response = await loginUser(email, password);

            if (response.success) {
                currentUser = response.user;
                isLoggedIn = true;

                // Load user stats and playlists
                await loadUserData();

                updateProfilePage();
                closeLoginPage();

                alert('Login successful! Welcome to Vibestream.');

                navLinks.forEach(l => l.classList.remove('active'));
                navLinks[0].classList.add('active');
                sections.forEach(section => section.classList.remove('active'));
                document.getElementById('home').classList.add('active');
            } else {
                alert(response.message || 'Login failed. Please try again.');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('An error occurred. Please check your connection and try again.');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    } else {
        alert('Please enter valid email and password!');
    }
}

async function updateProfilePage() {
    if (isLoggedIn && currentUser) {
        document.getElementById('profileName').textContent = currentUser.name || 'User';
        document.getElementById('profileEmail').textContent = currentUser.email || '';
        document.getElementById('mainLoginBtn').style.display = 'none';
        document.getElementById('profileStats').style.display = 'grid';
        document.getElementById('profileActions').style.display = 'flex';
        document.getElementById('profileActivity').style.display = 'block';
        document.getElementById('profilePlaylists').style.display = 'block';
        document.getElementById('profileLikedSongs').style.display = 'block';

        // Load stats from database
        await loadUserData();
    }
}

async function loadUserData() {
    if (!isLoggedIn) return;

    try {
        // Load user stats
        const statsResponse = await getUserStats();
        if (statsResponse.success) {
            document.getElementById('likedSongsStatCount').textContent = statsResponse.likedSongs || 0;
            document.getElementById('playlistsCount').textContent = statsResponse.playlists || 0;
            document.getElementById('likedSongsCount').textContent = (statsResponse.likedSongs || 0) + ' songs';
        }

        // Load playlists
        const playlistsResponse = await getPlaylists();
        if (playlistsResponse.success) {
            userPlaylists = playlistsResponse.playlists || [];
            renderUserPlaylists();
        }

        // Load liked songs
        const likedSongsResponse = await getLikedSongs();
        if (likedSongsResponse.success) {
            likedSongs = likedSongsResponse.songs || [];
            renderLikedSongs();
        }

        // Render recent activity
        renderRecentActivity();
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

function renderRecentActivity() {
    const container = document.getElementById('activityListContainer');
    if (!container) return;

    if (!isLoggedIn) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">Login to see your activity</p>';
        return;
    }

    const activities = [];

    // Add liked songs activities (last 3)
    const recentLikedSongs = likedSongs.slice(0, 3);
    recentLikedSongs.forEach(song => {
        activities.push({
            icon: '❤️',
            text: `Liked "${escapeHtml(song.title)}" by ${escapeHtml(song.artist)}`,
            time: song.likedAt || song.createdAt || new Date().toISOString(),
            type: 'like'
        });
    });

    // Add playlist creation activities (last 2)
    const recentPlaylists = userPlaylists.slice(0, 2);
    recentPlaylists.forEach(playlist => {
        activities.push({
            icon: '📝',
            text: `Created playlist "${escapeHtml(playlist.name)}"`,
            time: playlist.createdAt || new Date().toISOString(),
            type: 'playlist'
        });
    });

    // Sort by time (most recent first)
    activities.sort((a, b) => new Date(b.time) - new Date(a.time));

    // Take only the 5 most recent activities
    const recentActivities = activities.slice(0, 5);

    if (recentActivities.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No recent activity. Start exploring!</p>';
        return;
    }

    container.innerHTML = recentActivities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">${activity.icon}</div>
            <div class="activity-details">
                <div class="activity-text">${activity.text}</div>
                <div class="activity-time">${getRelativeTime(activity.time)}</div>
            </div>
        </div>
    `).join('');
}

function getRelativeTime(timestamp) {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
    return `${Math.floor(diffDays / 30)} month${Math.floor(diffDays / 30) > 1 ? 's' : ''} ago`;
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        isLoggedIn = false;
        currentUser = null;
        likedSongs = [];
        userPlaylists = [];
        localStorage.removeItem('vibestreamUser');

        document.getElementById('profileName').textContent = 'Guest User';
        document.getElementById('profileEmail').textContent = 'Please login to continue';
        document.getElementById('mainLoginBtn').style.display = 'inline-block';
        document.getElementById('profileStats').style.display = 'none';
        document.getElementById('profileActions').style.display = 'none';
        document.getElementById('profileActivity').style.display = 'none';
        document.getElementById('profilePlaylists').style.display = 'none';
        document.getElementById('profileLikedSongs').style.display = 'none';

        body.className = '';
        themeButtons.forEach(btn => btn.classList.remove('active'));

        updateLikedSongsCount();
        updatePlaylistsCount();

        alert('You have been logged out successfully!');
    }
}

// Edit Profile Functions
function showEditProfile() {
    if (currentUser) {
        document.getElementById('editName').value = currentUser.name;
        document.getElementById('editEmail').value = currentUser.email;
        document.getElementById('editBio').value = currentUser.bio || '';
        document.getElementById('editLocation').value = currentUser.location || '';
    }
    document.getElementById('editProfileModal').style.display = 'block';
}

function closeEditProfile() {
    document.getElementById('editProfileModal').style.display = 'none';
}

async function handleEditProfile(event) {
    event.preventDefault();

    if (!currentUser) {
        alert('Please login first');
        return;
    }

    const name = document.getElementById('editName').value;
    const email = document.getElementById('editEmail').value;
    const bio = document.getElementById('editBio').value;
    const location = document.getElementById('editLocation').value;

    const submitBtn = event.target.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Saving...';
    submitBtn.disabled = true;

    try {
        const response = await updateUserProfile(name, email, bio, location);

        if (response.success) {
            currentUser.name = name;
            currentUser.email = email;
            currentUser.bio = bio;
            currentUser.location = location;

            updateProfilePage();
            closeEditProfile();
            alert('Profile updated successfully!');
        } else {
            alert(response.message || 'Failed to update profile');
        }
    } catch (error) {
        console.error('Update profile error:', error);
        alert('An error occurred. Please try again.');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Account Settings Functions
function showAccountSettings() {
    if (currentUser && currentUser.settings) {
        document.getElementById('publicProfile').checked = currentUser.settings.publicProfile;
        document.getElementById('showActivity').checked = currentUser.settings.showActivity;
        document.getElementById('allowFollowers').checked = currentUser.settings.allowFollowers;
        document.getElementById('emailNotif').checked = currentUser.settings.emailNotif;
        document.getElementById('pushNotif').checked = currentUser.settings.pushNotif;
    }
    document.getElementById('settingsModal').style.display = 'block';
}

function closeAccountSettings() {
    document.getElementById('settingsModal').style.display = 'none';
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
}

async function handleAccountSettings(event) {
    event.preventDefault();

    if (!currentUser) {
        alert('Please login first');
        return;
    }

    const settings = {
        publicProfile: document.getElementById('publicProfile').checked,
        showActivity: document.getElementById('showActivity').checked,
        allowFollowers: document.getElementById('allowFollowers').checked,
        emailNotif: document.getElementById('emailNotif').checked,
        pushNotif: document.getElementById('pushNotif').checked,
        theme: window.currentTheme || 'default'
    };

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (currentPassword || newPassword || confirmPassword) {
        if (!currentPassword) {
            alert('Please enter your current password');
            return;
        }
        if (newPassword !== confirmPassword) {
            alert('New passwords do not match!');
            return;
        }
        if (newPassword.length < 6) {
            alert('Password must be at least 6 characters long');
            return;
        }
        settings.currentPassword = currentPassword;
        settings.newPassword = newPassword;
    }

    const submitBtn = event.target.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Saving...';
    submitBtn.disabled = true;

    try {
        const response = await updateSettings(settings);

        if (response.success) {
            if (currentUser) {
                currentUser.settings = settings;
            }

            if (response.passwordUpdated) {
                alert('Settings and password updated successfully!');
            } else if (response.passwordError) {
                alert(response.passwordError);
            } else {
                alert('Settings saved successfully!');
            }

            closeAccountSettings();
        } else {
            alert(response.message || 'Failed to save settings');
        }
    } catch (error) {
        console.error('Update settings error:', error);
        alert('An error occurred. Please try again.');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

async function deleteAccount() {
    const confirmation = prompt('This action cannot be undone. Type "DELETE" to confirm:');
    if (confirmation === 'DELETE') {
        try {
            const response = await deleteUserAccount();

            if (response.success) {
                isLoggedIn = false;
                currentUser = null;
                likedSongs = [];
                userPlaylists = [];
                closeAccountSettings();

                document.getElementById('profileName').textContent = 'Guest User';
                document.getElementById('profileEmail').textContent = 'Please login to continue';
                document.getElementById('mainLoginBtn').style.display = 'inline-block';
                document.getElementById('profileStats').style.display = 'none';
                document.getElementById('profileActions').style.display = 'none';
                document.getElementById('profileActivity').style.display = 'none';
                document.getElementById('profilePlaylists').style.display = 'none';

                updateLikedSongsCount();
                updatePlaylistsCount();

                alert('Your account has been deleted.');
            } else {
                alert(response.message || 'Failed to delete account');
            }
        } catch (error) {
            console.error('Delete account error:', error);
            alert('An error occurred. Please try again.');
        }
    } else if (confirmation !== null) {
        alert('Account deletion cancelled. Please type "DELETE" exactly to confirm.');
    }
}

// Close modals when clicking outside
window.onclick = function (event) {
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const editModal = document.getElementById('editProfileModal');
    const settingsModal = document.getElementById('settingsModal');
    const playlistModal = document.getElementById('playlistModal');
    const createPlaylistModal = document.getElementById('createPlaylistModal');

    if (event.target === loginModal) {
        closeLoginPage();
    }
    if (event.target === signupModal) {
        closeSignupPage();
    }
    if (event.target === editModal) {
        closeEditProfile();
    }
    if (event.target === settingsModal) {
        closeAccountSettings();
    }
    if (event.target === playlistModal) {
        closePlaylistModal();
    }
    if (event.target === createPlaylistModal) {
        closeCreatePlaylist();
    }
}

window.currentTheme = 'default';
