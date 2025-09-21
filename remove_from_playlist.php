<?php
session_start();
if (!isset($_SESSION['admin'])) {
    header('Location: admin_login.php');
    exit;
}

$db = new mysqli('localhost', 'root', '', 'rythm');
if ($db->connect_error) {
    die("Connection failed: " . $db->connect_error);
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $playlist_id = intval($_POST['playlist_id']);
    $song_id = intval($_POST['song_id']);
    
    $db->query("DELETE FROM playlist_songs WHERE playlist_id = $playlist_id AND song_id = $song_id");
    
    header("Location: manage_playlist_songs.php?playlist_id=$playlist_id");
    exit;
}
?>