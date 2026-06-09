<?php
require_once 'config.php';

// Require authentication
requireAuth();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, null, 'Only GET method allowed');
}

try {
    $db = getDB();

    // Population statistics (simulated data based on death records)
    $total = 1500;
    $male = 780;
    $female = 720;
    $children = 280;
    $adults = 980;
    $seniors = 240;

    jsonResponse(true, [
        'total' => $total,
        'male' => $male,
        'female' => $female,
        'children' => $children,
        'adults' => $adults,
        'seniors' => $seniors
    ]);
} catch (PDOException $e) {
    jsonResponse(false, null, 'Failed to fetch population statistics');
}
?>
