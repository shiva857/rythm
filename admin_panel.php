<?php 
session_start();
if (!isset($_SESSION['admin'])) {
    header('Location: admin_login.php');
    exit;
}

$db = new mysqli('localhost', 'root', '', 'rythm');
$songs = $db->query("SELECT * FROM songs");
$playlists = $db->query("SELECT * FROM playlists");
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Rythm Admin Panel</title>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <style>
        :root {
            --primary: #6c5ce7;
            --secondary: #a29bfe;
            --dark: #2d3436;
            --light: #f5f6fa;
            --success: #00b894;
            --danger: #d63031;
            --warning: #fdcb6e;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Poppins', sans-serif;
        }

        body {
            background-color: #f8f9fa;
            color: var(--dark);
            line-height: 1.6;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }

        header {
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 30px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .logout-btn {
            background-color: var(--danger);
            color: white;
            border: none;
            padding: 8px 15px;
            border-radius: 5px;
            cursor: pointer;
            transition: all 0.3s ease;
            text-decoration: none;
            font-size: 14px;
        }

        .logout-btn:hover {
            background-color: #c0392b;
            transform: translateY(-2px);
        }

        .card {
            background: white;
            border-radius: 10px;
            padding: 25px;
            margin-bottom: 30px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
        }

        .card h2 {
            color: var(--primary);
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid var(--secondary);
        }

        .form-group {
            margin-bottom: 15px;
        }

        input, button, textarea {
            width: 100%;
            padding: 12px;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 16px;
        }

        button {
            background-color: var(--primary);
            color: white;
            border: none;
            cursor: pointer;
            transition: all 0.3s ease;
            font-weight: 500;
        }

        button:hover {
            background-color: #5649d1;
            transform: translateY(-2px);
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }

        th, td {
            padding: 12px 15px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        th {
            background-color: var(--primary);
            color: white;
        }

        tr:nth-child(even) {
            background-color: #f8f9fa;
        }

        tr:hover {
            background-color: #f1f1f1;
        }

        .audio-preview {
            width: 150px;
            height: 30px;
        }

        .song-img {
            width: 50px;
            height: 50px;
            object-fit: cover;
            border-radius: 5px;
        }

        .action-btns {
            display: flex;
            gap: 10px;
        }

        .edit-btn, .delete-btn, .manage-btn {
            padding: 5px 10px;
            border-radius: 3px;
            font-size: 12px;
            width: auto;
            text-decoration: none;
            display: inline-block;
            text-align: center;
        }

        .edit-btn {
            background-color: var(--warning);
            color: var(--dark);
        }

        .delete-btn {
            background-color: var(--danger);
            color: white;
        }
        
        .manage-btn {
            background-color: var(--success);
            color: white;
        }
        
        .song-tag {
            display: inline-block;
            background-color: var(--secondary);
            color: white;
            padding: 2px 6px;
            border-radius: 3px;
            margin: 2px 0;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1><i class="fas fa-headphones"></i> Welcome, <?php echo htmlspecialchars($_SESSION['admin']); ?>!</h1>
            <a href="logout.php" class="logout-btn"><i class="fas fa-sign-out-alt"></i> Logout</a>
        </header>

        <div class="card">
            <h2><i class="fas fa-plus-circle"></i> Add New Song</h2>
            <form action="add_song.php" method="post" enctype="multipart/form-data">
                <div class="form-group">
                    <input name="title" placeholder="Title" required>
                </div>
                <div class="form-group">
                    <input name="artist" placeholder="Artist" required>
                </div>
                <div class="form-group">
                    <input name="duration" placeholder="Duration (e.g. 3:45)" required>
                </div>
                <div class="form-group">
                    <label>Audio File (MP3):</label>
                    <input type="file" name="audio" accept=".mp3" required>
                </div>
                <div class="form-group">
                    <label>Cover Image:</label>
                    <input type="file" name="image" accept="image/*" required>
                </div>
                <button type="submit"><i class="fas fa-music"></i> Add Song</button>
            </form>
        </div>

        <div class="card">
            <h2><i class="fas fa-list"></i> Create Playlist</h2>
            <form action="add_playlist.php" method="POST" enctype="multipart/form-data">
                <div class="form-group">
                    <input type="text" name="name" placeholder="Playlist Name" required>
                </div>
                <div class="form-group">
                    <textarea name="description" placeholder="Description"></textarea>
                </div>
                <div class="form-group">
                    <label>Cover Image:</label>
                    <input type="file" name="image" accept="image/*" required>
                </div>
                <button type="submit"><i class="fas fa-plus"></i> Create Playlist</button>
            </form>
        </div>

        <div class="card">
            <h2><i class="fas fa-music"></i> All Songs</h2>
            <div style="overflow-x: auto;">
                <table>
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Artist</th>
                            <th>Duration</th>
                            <th>Image</th>
                            <th>Audio</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php while($song = $songs->fetch_assoc()): ?>
                        <tr>
                            <td><?php echo htmlspecialchars($song['title']); ?></td>
                            <td><?php echo htmlspecialchars($song['artist']); ?></td>
                            <td><?php echo htmlspecialchars($song['duration']); ?></td>
                            <td>
                                <img src="<?php echo htmlspecialchars($song['image']); ?>" class="song-img">
                            </td>
                            <td>
                                <audio controls src="<?php echo htmlspecialchars($song['audio']); ?>" class="audio-preview"></audio>
                            </td>
                            <td class="action-btns">
                                <button class="edit-btn"><i class="fas fa-edit"></i> Edit</button>
                                <button class="delete-btn"><i class="fas fa-trash"></i> Delete</button>
                            </td>
                        </tr>
                        <?php endwhile; ?>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="card">
            <h2><i class="fas fa-list-ol"></i> All Playlists</h2>
            <div style="overflow-x: auto;">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Songs</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php while($playlist = $playlists->fetch_assoc()): ?>
                        <tr>
                            <td><?php echo htmlspecialchars($playlist['name']); ?></td>
                            <td><?php echo htmlspecialchars($playlist['description']); ?></td>
                            <td>
                                <?php
                                $pid = $playlist['id'];
                                $songsInPlaylist = $db->query("SELECT s.title FROM songs s JOIN playlist_songs ps ON s.id = ps.song_id WHERE ps.playlist_id = $pid");
                                while($s = $songsInPlaylist->fetch_assoc()) {
                                    echo '<span class="song-tag">' . htmlspecialchars($s['title']) . '</span><br>';
                                }
                                ?>
                            </td>
                            <td class="action-btns">
                                <button class="edit-btn"><i class="fas fa-edit"></i> Edit</button>
                                <button class="delete-btn"><i class="fas fa-trash"></i> Delete</button>
                                <a href="manage_playlist_songs.php?playlist_id=<?php echo $playlist['id']; ?>" class="manage-btn"><i class="fas fa-music"></i> Manage Songs</a>
                            </td>
                        </tr>
                        <?php endwhile; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</body>
</html>