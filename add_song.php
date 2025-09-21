<?php
session_start();
if (!isset($_SESSION['admin'])) {
    header('Location: admin_login.php');
    exit;
}

$db = new mysqli('localhost', 'root', '', 'rythm');

$title = $_POST['title'];
$artist = $_POST['artist'];
$duration = $_POST['duration'];

// Handle audio upload
$audioPath = 'songss/' . basename($_FILES['audio']['name']);
move_uploaded_file($_FILES['audio']['tmp_name'], $audioPath);

// Handle image upload
$imagePath = 'images/' . basename($_FILES['image']['name']);
move_uploaded_file($_FILES['image']['tmp_name'], $imagePath);

$db->query("INSERT INTO songs (title, artist, image, duration, audio) VALUES ('$title', '$artist', '$imagePath', '$duration', '$audioPath')");
header('Location: admin_panel.php');