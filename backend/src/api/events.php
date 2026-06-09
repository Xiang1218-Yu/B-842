<?php
require_once 'config.php';

// Require authentication for all operations
requireAuth();

// Require CSRF token for state-changing operations
requireCSRF();

$method = $_SERVER['REQUEST_METHOD'];
$db = getDB();

// GET - Fetch all events
if ($method === 'GET') {
    $stmt = $db->query("SELECT * FROM events ORDER BY publish_date DESC");
    jsonResponse(true, $stmt->fetchAll());
}

// POST - Create new event
if ($method === 'POST') {
    $input = getInput();

    if (empty($input['title']) || empty($input['content']) || empty($input['publish_date'])) {
        jsonResponse(false, null, 'Title, content and publish date are required');
    }

    $stmt = $db->prepare("INSERT INTO events (title, content, publish_date) VALUES (?, ?, ?)");
    $result = $stmt->execute([
        $input['title'],
        $input['content'],
        $input['publish_date']
    ]);

    if ($result) {
        jsonResponse(true, ['id' => $db->lastInsertId()], 'Event created successfully');
    } else {
        jsonResponse(false, null, 'Failed to create event');
    }
}

// PUT - Update event
if ($method === 'PUT') {
    $input = getInput();
    $id = $_GET['id'] ?? null;

    if (!$id) {
        jsonResponse(false, null, 'Event ID is required');
    }

    $stmt = $db->prepare("UPDATE events SET title=?, content=?, publish_date=? WHERE id=?");
    $result = $stmt->execute([
        $input['title'],
        $input['content'],
        $input['publish_date'],
        $id
    ]);

    if ($result) {
        jsonResponse(true, null, 'Event updated successfully');
    } else {
        jsonResponse(false, null, 'Failed to update event');
    }
}

// DELETE - Remove event
if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;

    if (!$id) {
        jsonResponse(false, null, 'Event ID is required');
    }

    $stmt = $db->prepare("DELETE FROM events WHERE id=?");
    $result = $stmt->execute([$id]);

    if ($result) {
        jsonResponse(true, null, 'Event deleted successfully');
    } else {
        jsonResponse(false, null, 'Failed to delete event');
    }
}
?>
