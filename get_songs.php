<?php
$conn = new mysqli("localhost", "root", "", "rythm"); // Update credentials if needed
$result = $conn->query("SELECT * FROM songs");
$songs = [];
while ($row = $result->fetch_assoc()) {
    $songs[] = $row;
}
echo json_encode($songs);
$conn->close();
?>