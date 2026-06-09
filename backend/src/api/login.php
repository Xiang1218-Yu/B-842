<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, null, 'Only POST method allowed');
}

// Apply rate limiting for login attempts (5 attempts per 60 seconds)
checkRateLimit('login_' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 5, 60);

$input = getInput();

if (empty($input['username']) || empty($input['password'])) {
    jsonResponse(false, null, 'Username and password are required');
}

try {
    $db = getDB();
    $stmt = $db->prepare("SELECT id, username, password, name FROM users WHERE username = ?");
    $stmt->execute([$input['username']]);
    $user = $stmt->fetch();

    if ($user && password_verify($input['password'], $user['password'])) {
        // Store user info in session
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];

        // Generate CSRF token for this session
        $csrfToken = generateCSRFToken();

        // Reset rate limit on successful login
        resetRateLimit('login_' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));

        unset($user['password']);
        $user['csrf_token'] = $csrfToken;
        jsonResponse(true, $user, 'Login successful');
    } else {
        jsonResponse(false, null, 'Invalid username or password', 401);
    }
} catch (PDOException $e) {
    jsonResponse(false, null, 'Login failed', 500);
}
?>
