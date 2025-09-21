// playlist.js
const params = new URLSearchParams(window.location.search);
const playlistId = params.get('playlist_id');

fetch(`get_playlists.php`)
  .then(res => res.json())
  .then(playlists => {
    const playlist = playlists.find(p => p.id == playlistId);
    if (playlist) {
      document.getElementById('playlistName').textContent = playlist.name;
      // Now fetch songs for this playlist
      fetch(`get_playlist_songs.php?playlist_id=${playlistId}`)
        .then(res => res.json())
        .then(songs => {
          const songList = document.getElementById('songList');
          if (songs.length === 0) {
            songList.innerHTML = '<p>No songs in this playlist.</p>';
          } else {
            songList.innerHTML = songs.map(song => `
              <div style="display: flex; align-items: center; margin-bottom: 20px; background: #222; padding: 10px; border-radius: 8px;">
                <img src="${song.image}" alt="${song.title}" style="width:60px; height:60px; object-fit:cover; border-radius:6px; margin-right:16px;">
                <div style="flex:1;">
                  <div style="font-weight:bold;">${song.title}</div>
                  <div style="color:#aaa;">${song.artist}</div>
                  <audio controls style="width:200px; margin-top:6px;">
                    <source src="${song.audio}" type="audio/mpeg">
                    Your browser does not support the audio element.
                  </audio>
                </div>
              </div>
            `).join('');
          }
        });
    } else {
      document.getElementById('playlistName').textContent = 'Playlist not found';
    }
  });