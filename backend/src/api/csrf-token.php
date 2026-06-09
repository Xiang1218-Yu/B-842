<?php
require_once 'config.php';

// Require authentication to get CSRF token
requireAuth();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, null, 'Only GET method allowed');
}

// Generate or get existing CSRF token
$token = generateCSRFToken();

jsonResponse(true, ['csrf_token' => $token], 'CSRF token generated');
?>

