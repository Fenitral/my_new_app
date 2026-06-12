-- ============================================
-- Script insertion tickets de test GLPI
-- Base : glpi | Table : glpi_tickets
-- ============================================

select * from glpi_tickets;
select id,name from glpi_tickets;


INSERT INTO glpi_tickets 
  (name, date, date_creation, date_mod, status, type, urgency, impact, priority, content, users_id_recipient, entities_id)
VALUES

-- Tickets INCIDENTS (type = 1)
('Ordinateur ne démarre plus',        NOW() - INTERVAL 5 DAY,  NOW() - INTERVAL 5 DAY,  NOW() - INTERVAL 1 DAY,  1, 1, 3, 3, 3, 'Le PC du bureau 201 ne s''allume plus depuis ce matin. Aucun voyant lumineux.',         2, 1),
('Écran noir après connexion',        NOW() - INTERVAL 4 DAY,  NOW() - INTERVAL 4 DAY,  NOW() - INTERVAL 2 DAY,  2, 1, 4, 3, 4, 'Après la saisie du mot de passe Windows, l''écran reste noir.',                         3, 1),
('Imprimante hors service',           NOW() - INTERVAL 3 DAY,  NOW() - INTERVAL 3 DAY,  NOW() - INTERVAL 1 DAY,  2, 1, 3, 2, 3, 'L''imprimante du service comptabilité affiche "erreur papier" en permanence.',           4, 1),
('Clavier qui ne répond plus',        NOW() - INTERVAL 2 DAY,  NOW() - INTERVAL 2 DAY,  NOW(),                   1, 1, 2, 2, 2, 'Le clavier USB ne fonctionne plus après redémarrage.',                                   2, 1),
('Virus détecté sur le poste',        NOW() - INTERVAL 6 DAY,  NOW() - INTERVAL 6 DAY,  NOW() - INTERVAL 3 DAY,  5, 1, 5, 5, 5, 'L''antivirus a détecté une menace critique. Poste mis en quarantaine.',                  3, 1),
('Connexion internet très lente',     NOW() - INTERVAL 1 DAY,  NOW() - INTERVAL 1 DAY,  NOW(),                   1, 1, 3, 3, 3, 'La connexion internet est extrêmement lente depuis hier après-midi.',                    4, 1),
('Panne serveur de fichiers',         NOW() - INTERVAL 7 DAY,  NOW() - INTERVAL 7 DAY,  NOW() - INTERVAL 5 DAY,  6, 1, 5, 5, 5, 'Le serveur de fichiers partagés est inaccessible pour tout le département.',             2, 1),
('Souris défectueuse',                NOW() - INTERVAL 1 DAY,  NOW() - INTERVAL 1 DAY,  NOW(),                   1, 1, 1, 1, 1, 'La souris du poste PC-ADM-001 double-clique toute seule.',                               3, 1),

-- Tickets DEMANDES DE SERVICE (type = 2)
('Installation logiciel Excel',       NOW() - INTERVAL 3 DAY,  NOW() - INTERVAL 3 DAY,  NOW() - INTERVAL 1 DAY,  2, 2, 2, 2, 2, 'Besoin d''installer Microsoft Excel sur le poste du service RH.',                       4, 1),
('Création compte utilisateur',       NOW() - INTERVAL 4 DAY,  NOW() - INTERVAL 4 DAY,  NOW() - INTERVAL 2 DAY,  5, 2, 2, 1, 1, 'Nouvel employé arrivé lundi, besoin d''un compte Windows et email.',                    2, 1),
('Ajout mémoire RAM sur PC-LAB-002',  NOW() - INTERVAL 5 DAY,  NOW() - INTERVAL 5 DAY,  NOW() - INTERVAL 1 DAY,  2, 2, 3, 3, 3, 'Le PC du laboratoire IA est trop lent. Demande d''ajout de RAM (8Go → 16Go).',           3, 1),
('Demande second écran',              NOW() - INTERVAL 2 DAY,  NOW() - INTERVAL 2 DAY,  NOW(),                   1, 2, 1, 1, 1, 'Demande d''un second moniteur pour le poste de travail du développeur.',                 4, 1),
('Migration données ancien PC',       NOW() - INTERVAL 8 DAY,  NOW() - INTERVAL 8 DAY,  NOW() - INTERVAL 4 DAY,  6, 2, 3, 2, 3, 'Besoin de migrer les données de l''ancien PC vers le nouveau poste.',                   2, 1),
('Configuration VPN télétravail',     NOW() - INTERVAL 3 DAY,  NOW() - INTERVAL 3 DAY,  NOW() - INTERVAL 1 DAY,  4, 2, 2, 2, 2, 'Besoin de configurer l''accès VPN pour télétravailler depuis domicile.',                 3, 1),
('Renouvellement licence antivirus',  NOW() - INTERVAL 1 DAY,  NOW() - INTERVAL 1 DAY,  NOW(),                   1, 2, 2, 2, 2, 'La licence antivirus de 5 postes expire dans 7 jours. Demande de renouvellement.',       4, 1),
('Formation utilisation Teams',       NOW() - INTERVAL 6 DAY,  NOW() - INTERVAL 6 DAY,  NOW() - INTERVAL 2 DAY,  5, 2, 1, 1, 1, 'L''équipe administrative demande une formation sur Microsoft Teams.',                    2, 1);