<?php
require_once 'config.php';

try {
    $db = getDB();
    $db->query("SELECT 1");
    jsonResponse(true, ['status' => 'healthy', 'database' => 'connected'], 'API is running');
} catch (Exception $e) {
    jsonResponse(false, null, 'Health check failed');
}
?>
