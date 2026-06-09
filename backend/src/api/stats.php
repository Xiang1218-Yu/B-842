<?php
require_once 'config.php';

// Require authentication
requireAuth();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, null, 'Only GET method allowed');
}

try {
    $db = getDB();

    $contacts = $db->query("SELECT COUNT(*) as count FROM contacts")->fetch()['count'];
    $deaths = $db->query("SELECT COUNT(*) as count FROM death_registry")->fetch()['count'];
    $population = 1500; // Default population estimate
    $events = $db->query("SELECT COUNT(*) as count FROM events")->fetch()['count'];

    jsonResponse(true, [
        'contacts' => (int)$contacts,
        'deaths' => (int)$deaths,
        'population' => (int)$population,
        'events' => (int)$events
    ]);
} catch (PDOException $e) {
    jsonResponse(false, null, 'Failed to fetch statistics');
}
?>
