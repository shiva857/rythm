<?php
// Start session and check admin login
session_start();
if (!isset($_SESSION['admin'])) {
    header('Location: admin_login.php');
    exit;
}

// 1. Initialize database connection FIRST
$db_host = 'localhost';
$db_user = 'root';
$db_pass = '';
$db_name = 'rythm';

$db = new mysqli($db_host, $db_user, $db_pass, $db_name);

// Check connection
if ($db->connect_error) {
    die("Database connection failed: " . $db->connect_error);
}

// 2. Get playlist ID with validation
$playlist_id = isset($_GET['playlist_id']) ? (int)$_GET['playlist_id'] : 0;
if ($playlist_id <= 0) {
    die("Invalid playlist ID");
}

// 3. Fetch playlist details
$playlist_query = $db->prepare("SELECT * FROM playlists WHERE id = ?");
$playlist_query->bind_param("i", $playlist_id);
$playlist_query->execute();
$playlist = $playlist_query->get_result()->fetch_assoc();

if (!$playlist) {
    die("Playlist not found");
}

// 4. Fetch all available songs
$all_songs = $db->query("SELECT * FROM songs ORDER BY title");

// 5. Fetch songs in this playlist
$playlist_songs = $db->prepare("
    SELECT s.* FROM songs s
    JOIN playlist_songs ps ON s.id = ps.song_id
    WHERE ps.playlist_id = ?
    ORDER BY s.title
");
$playlist_songs->bind_param("i", $playlist_id);
$playlist_songs->execute();
$playlist_songs_result = $playlist_songs->get_result();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Manage Playlist Songs - <?php echo htmlspecialchars($playlist['name']); ?></title>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ax/libs/font-awesome/6.0.0/css/all.min.css">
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
        
        body {
            font-family: 'Poppins', sans-serif;
            background-color: #f8f9fa;
            padding: 20px;
            color: var(--dark);
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
        }
        
        h1 {
            margin: 0;
            font-size: 1.5rem;
        }
        
        .back-btn {
            background-color: white;
            color: var(--primary);
            padding: 8px 15px;
            border-radius: 5px;
            text-decoration: none;
            font-weight: 500;
            transition: all 0.3s;
        }
        
        .back-btn:hover {
            background-color: var(--light);
            transform: translateY(-2px);
        }
        
        .song-lists-container {
            display: flex;
            gap: 20px;
            margin-top: 20px;
        }
        
        .song-list {
            flex: 1;
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        
        .song-list h2 {
            color: var(--primary);
            margin-top: 0;
            padding-bottom: 10px;
            border-bottom: 2px solid var(--secondary);
        }
        
        .song-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 0;
            border-bottom: 1px solid #eee;
        }
        
        .song-info {
            flex: 1;
        }
        
        .song-title {
            font-weight: 500;
        }
        
        .song-artist {
            font-size: 0.9rem;
            color: #666;
        }
        
        .song-actions button {
            border: none;
            padding: 6px 12px;
            border-radius: 4px;
            cursor: pointer;
            margin-left: 8px;
            font-size: 0.9rem;
            transition: all 0.2s;
        }
        
        .add-btn {
            background-color: var(--success);
            color: white;
        }
        
        .remove-btn {
            background-color: var(--danger);
            color: white;
        }
        
        .song-actions button:hover {
            opacity: 0.9;
            transform: translateY(-1px);
        }
        
        .no-songs {
            color: #666;
            font-style: italic;
            padding: 15px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1><i class="fas fa-music"></i> Manage Playlist: <?php echo htmlspecialchars($playlist['name']); ?></h1>
            <a href="admin_panel.php" class="back-btn"><i class="fas fa-arrow-left"></i> Back to Admin</a>
        </div>
        
        <div class="song-lists-container">
            <div class="song-list">
                <h2><i class="fas fa-list"></i> Available Songs</h2>
                <?php if ($all_songs->num_rows > 0): ?>
                    <?php while($song = $all_songs->fetch_assoc()): ?>
                    <div class="song-item">
                        <div class="song-info">
                            <div class="song-title"><?php echo htmlspecialchars($song['title']); ?></div>
                            <div class="song-artist"><?php echo htmlspecialchars($song['artist']); ?></div>
                        </div>
                        <div class="song-actions">
                            <form action="add_to_playlist.php" method="POST" style="display: inline;">
                                <input type="hidden" name="playlist_id" value="<?php echo $playlist_id; ?>">
                                <input type="hidden" name="song_id" value="<?php echo $song['id']; ?>">
                                <button type="submit" class="add-btn"><i class="fas fa-plus"></i> Add</button>
                            </form>
                        </div>
                    </div>
                    <?php endwhile; ?>
                <?php else: ?>
                    <div class="no-songs">No songs available in the database</div>
                <?php endif; ?>
            </div>
            
            <div class="song-list">
                <h2><i class="fas fa-play-circle"></i> Current Playlist Songs</h2>
                <?php if ($playlist_songs_result->num_rows > 0): ?>
                    <?php while($song = $playlist_songs_result->fetch_assoc()): ?>
                    <div class="song-item">
                        <div class="song-info">
                            <div class="song-title"><?php echo htmlspecialchars($song['title']); ?></div>
                            <div class="song-artist"><?php echo htmlspecialchars($song['artist']); ?></div>
                        </div>
                        <div class="song-actions">
                            <form action="remove_from_playlist.php" method="POST" style="display: inline;">
                                <input type="hidden" name="playlist_id" value="<?php echo $playlist_id; ?>">
                                <input type="hidden" name="song_id" value="<?php echo $song['id']; ?>">
                                <button type="submit" class="remove-btn"><i class="fas fa-times"></i> Remove</button>
                            </form>
                        </div>
                    </div>
                    <?php endwhile; ?>
                <?php else: ?>
                    <div class="no-songs">No songs in this playlist yet</div>
                <?php endif; ?>
            </div>
        </div>
    </div>
</body>
</html>