<?php
// API Router
header('Content-Type: application/json');

$requestUri = $_SERVER['REQUEST_URI'];
$path = parse_url($requestUri, PHP_URL_PATH);

// Remove /api prefix if present
$path = preg_replace('#^/api#', '', $path);

// Map paths to API files
$routes = [
    '/health' => 'api/health.php',
    '/login' => 'api/login.php',
    '/csrf-token' => 'api/csrf-token.php',
    '/stats' => 'api/stats.php',
    '/contacts' => 'api/contacts.php',
    '/deaths' => 'api/deaths.php',
    '/population' => 'api/population.php',
    '/events' => 'api/events.php',
];

if (isset($routes[$path])) {
    require_once $routes[$path];
} else {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Endpoint not found']);
}
?>
