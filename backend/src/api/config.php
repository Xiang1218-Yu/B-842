<?php
// Start session for authentication
session_start();

// Database configuration
define('DB_HOST', getenv('DB_HOST') ?: 'db');
define('DB_NAME', getenv('DB_NAME') ?: 'village_db');
define('DB_USER', getenv('DB_USER') ?: 'village_user');
define('DB_PASS', getenv('DB_PASS') ?: 'village_password');

// CORS headers - updated for credentials
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : 'http://localhost:3000';
header("Access-Control-Allow-Origin: $origin");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token');
header('Access-Control-Allow-Credentials: true');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Response helper
function jsonResponse($success, $data = null, $message = '', $statusCode = 200) {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => $success,
        'data' => $data,
        'message' => $message
    ], JSON_UNESCAPED_UNICODE);
    exit();
}


// Authentication check - require user to be logged in
function requireAuth() {
    if (!isset($_SESSION['user_id'])) {
        jsonResponse(false, null, 'Unauthorized - Please login first', 401);
    }
}

// Get current authenticated user
function getCurrentUser() {
    if (!isset($_SESSION['user_id'])) {
        return null;
    }
    return [
        'id' => $_SESSION['user_id'],
        'username' => $_SESSION['username'] ?? ''
    ];
}

// Get database connection
function getDB() {
    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];
        return new PDO($dsn, DB_USER, DB_PASS, $options);
    } catch (PDOException $e) {
        jsonResponse(false, null, 'Database connection failed: ' . $e->getMessage());
    }
}

// Get request input
function getInput() {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        $input = $_POST;
    }
    return $input;
}

// ============================================
// CSRF Protection Functions
// ============================================

// Generate CSRF token
function generateCSRFToken() {
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

// Get current CSRF token
function getCSRFToken() {
    return $_SESSION['csrf_token'] ?? null;
}

// Validate CSRF token
function validateCSRFToken($token) {
    if (!isset($_SESSION['csrf_token'])) {
        return false;
    }
    return hash_equals($_SESSION['csrf_token'], $token);
}

// Require CSRF token for state-changing operations
function requireCSRF() {
    $method = $_SERVER['REQUEST_METHOD'];

    // Only check CSRF for state-changing methods
    if (!in_array($method, ['POST', 'PUT', 'DELETE'])) {
        return;
    }

    // Get token from header
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? null;

    // If no token in header, try to get from request body
    if (!$token) {
        $input = getInput();
        $token = $input['csrf_token'] ?? null;
    }

    if (!$token || !validateCSRFToken($token)) {
        jsonResponse(false, null, 'CSRF token validation failed', 403);
    }
}

// ============================================
// Rate Limiting Functions
// ============================================

// Initialize rate limiting storage
if (!isset($_SESSION['rate_limit'])) {
    $_SESSION['rate_limit'] = [];
}

// Check rate limit
function checkRateLimit($key, $maxAttempts = 5, $timeWindow = 60) {
    $now = time();

    // Initialize key if not exists
    if (!isset($_SESSION['rate_limit'][$key])) {
        $_SESSION['rate_limit'][$key] = [
            'attempts' => [],
            'blocked_until' => 0
        ];
    }

    $rateData = &$_SESSION['rate_limit'][$key];

    // Check if currently blocked
    if ($rateData['blocked_until'] > $now) {
        $remainingTime = $rateData['blocked_until'] - $now;
        jsonResponse(false, null, "Too many requests. Please try again in {$remainingTime} seconds.", 429);
    }

    // Clean old attempts outside time window
    $rateData['attempts'] = array_filter($rateData['attempts'], function($timestamp) use ($now, $timeWindow) {
        return ($now - $timestamp) < $timeWindow;
    });

    // Check if exceeded max attempts
    if (count($rateData['attempts']) >= $maxAttempts) {
        $rateData['blocked_until'] = $now + $timeWindow;
        jsonResponse(false, null, "Too many requests. Please try again in {$timeWindow} seconds.", 429);
    }

    // Record this attempt
    $rateData['attempts'][] = $now;
}

// Reset rate limit for a key (e.g., after successful login)
function resetRateLimit($key) {
    if (isset($_SESSION['rate_limit'][$key])) {
        unset($_SESSION['rate_limit'][$key]);
    }
}
?>
