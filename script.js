// Player elements
const audioPlayer = new Audio();
const playButton = document.getElementById('playButton');
const playIcon = document.getElementById('playIcon');
const progressBar = document.getElementById('progressBar');
const currentTime = document.getElementById('currentTime');
const duration = document.getElementById('duration');
const likeBtn = document.getElementById('likeBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const repeatBtn = document.getElementById('repeatBtn');
const volumeBtn = document.getElementById('volumeBtn');
const volumeBar = document.getElementById('volumeBar');
const queueBtn = document.getElementById('queueBtn');
const deviceBtn = document.getElementById('deviceBtn');
const currentSongImage = document.getElementById('currentSongImage');
const currentSongTitle = document.getElementById('currentSongTitle');
const currentSongArtist = document.getElementById('currentSongArtist');

// Navigation buttons
const navBack = document.getElementById('navBack');
const navForward = document.getElementById('navForward');

const profileBtn = document.getElementById('profileBtn');

// Sidebar navigation
const homeNav = document.getElementById('homeNav');
const searchNav = document.getElementById('searchNav');
const libraryNav = document.getElementById('libraryNav');
const playlistItems = document.querySelectorAll('.playlist-item');

// Show all buttons
const showAllMadeForYou = document.getElementById('showAllMadeForYou');
const showAllTopMixes = document.getElementById('showAllTopMixes');

// Content sections
const mainContent = document.getElementById('mainContent');
const homeContent = document.getElementById('homeContent');

// Modal elements
const createPlaylistModal = document.getElementById('createPlaylistModal');
const addToPlaylistModal = document.getElementById('addToPlaylistModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const closeAddToModalBtn = document.getElementById('closeAddToModalBtn');
const cancelCreateBtn = document.getElementById('cancelCreateBtn');
const confirmCreateBtn = document.getElementById('confirmCreateBtn');
const playlistName = document.getElementById('playlistName');
const playlistDescription = document.getElementById('playlistDescription');
const playlistSelectionList = document.getElementById('playlistSelectionList');
const cancelAddToBtn = document.getElementById('cancelAddToBtn');
const songToAddTitle = document.getElementById('songToAddTitle');

// Playlist container
const playlistContainer = document.getElementById('playlistContainer');

let isPlaying = false;
let isShuffleOn = false;
let isRepeatOn = false;
let isLiked = false;
let currentVolume = 70;
let currentSongToAdd = null;
let currentSongIndex = 0;
let playbackInterval;
let currentView = 'home';

// User info (to be set after login, here as example)
let userInfo = {
    username: window.sessionStorage.getItem('username') || 'Guest',
    email: window.sessionStorage.getItem('email') || 'guest@example.com',
};

// Profile modal elements (will be created dynamically)
let profileModal = null;

// Ensure only the correct profile button event is attached
function attachProfileBtnHandler() {
    const profileBtn = document.getElementById('profileBtn');
    if (profileBtn) {
        // Remove all previous click handlers by cloning
        const newBtn = profileBtn.cloneNode(true);
        profileBtn.parentNode.replaceChild(newBtn, profileBtn);
        newBtn.addEventListener('click', function() {
            showProfileModal();
        });
    }
}

document.addEventListener('DOMContentLoaded', attachProfileBtnHandler);

// Songs data with audio file locations
let songs = [];

function fetchSongs() {
    return fetch('get_songs.php')
        .then(response => response.json())
        .then(data => {
            songs = data;
        })
        .catch(err => {
            console.error('Failed to load songs:', err);
        });
}

// Playlists data (stores indexes of songs from main songs array)
let playlists = [];

function fetchPlaylists() {
    return fetch('get_playlists.php')
        .then(response => response.json())
        .then(data => {
            playlists = data;
        })
        .catch(err => {
            console.error('Failed to load playlists:', err);
        });
}

// Initialize player with first song
function initPlayer() {
    loadSong(currentSongIndex);
    audioPlayer.volume = currentVolume / 100;
    volumeBar.value = currentVolume;
}

// Load a song into the player
function loadSong(index) {
    clearInterval(playbackInterval);
    const song = songs[index];
    
    audioPlayer.src = song.audio;
    currentSongImage.src = song.image;
    currentSongTitle.textContent = song.title;
    currentSongArtist.textContent = song.artist;
    duration.textContent = song.duration;
    
    // Reset progress bar
    progressBar.value = 0;
    currentTime.textContent = "0:00";
    
    // When metadata is loaded, update duration
    audioPlayer.addEventListener('loadedmetadata', function() {
        const totalSeconds = Math.floor(audioPlayer.duration);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        duration.textContent = `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
    }, { once: true });
    
    // If player was playing, continue playing
    if (isPlaying) {
        audioPlayer.play().catch(e => console.error("Playback failed:", e));
        simulatePlayback();
    }
}

// Play next song
function playNextSong() {
    if (isShuffleOn) {
        let newIndex;
        do {
            newIndex = Math.floor(Math.random() * songs.length);
        } while (newIndex === currentSongIndex && songs.length > 1);
        currentSongIndex = newIndex;
    } else {
        currentSongIndex = (currentSongIndex + 1) % songs.length;
    }
    loadSong(currentSongIndex);
}

// Play previous song
function playPrevSong() {
    if (audioPlayer.currentTime > 3) {
        // If more than 3 seconds into song, restart it
        audioPlayer.currentTime = 0;
        progressBar.value = 0;
        currentTime.textContent = "0:00";
    } else {
        // Otherwise go to previous song
        if (isShuffleOn) {
            let newIndex;
            do {
                newIndex = Math.floor(Math.random() * songs.length);
            } while (newIndex === currentSongIndex && songs.length > 1);
            currentSongIndex = newIndex;
        } else {
            currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
        }
        loadSong(currentSongIndex);
    }
}

// Simulate playback progress
function simulatePlayback() {
    clearInterval(playbackInterval);
    
    playbackInterval = setInterval(function() {
        if (!audioPlayer.paused && audioPlayer.duration) {
            const currentValue = (audioPlayer.currentTime / audioPlayer.duration) * 100;
            progressBar.value = currentValue;
            
            const currentSeconds = Math.floor(audioPlayer.currentTime);
            const minutes = Math.floor(currentSeconds / 60);
            const seconds = currentSeconds % 60;
            currentTime.textContent = `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
            
            if (audioPlayer.ended) {
                if (isRepeatOn) {
                    audioPlayer.currentTime = 0;
                    audioPlayer.play();
                } else {
                    playNextSong();
                }
            }
        }
    }, 1000);
}

// Toggle play/pause
function togglePlayPause() {
    // Check if audio source is loaded
    if (!audioPlayer.src) {
        console.warn("No audio source loaded");
        // Optional: Load first song if nothing is loaded
        if (songs.length > 0) {
            loadSong(0);
        }
        return;
    }

    // Toggle play/pause state
    if (audioPlayer.paused) {
        audioPlayer.play()
            .then(() => {
                isPlaying = true;
                playIcon.classList.replace('fa-play', 'fa-pause');
                simulatePlayback();
            })
            .catch(error => {
                console.error("Playback failed:", error);
                isPlaying = false;
                playIcon.classList.replace('fa-pause', 'fa-play');
                // Show user feedback (optional)
                alert("Audio playback failed. Please check the audio file.");
            });
    } else {
        audioPlayer.pause();
        isPlaying = false;
        playIcon.classList.replace('fa-pause', 'fa-play');
        clearInterval(playbackInterval);
    }
}
// Show library view for a specific playlist
function showLibraryView(playlistId = "liked") {
    currentView = 'library';
    const playlist = playlists.find(p => p.id === playlistId) || playlists[0];
    const playlistSongs = playlist.songs.map(index => songs[index]);
    
    mainContent.innerHTML = `
        <div class="p-6">
            <div class="flex justify-between items-center mb-6">
                <div class="flex items-center space-x-6">
                    <button class="bg-black bg-opacity-60 rounded-full p-2 hover:bg-opacity-80 transition" id="navBackBtn">
                        <i class="fas fa-arrow-left"></i>
                    </button>
                    <button class="bg-black bg-opacity-60 rounded-full p-2 hover:bg-opacity-80 transition" id="navForwardBtn">
                        <i class="fas fa-arrow-right"></i>
                    </button>
                </div>
                <div class="flex items-center space-x-4">
                    <button class="bg-white text-black px-4 py-2 rounded-full font-bold text-sm hover:scale-105 transition" id="playAllBtn">
                        Play
                    </button>
                    <button class="bg-transparent border border-gray-500 text-white px-4 py-2 rounded-full font-bold text-sm hover:border-white transition" id="createPlaylistBtn">
                        Create playlist
                    </button>
                </div>
            </div>
            
            <div class="bg-gradient-to-b from-purple-900 to-gray-900 p-6 rounded-lg mb-6">
                <div class="flex items-end space-x-6">
                    <img src="https://misc.scdn.co/liked-songs/liked-songs-640.png" alt="${playlist.name}" class="w-48 h-48 shadow-2xl">
                    <div>
                        <p class="text-sm uppercase font-bold">Playlist</p>
                        <h1 class="text-5xl font-bold mt-2 mb-6">${playlist.name}</h1>
                        <p class="text-gray-300">${playlistSongs.length} songs • ${playlist.description}</p>
                    </div>
                </div>
            </div>
            
            <div class="bg-gray-900 bg-opacity-40 rounded-lg overflow-hidden">
                <div class="grid grid-cols-12 gap-4 p-4 border-b border-gray-800 text-gray-400 text-sm font-medium">
                    <div class="col-span-1 text-center">#</div>
                    <div class="col-span-5">Title</div>
                    <div class="col-span-4">Album</div>
                    <div class="col-span-2 text-right">Duration</div>
                </div>
                
                ${playlistSongs.map((song, index) => `
                    <div class="song-row p-4 grid grid-cols-12 gap-4 items-center hover:bg-gray-800 cursor-pointer"
                         data-song-index="${playlist.songs[index]}">
                        <div class="col-span-1 text-center text-gray-400">${index + 1}</div>
                        <div class="col-span-5 flex items-center">
                            <img src="${song.image}" alt="${song.title}" class="w-10 h-10 mr-3">
                            <div>
                                <div class="font-medium">${song.title}</div>
                                <div class="text-sm text-gray-400">${song.artist}</div>
                            </div>
                        </div>
                        <div class="col-span-4 text-gray-400">${song.title}</div>
                        <div class="col-span-2 text-right text-gray-400">${song.duration}</div>
                    </div>
                `).join('')}
                
                ${playlistSongs.length === 0 ? `
                    <div class="p-8 text-center text-gray-400">
                        <i class="fas fa-music text-4xl mb-4"></i>
                        <p>No songs in this playlist yet</p>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    // Add click handlers for playlist songs
    document.querySelectorAll('.song-row').forEach(row => {
        row.addEventListener('click', function() {
            currentSongIndex = parseInt(this.dataset.songIndex);
            loadSong(currentSongIndex);
            if (!isPlaying) {
                togglePlayPause();
            }
        });
    });
    
    // Play all button
    document.getElementById('playAllBtn').addEventListener('click', function() {
        if (playlistSongs.length > 0) {
            currentSongIndex = playlist.songs[0];
            loadSong(currentSongIndex);
            if (!isPlaying) {
                togglePlayPause();
            }
        }
    });
    
    // Create playlist button
    document.getElementById('createPlaylistBtn').addEventListener('click', showCreatePlaylistModal);
    
    // Navigation buttons
    document.getElementById('navBackBtn').addEventListener('click', () => {
        if (currentView === 'library') showHomeView();
    });
}

// Show home view
function showHomeView() {
    currentView = 'home';
    homeContent.innerHTML = `
        <div class="p-6">
            <h2 class="text-2xl font-bold mb-4">Playlists</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                ${playlists.map(playlist => `
                    <div class="bg-gray-800 rounded-lg p-4 flex items-center cursor-pointer playlist-card" data-playlist-id="${playlist.id}">
                        <img src="${playlist.image}" alt="${playlist.name}" class="w-16 h-16 rounded mr-4">
                        <div>
                            <div class="font-bold">${playlist.name}</div>
                            <div class="text-gray-400 text-sm">${playlist.description}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <h2 class="text-2xl font-bold mb-4">All Songs</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                ${songs.map((song, index) => `
                    <div class="bg-gray-800 rounded-lg p-4 flex items-center cursor-pointer song-card" data-index="${index}">
                        <img src="${song.image}" alt="${song.title}" class="w-16 h-16 rounded mr-4">
                        <div>
                            <div class="font-bold">${song.title}</div>
                            <div class="text-gray-400">${song.artist}</div>
                            <div class="text-gray-400 text-sm">${song.duration}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    // Add click event to play song
    document.querySelectorAll('.song-card').forEach(card => {
        card.addEventListener('click', function() {
            currentSongIndex = parseInt(this.dataset.index);
            loadSong(currentSongIndex);
            if (!isPlaying) togglePlayPause();
        });
    });
    // Add click event to open playlist
    document.querySelectorAll('.playlist-card').forEach(card => {
        card.addEventListener('click', function() {
            showLibraryView(this.dataset.playlistId);
        });
    });
    mainContent.innerHTML = '';
    mainContent.appendChild(homeContent);
    homeContent.style.display = 'block';
}

// Show search view
function showSearchView() {
    currentView = 'search';
    mainContent.innerHTML = `
        <div class="p-6">
            <div class="relative mb-6">
                <input type="text" id="searchInput" placeholder="What do you want to play?" 
                       class="w-full bg-gray-700 text-white px-4 py-3 rounded-full pl-12 focus:outline-none focus:ring-2 focus:ring-green-500">
                <i class="fas fa-search absolute left-4 top-3.5 text-gray-400"></i>
            </div>
            
            <div class="flex space-x-4 mb-6 border-b border-gray-700 pb-2">
                <button class="search-tab active px-3 py-1 font-medium" data-tab="all">All</button>
                <button class="search-tab px-3 py-1 font-medium text-gray-400 hover:text-white" data-tab="songs">Songs</button>
                <button class="search-tab px-3 py-1 font-medium text-gray-400 hover:text-white" data-tab="artists">Artists</button>
                <button class="search-tab px-3 py-1 font-medium text-gray-400 hover:text-white" data-tab="playlists">Playlists</button>
                <button class="search-tab px-3 py-1 font-medium text-gray-400 hover:text-white" data-tab="albums">Albums</button>
            </div>
            
            <div id="searchResults">
                <div class="text-center py-10">
                    <i class="fas fa-search text-4xl text-gray-400 mb-4"></i>
                    <h3 class="text-xl font-bold mb-2">Search for songs, artists, or playlists</h3>
                    <p class="text-gray-400">Find your favorite songs and artists</p>
                </div>
            </div>
        </div>
    `;
    
    // Add search functionality
    const searchInput = document.getElementById('searchInput');
    const searchTabs = document.querySelectorAll('.search-tab');
    
    searchInput.addEventListener('input', function() {
        const query = this.value.toLowerCase();
        if (query.length > 0) {
            performSearch(query);
        } else {
            document.getElementById('searchResults').innerHTML = `
                <div class="text-center py-10">
                    <i class="fas fa-search text-4xl text-gray-400 mb-4"></i>
                    <h3 class="text-xl font-bold mb-2">Search for songs, artists, or playlists</h3>
                    <p class="text-gray-400">Find your favorite songs and artists</p>
                </div>
            `;
        }
    });
    
    // Tab switching
    searchTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            searchTabs.forEach(t => t.classList.remove('active', 'text-white'));
            this.classList.add('active', 'text-white');
            
            const query = searchInput.value.toLowerCase();
            if (query.length > 0) {
                performSearch(query, this.dataset.tab);
            }
        });
    });
}

// Perform search
function performSearch(query, tab = 'all') {
    let resultsHTML = '';
    
    const mockSongs = songs.filter(song => 
        song.title.toLowerCase().includes(query) || 
        song.artist.toLowerCase().includes(query)
    );
    
    const mockArtists = [
        { name: "The Weeknd", image: "https://i.scdn.co/image/ab676161000051748e036935cc97a9f989443a24", followers: "45.5M" },
        { name: "Dua Lipa", image: "https://i.scdn.co/image/ab67616100005174e8f407e8f9a1e558150f5740", followers: "38.2M" }
    ].filter(artist => artist.name.toLowerCase().includes(query));
    
    const mockPlaylists = playlists.filter(playlist => 
        playlist.name.toLowerCase().includes(query) || 
        playlist.description.toLowerCase().includes(query)
    );
    
    const mockAlbums = [
        { name: "After Hours", artist: "The Weeknd", image: "https://i.scdn.co/image/ab67616d00001e02ff9ca10b55ce82ae553c8228", year: "2020" },
        { name: "Future Nostalgia", artist: "Dua Lipa", image: "https://i.scdn.co/image/ab67616d00001e02a991995542d50a691b9ae5be", year: "2020" }
    ].filter(album => 
        album.name.toLowerCase().includes(query) || 
        album.artist.toLowerCase().includes(query)
    );
    
    if (tab === 'all' || tab === 'songs') {
        if (mockSongs.length > 0) {
            resultsHTML += `
                <div class="mb-8">
                    <h3 class="text-xl font-bold mb-4">Songs</h3>
                    <div class="space-y-2">
                        ${mockSongs.map((song, index) => `
                            <div class="search-result-item p-3 rounded hover:bg-gray-800 cursor-pointer flex items-center justify-between" data-index="${songs.indexOf(song)}">
                                <div class="flex items-center">
                                    <img src="${song.image}" alt="${song.title}" class="w-10 h-10 mr-3">
                                    <div>
                                        <div class="font-medium">${song.title}</div>
                                        <div class="text-sm text-gray-400">${song.artist}</div>
                                    </div>
                                </div>
                                <div class="text-gray-400 text-sm">${song.duration}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    }
    
    if (tab === 'all' || tab === 'artists') {
        if (mockArtists.length > 0) {
            resultsHTML += `
                <div class="mb-8">
                    <h3 class="text-xl font-bold mb-4">Artists</h3>
                    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        ${mockArtists.map(artist => `
                            <div class="bg-gray-800 bg-opacity-40 rounded-md p-4 hover:bg-gray-700 transition cursor-pointer text-center">
                                <div class="rounded-full overflow-hidden mb-4 mx-auto w-32 h-32">
                                    <img src="${artist.image}" alt="${artist.name}" class="w-full h-full object-cover">
                                </div>
                                <h3 class="font-bold">${artist.name}</h3>
                                <p class="text-gray-400 text-sm mt-1">${artist.followers} followers</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    }
    
    if (tab === 'all' || tab === 'playlists') {
        if (mockPlaylists.length > 0) {
            resultsHTML += `
                <div class="mb-8">
                    <h3 class="text-xl font-bold mb-4">Playlists</h3>
                    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        ${mockPlaylists.map(playlist => `
                            <div class="bg-gray-800 bg-opacity-40 rounded-md p-4 hover:bg-gray-700 transition group relative card" data-playlist-id="${playlist.id}">
                                <div class="relative mb-4">
                                    <img src="https://misc.scdn.co/liked-songs/liked-songs-640.png" alt="${playlist.name}" class="w-full rounded-md shadow-lg">
                                </div>
                                <h3 class="font-bold">${playlist.name}</h3>
                                <p class="text-gray-400 text-sm mt-1">${playlist.description}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    }
    
    if (tab === 'all' || tab === 'albums') {
        if (mockAlbums.length > 0) {
            resultsHTML += `
                <div class="mb-8">
                    <h3 class="text-xl font-bold mb-4">Albums</h3>
                    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        ${mockAlbums.map(album => `
                            <div class="bg-gray-800 bg-opacity-40 rounded-md p-4 hover:bg-gray-700 transition group relative card">
                                <div class="relative mb-4">
                                    <img src="${album.image}" alt="${album.name}" class="w-full rounded-md shadow-lg">
                                </div>
                                <h3 class="font-bold">${album.name}</h3>
                                <p class="text-gray-400 text-sm mt-1">${album.artist} • ${album.year}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    }
    
    if (resultsHTML === '') {
        resultsHTML = `
            <div class="text-center py-10">
                <i class="fas fa-search text-4xl text-gray-400 mb-4"></i>
                <h3 class="text-xl font-bold mb-2">No results found for "${query}"</h3>
                <p class="text-gray-400">Try searching for something else</p>
            </div>
        `;
    }
    
    const searchResults = document.getElementById('searchResults');
    if (searchResults) {
        searchResults.innerHTML = resultsHTML;
        
        // Add click handlers to search result songs
        document.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', function() {
                const index = parseInt(this.dataset.index);
                currentSongIndex = index;
                loadSong(currentSongIndex);
                if (!isPlaying) {
                    togglePlayPause();
                }
            });
        });
        
        // Add click handlers to search result playlists
        document.querySelectorAll('[data-playlist-id]').forEach(item => {
            item.addEventListener('click', function() {
                const playlistId = this.dataset.playlistId;
                showLibraryView(playlistId);
            });
        });
    }
}

// Set active navigation item
function setActiveNav(navItem) {
    homeNav.classList.remove('text-green-500', 'text-white');
    searchNav.classList.remove('text-green-500', 'text-white');
    libraryNav.classList.remove('text-green-500', 'text-white');
    
    homeNav.classList.add('text-gray-400');
    searchNav.classList.add('text-gray-400');
    libraryNav.classList.add('text-gray-400');
    
    if (navItem === homeNav) {
        homeNav.classList.remove('text-gray-400');
        homeNav.classList.add('text-green-500');
    } else {
        navItem.classList.remove('text-gray-400');
        navItem.classList.add('text-white');
    }
}

// Show create playlist modal
function showCreatePlaylistModal() {
    playlistName.value = '';
    playlistDescription.value = '';
    createPlaylistModal.classList.remove('hidden');
}

// Create playlist
function createPlaylist() {
    const name = playlistName.value.trim();
    const description = playlistDescription.value.trim();
    
    if (name === '') {
        alert('Please enter a playlist name');
        return;
    }
    
    const newPlaylist = {
        id: `playlist-${Date.now()}`,
        name: name,
        description: description,
        songs: []
    };
    
    playlists.push(newPlaylist);
    
    // Add to sidebar
    const li = document.createElement('li');
    li.innerHTML = `
        <a href="#" class="text-gray-400 hover:text-white transition playlist-item" data-playlist-id="${newPlaylist.id}">${newPlaylist.name}</a>
    `;
    
    playlistContainer.insertBefore(li, playlistContainer.firstChild.nextSibling);
    
    // Add click handler
    const playlistLink = li.querySelector('.playlist-item');
    playlistLink.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelectorAll('.playlist-item').forEach(i => i.classList.remove('text-white'));
        this.classList.add('text-white');
        showLibraryView(newPlaylist.id);
    });
    
    createPlaylistModal.classList.add('hidden');
}

// Initialize event listeners
function initEventListeners() {
    // Toggle play/pause
    playButton.addEventListener('click', togglePlayPause);
    
    // Progress bar seeking
    progressBar.addEventListener('input', function() {
        if (audioPlayer.duration) {
            const seekTime = (this.value / 100) * audioPlayer.duration;
            audioPlayer.currentTime = seekTime;
        }
    });
    
    // Like button
    likeBtn.addEventListener('click', function() {
        isLiked = !isLiked;
        if (isLiked) {
            likeBtn.innerHTML = '<i class="fas fa-heart text-green-500"></i>';
        } else {
            likeBtn.innerHTML = '<i class="far fa-heart"></i>';
        }
    });
    
    // Shuffle button
    shuffleBtn.addEventListener('click', function() {
        isShuffleOn = !isShuffleOn;
        this.classList.toggle('text-green-500', isShuffleOn);
    });
    
    // Repeat button
    repeatBtn.addEventListener('click', function() {
        isRepeatOn = !isRepeatOn;
        this.classList.toggle('text-green-500', isRepeatOn);
    });
    
    // Previous button
    prevBtn.addEventListener('click', playPrevSong);
    
    // Next button
    nextBtn.addEventListener('click', playNextSong);
    
    // Volume control
    volumeBar.addEventListener('input', function() {
        currentVolume = this.value;
        audioPlayer.volume = currentVolume / 100;
        
        if (currentVolume == 0) {
            volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        } else if (currentVolume < 50) {
            volumeBtn.innerHTML = '<i class="fas fa-volume-down"></i>';
        } else {
            volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
        }
    });
    
    // Volume button mute toggle
    volumeBtn.addEventListener('click', function() {
        if (currentVolume > 0) {
            volumeBar.value = 0;
            currentVolume = 0;
            audioPlayer.volume = 0;
            volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        } else {
            volumeBar.value = 70;
            currentVolume = 70;
            audioPlayer.volume = 0.7;
            volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
        }
    });
    
    // Queue button
    queueBtn.addEventListener('click', function() {
        alert('Queue functionality would be implemented here');
    });
    
    // Device button
    deviceBtn.addEventListener('click', function() {
        alert('Device selection would appear here');
    });
    
    // Navigation back button
    navBack.addEventListener('click', function() {
        if (currentView === 'library') showHomeView();
    });
    
    // Navigation forward button
    navForward.addEventListener('click', function() {
        alert('Navigating forward');
    });
    
    // Profile button (handled below, do not duplicate)
    
    // Sidebar navigation
    homeNav.addEventListener('click', function(e) {
        e.preventDefault();
        setActiveNav(this);
        showHomeView();
    });
    
    searchNav.addEventListener('click', function(e) {
        e.preventDefault();
        setActiveNav(this);
        showSearchView();
    });
    
    libraryNav.addEventListener('click', function(e) {
        e.preventDefault();
        setActiveNav(this);
        showLibraryView();
    });
    
    // Playlist items in sidebar
    playlistItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            if (this.dataset.playlistId === 'create') {
                showCreatePlaylistModal();
                return;
            }
            
            document.querySelectorAll('.playlist-item').forEach(i => i.classList.remove('text-white'));
            this.classList.add('text-white');
            showLibraryView(this.dataset.playlistId);
        });
    });
    
    // Show all buttons
    showAllMadeForYou.addEventListener('click', function(e) {
        e.preventDefault();
        alert('Showing all "Made For You" content');
    });
    
    showAllTopMixes.addEventListener('click', function(e) {
        e.preventDefault();
        alert('Showing all "Top Mixes" content');
    });
    
    // Modal buttons
    closeModalBtn.addEventListener('click', function() {
        createPlaylistModal.classList.add('hidden');
    });
    
    closeAddToModalBtn.addEventListener('click', function() {
        addToPlaylistModal.classList.add('hidden');
    });
    
    cancelCreateBtn.addEventListener('click', function() {
        createPlaylistModal.classList.add('hidden');
    });
    
    cancelAddToBtn.addEventListener('click', function() {
        addToPlaylistModal.classList.add('hidden');
    });
    
    // Confirm create playlist
    confirmCreateBtn.addEventListener('click', createPlaylist);



    // Profile button
    profileBtn.addEventListener('click', function() {
        showProfileModal();
    });
}

// Show profile modal
function showProfileModal() {
    if (profileModal) profileModal.remove();
    profileModal = document.createElement('div');
    profileModal.style.position = 'fixed';
    profileModal.style.top = '0';
    profileModal.style.left = '0';
    profileModal.style.width = '100vw';
    profileModal.style.height = '100vh';
    profileModal.style.background = 'rgba(0,0,0,0.7)';
    profileModal.style.display = 'flex';
    profileModal.style.alignItems = 'center';
    profileModal.style.justifyContent = 'center';
    profileModal.style.zIndex = '9999';
    profileModal.innerHTML = `
        <div style="background:#18181b;padding:2rem 2.5rem;border-radius:1rem;min-width:320px;max-width:90vw;box-shadow:0 8px 32px #000;position:relative;">
            <button id="closeProfileModal" style="position:absolute;top:1rem;right:1rem;background:none;border:none;font-size:1.5rem;color:#fff;cursor:pointer;">&times;</button>
            <h2 style="font-size:1.5rem;font-weight:bold;margin-bottom:1rem;">Profile</h2>
            <div style="margin-bottom:1rem;">
                <strong>Username:</strong> <span>${userInfo.username}</span><br>
                <strong>Email:</strong> <span>${userInfo.email}</span>
            </div>
            <div style="margin-bottom:1rem;">
                <strong>Liked Songs:</strong>
                <ul style="max-height:120px;overflow-y:auto;padding-left:1.2em;">
                    ${songs.filter(song => song.liked).map(song => `<li>${song.title} - ${song.artist}</li>`).join('') || '<li>No liked songs yet.</li>'}
                </ul>
            </div>
            <div>
                <strong>Total Playlists:</strong> ${playlists.length}<br>
                <strong>Total Songs:</strong> ${songs.length}
            </div>
        </div>
    `;
    document.body.appendChild(profileModal);
    document.getElementById('closeProfileModal').onclick = () => profileModal.remove();
}

// Initialize the application
function initApp() {
    Promise.all([fetchSongs(), fetchPlaylists()]).then(() => {
        initPlayer();
        initEventListeners();
        showHomeView();
    });
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);