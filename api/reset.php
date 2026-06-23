<?php
// api/reset.php

// 1. On inclut config.php qui gère les en-têtes CORS et crée la variable $pdo
require_once 'config.php';

try {
    // Désactiver temporairement les contraintes de clés étrangères
    $pdo->exec("SET FOREIGN_KEY_CHECKS = 0;");
    
    // On vide les tables réelles de GLPI dans MySQL
    $pdo->exec("TRUNCATE TABLE glpi_tickets;");
    $pdo->exec("TRUNCATE TABLE glpi_computers;");
    $pdo->exec("TRUNCATE TABLE glpi_monitors;");
    
    // Réactiver les contraintes
    $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");

    echo json_encode([
        "status" => "success",
        "message" => "Tables GLPI vidées avec succès dans MySQL !"
    ]);

} catch (Exception $e) {
    // Si une table n'existe pas ou qu'il y a une erreur SQL, on renvoie l'erreur proprement
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Erreur MySQL lors du TRUNCATE : " . $e->getMessage()
    ]);
}