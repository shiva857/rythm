<?php
$conn = new mysqli("localhost", "root", "", "rythm");
$playlists = [];
$res = $conn->query("SELECT * FROM playlists");
while ($row = $res->fetch_assoc()) {
    // Fetch song IDs for this playlist
    $playlist_id = $row['id'];
    $songs = [];
    $song_res = $conn->query("SELECT song_id FROM playlist_songs WHERE playlist_id = $playlist_id");
    while ($song_row = $song_res->fetch_assoc()) {
        $songs[] = intval($song_row['song_id']);
    }
    $row['songs'] = $songs;
    $playlists[] = $row;
}
echo json_encode($playlists);
$conn->close();
?>