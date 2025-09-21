<?php
$conn = new mysqli("localhost", "root", "", "rythm");

$name = $_POST['name'];
$description = $_POST['description'];
$imagePath = '';

if (isset($_FILES['image']) && $_FILES['image']['error'] == 0) {
    $targetDir = "images/";
    $fileName = basename($_FILES["image"]["name"]);
    $targetFile = $targetDir . uniqid() . "_" . $fileName;
    if (move_uploaded_file($_FILES["image"]["tmp_name"], $targetFile)) {
        $imagePath = $targetFile;
    }
}

$stmt = $conn->prepare("INSERT INTO playlists (name, description, image) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $name, $description, $imagePath);
$stmt->execute();
$stmt->close();
$conn->close();

header("Location: admin_panel.php"); // or wherever you want to redirect
?>