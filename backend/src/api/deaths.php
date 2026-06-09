<?php
require_once 'config.php';

// Require authentication for all operations
requireAuth();

// Require CSRF token for state-changing operations
requireCSRF();

$method = $_SERVER['REQUEST_METHOD'];
$db = getDB();

// GET - Fetch all death records
if ($method === 'GET') {
    $stmt = $db->query("SELECT * FROM death_registry ORDER BY death_date DESC");
    jsonResponse(true, $stmt->fetchAll());
}

// POST - Create new death record
if ($method === 'POST') {
    $input = getInput();

    if (empty($input['name']) || empty($input['death_date'])) {
        jsonResponse(false, null, 'Name and death date are required');
    }

    $stmt = $db->prepare("INSERT INTO death_registry (name, id_number, death_date, cause, family_contact, family_phone) VALUES (?, ?, ?, ?, ?, ?)");
    $result = $stmt->execute([
        $input['name'],
        $input['id_number'] ?? '',
        $input['death_date'],
        $input['cause'] ?? '',
        $input['family_contact'] ?? '',
        $input['family_phone'] ?? ''
    ]);

    if ($result) {
        jsonResponse(true, ['id' => $db->lastInsertId()], 'Death record created successfully');
    } else {
        jsonResponse(false, null, 'Failed to create death record');
    }
}

// PUT - Update death record
if ($method === 'PUT') {
    $input = getInput();
    $id = $_GET['id'] ?? null;

    if (!$id) {
        jsonResponse(false, null, 'Record ID is required');
    }

    $stmt = $db->prepare("UPDATE death_registry SET name=?, id_number=?, death_date=?, cause=?, family_contact=?, family_phone=? WHERE id=?");
    $result = $stmt->execute([
        $input['name'],
        $input['id_number'] ?? '',
        $input['death_date'],
        $input['cause'] ?? '',
        $input['family_contact'] ?? '',
        $input['family_phone'] ?? '',
        $id
    ]);

    if ($result) {
        jsonResponse(true, null, 'Death record updated successfully');
    } else {
        jsonResponse(false, null, 'Failed to update death record');
    }
}

// DELETE - Remove death record
if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;

    if (!$id) {
        jsonResponse(false, null, 'Record ID is required');
    }

    $stmt = $db->prepare("DELETE FROM death_registry WHERE id=?");
    $result = $stmt->execute([$id]);

    if ($result) {
        jsonResponse(true, null, 'Death record deleted successfully');
    } else {
        jsonResponse(false, null, 'Failed to delete death record');
    }
}
?>
