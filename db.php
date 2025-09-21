<?php
$host = "localhost";
$username = "root";
$password = ""; // default XAMPP MySQL password is blank
$dbname = "ryy";

$conn = new mysqli($host, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>
