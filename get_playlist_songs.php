<?php
header('Content-Type: application/json');
$db = new mysqli('localhost', 'root', '', 'rythm');
$playlist_id = intval($_GET['playlist_id']);
$result = $db->query("SELECT s.* FROM songs s JOIN playlist_songs ps ON s.id = ps.song_id WHERE ps.playlist_id = $playlist_id");
$songs = [];
while ($row = $result->fetch_assoc()) {
    $songs[] = $row;
}
echo json_encode($songs);
?>