<?php
require_once 'config.php';

// Require authentication for all operations
requireAuth();

// Require CSRF token for state-changing operations
requireCSRF();

$method = $_SERVER['REQUEST_METHOD'];
$db = getDB();

// GET - Fetch all contacts
if ($method === 'GET') {
    $stmt = $db->query("SELECT * FROM contacts ORDER BY created_at DESC");
    jsonResponse(true, $stmt->fetchAll());
}

// POST - Create new contact
if ($method === 'POST') {
    $input = getInput();

    if (empty($input['name']) || empty($input['phone'])) {
        jsonResponse(false, null, 'Name and phone are required');
    }

    $stmt = $db->prepare("INSERT INTO contacts (name, phone, address, role, notes) VALUES (?, ?, ?, ?, ?)");
    $result = $stmt->execute([
        $input['name'],
        $input['phone'],
        $input['address'] ?? '',
        $input['role'] ?? '',
        $input['notes'] ?? ''
    ]);

    if ($result) {
        jsonResponse(true, ['id' => $db->lastInsertId()], 'Contact created successfully');
    } else {
        jsonResponse(false, null, 'Failed to create contact');
    }
}

// PUT - Update contact
if ($method === 'PUT') {
    $input = getInput();
    $id = $_GET['id'] ?? null;

    if (!$id) {
        jsonResponse(false, null, 'Contact ID is required');
    }

    $stmt = $db->prepare("UPDATE contacts SET name=?, phone=?, address=?, role=?, notes=? WHERE id=?");
    $result = $stmt->execute([
        $input['name'],
        $input['phone'],
        $input['address'] ?? '',
        $input['role'] ?? '',
        $input['notes'] ?? '',
        $id
    ]);

    if ($result) {
        jsonResponse(true, null, 'Contact updated successfully');
    } else {
        jsonResponse(false, null, 'Failed to update contact');
    }
}

// DELETE - Remove contact
if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;

    if (!$id) {
        jsonResponse(false, null, 'Contact ID is required');
    }

    $stmt = $db->prepare("DELETE FROM contacts WHERE id=?");
    $result = $stmt->execute([$id]);

    if ($result) {
        jsonResponse(true, null, 'Contact deleted successfully');
    } else {
        jsonResponse(false, null, 'Failed to delete contact');
    }
}
?>
