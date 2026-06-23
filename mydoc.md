--------------
AVANT ENREGISTREMENT: 
FERMER toutes les onglets de IA
afficher l'etu sur le txt + HEURE DE DEBUT DE L'ENREGISTREMENT
>ping -t 8.8.8.8

const { getDb } = await import('/src/services/sqliteService.js')
const db = await getDb()

// Voir toutes les fermetures enregistrées
const r = db.exec(
    `SELECT id,num_ticket, type_mouvement,montant FROM ticket_history
    WHERE type_mouvement = 'cancel'`
  )
console.table(r[0]?.values.map(v => ({
  id: v[0],
  num_ticket: v[1],
  type_mouvement: v[2], 
  montant: v[3],

})))

const r = db.exec(
    `SELECT id,custom_cost,last_added_cost FROM tickets
    WHERE id =1`
  )
console.table(r[0]?.values.map(v => ({
  id_tickets: v[0],
  time_cost: v[1],
  fixed_cost: v[2], 
})))


custom_cost: v[2], --LAST-ADDED-SUPERCOST
(index)
status
custom_cost
reopen_cost
last_added_cost
0	'Closed'	229	47.25	100
1	'Closed'	400	75	100

      UPDATE tickets
      SET status = 'close', custom_cost = 0, last_added_cost =100
      WHERE id = 1

const { getDb } = await import('/src/services/sqliteService.js')
const db = await getDb()

// Voir toutes les fermetures enregistrées
const r = db.run('UPDATE tickets
      SET status = 'close', custom_cost = 0, last_added_cost =100
      WHERE id = 1')


console.table(r[0]?.values.map(v => ({
  ticket: v[0],
  numTicket: v[1],
  montant: v[2]
})))


---------------------------------------------------------------------------------------------------------
Get-ChildItem C:\xampp\htdocs\S6\my_new_app -Recurse -File |
Where-Object {$_.LastWriteTime -gt (Get-Date).AddMinutes(-30)} |
Sort-Object LastWriteTime -Descending |
Select-Object LastWriteTime, FullName

>ping -t 8.8.8.8
-----------------

>onMounted() - Qu'est-ce que c'est ?
C'est un "Hook" Vue.js = une fonction qui s'exécute à un moment spécifique du cycle de vie d'un composant.

onMounted(async () => {  // S'exécute UNE SEULE FOIS quand le composant s'affiche
-----------------------------
Quand utiliser : Données qui changent (inputs, toggles, listes)
Timeline ? toggles?

--------------------------------
Les 3 parties try/catch/finally :
•	try = "essaie de faire ça"
•	catch = "si ça casse, fais ça"
•	finally = "dans tous les cas, fais ça à la fin"

>computed() = quoi ?
C'est une fonction Vue.js qui recalcule automatiquement quand les dépendances changent.

Donc si tu tapes dans la recherche → filteredTickets se recalcule tout seul ! ⚡

----------------------------------------------------------------------------------------------------------
GLPI                                                                                                      |
----------------------------------------------------------------------------------------------------------
COTEE MAMPANDEH AN LE PROJET : 
<!-- Tu peux d'ailleurs forcer manuellement le vidage local depuis la console de ton navigateur (F12) en collant cette commande : -->
>localStorage.removeItem('glpi_sqlite'); location.reload();

CE QUI EST DANS SQLITE
---------------------------------------------------
Table tickets :
  ref_ticket, items, custom_cost, reopen_cost, last_added_cost

Table ticket_history :
  num_ticket, user_action, old_status, new_status, 
  date_action, time_action, comment
  
Table ticket_costs (CSV3) :
  num_ticket, duration_second, time_cost, fixed_cost

FIANARANA RESAKA COTEE BASE : MODELE A SUIVRE: 
// ─────────────────────────────────────────────
>Récupérer le détail des mouvements par catégorie d'asset
>Exemple : getCategoryDetails('PC') 
>  → tous les tickets avec un PC, avec leurs mouvements

-----
>FLUX DE MODIFICATION:
>BASE : (SQLITE)
|
>DANS SCRIPT SETUP
|
>Template

Pour lier un formulaire à un tableau en Vue.js (version 3 avec <script setup>), on utilise deux concepts clés :
v-model : Pour capter en temps réel ce que l'utilisateur tape dans les champs du formulaire (liaison bidirectionnelle).
ref (Réactivité) : Un tableau réactif pour stocker la liste des données, et un objet réactif pour le formulaire.

MILA MIHAINO TSARA NDRI REHEFA LE MANAZAVA ALEA INY M. FA MANJARY TSY ARAKA 

NOTE VUE 
👉 Si une donnée est utilisée dans le template (v-model, {{ }}, v-if, etc.), elle doit généralement être déclarée en dehors des fonctions, au niveau du composant avec ref() ou reactive().

-----
RESET DANS GLPI : 
Pour initialiser correctement la session avec l'API GLPI, il faut utiliser le point de terminaison (endpoint) officiel de GLPI : initSession. On doit lui envoyer l'App-Token et l'User-Token (ou un encodage Login/Password en Base64).



---------------------
QUESTION: 
----------------
A METTRE DANS LE FUTUR DOCUMENTATION:
comment recuperer la valeur d'une formulaire :
puis le stocker, et l'afficher apres stp ? 
------------
ma comprehension:
est-ce juste :
chaque modification cotee metier concernant le kanban , est-ce que c toujours le sqliteService qui gere cela stp ?!

-----
FUNCTION : 
EXPORT 
ASYNC
CONST ...

, ajoute cette fonction et oublie pas le mot-clé '<export>' pour que <ton composant Vue puisse l'utiliser> :
-------------
>pourquoi a t-on besoin du back-end intermediaire pour la base mysql et le VueJs (navigateur)
Comme ton application actuelle tourne entièrement dans le navigateur côté client (Vue.js), JavaScript (dans le navigateur) ne peut pas se connecter directement à une base MySQL pour des raisons de sécurité. Tu as donc besoin d'un petit intermédiaire (un Backend).

---------------
FOMBA FIJERENA TABLE DANS LE NAVIGATEUR :
const { getDb } = await import('/src/services/sqliteService.js')
const db = await getDb()

// Voir toutes les fermetures enregistrées
const r = db.exec('SELECT id_ticket, montant, created_at FROM ticket_fermetures')
console.table(r[0]?.values.map(v => ({
  ticket: v[0],
  montant: v[1],
  date: v[2]
})))

--------------
CHECK-LIST: 
ajouter colonne coefficient:
1. NewImportPage.vue  → lire la nouvelle colonne depuis le CSV
2. sqliteService.js   → créer la colonne en base + l'utiliser
3. FoKanbanView.vue   → passer le coefficient au formulaire (optionnel)

NewImportPage.vue
<!-- importerCSV(), ajoutez la lecture de parts[4] : -->
                          for (const line of dataLines) {
                            if (!line.trim()) continue

                            const parts = parseCsvLine(line, sep).map(p =>
                              p.replace(/\r/g, '').replace(/^'|'$/g, '')
                            )

                            console.log('📋 Parts:', parts)
                            //           [0]   [1]    [2]      [3]           [4]
                            //            id   mvt   valeur  mode_number  coefficient ← nouveau

                            if (parts.length < 2) continue

                            const idTicket    = parseInt(parts[0])
                            const mouvement   = parts[1]?.toLowerCase().trim()
                            const valeur      = parts[2] && parts[2] !== ''
                              ? parseFloat(parts[2].replace(',', '.'))
                              : null
                            const mode_number = parts[3] && parts[3] !== ''
                              ? parseInt(parts[3])
                              : 1

                            // ✅ NOUVEAU — lire le coefficient
                            const coefficient = parts[4] && parts[4] !== ''
                              ? parseFloat(parts[4].replace(',', '.'))
                              : 1   // ← valeur par défaut = 1 (pas d'effet)

                            if (!idTicket || !mouvement) continue

                            // ✅ Ajouter dans le tableau
                            tableauMouvements.value.push({
                              idTicket,
                              mouvement,
                              valeur,
                              mode_number,
                              coefficient   // ← nouveau champ
                            })
                            count++
                          }
<!-- NewImportPage.vue → afficher dans le tableau -->
  <thead>
    <tr>
      <th>N°</th>
      <th>Ticket</th>
      <th>Mouvement</th>
      <th>Valeur</th>
      <th>Mode</th>
      <th>Coefficient</th>  <!-- ✅ nouveau -->
      <th>Action</th>
    </tr>
  </thead>
                          
  <!-- NewImportPage.vue → passer à CostPourcentageReopen
Dans sauvegarder() : -->
                      mvt.valeur    ?? 0,
                        'reouverture',
                        mvt.mode_number ?? 1,
                        mvt.coefficient ?? 1   // ✅ nouveau paramètre

<!-- Étape 4 — sqliteService.js → ajouter colonne en base
Dans createTables() -->
                      db.run(`
                        CREATE TABLE IF NOT EXISTS tickets (
                          id              INTEGER PRIMARY KEY AUTOINCREMENT,
                          ref_ticket      INTEGER,
                          ...
                          mode_number     REAL DEFAULT 1,
                          coefficient     REAL DEFAULT 1   -- ✅ nouveau
                        )
                      `)

                      // Migration pour bases existantes
                      try {
                        db.run('ALTER TABLE tickets ADD COLUMN coefficient REAL DEFAULT 1')
                      } catch(e) {}

<!-- Étape 5 — sqliteService.js → utiliser dans CostPourcentageReopen -->
                    export async function CostPourcentageReopen(
                      id,
                      newStatus,
                      comment      = '',
                      pourcentage  = 0,
                      actionType   = 'reouverture',
                      mode_number  = 1,
                      coefficient  = 1   // ✅ nouveau paramètre
                    ) {

                      // ... code existant ...

                      } else {
                        let partReopenCalculee = 0
                        const pct   = parseFloat(pourcentage) || 0
                        const mode  = parseInt(mode_number)   || 1
                        const coeff = parseFloat(coefficient) || 1  // ✅ nouveau

                        // ... lecture ticket_fermetures ...

                        if (mode === 1) {
                          partReopenCalculee = (derniereActionMontant * pct) / 100

                        } else if (mode === 2) {
                          const premier = montantsFermeture[0] ?? derniereActionMontant
                          partReopenCalculee = (premier * pct) / 100

                        } else if (mode === 3) {
                          const somme   = montantsFermeture.reduce((a, b) => a + b, 0)
                          const moyenne = somme / (montantsFermeture.length || 1)
                          partReopenCalculee = (moyenne * pct) / 100

                        } else {
                          const somme = montantsFermeture.reduce((a, b) => a + b, 0)
                          partReopenCalculee = (somme * pct) / 100
                        }

                        // ✅ Appliquer le coefficient APRÈS le calcul du mode
                        partReopenCalculee = partReopenCalculee * coeff
                        console.log(`   × coefficient ${coeff} = ${partReopenCalculee}`)

                        // ... UPDATE tickets ...
                      }
                    }
-------
    CREATE TABLE IF NOT EXISTS assets 
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      name             TEXT,
      status           TEXT,
      location         TEXT,
      manufacturer     TEXT,
      item_type        TEXT,
      model            TEXT,
      inventory_number TEXT UNIQUE,
      user_assigned    TEXT,
      image_base64     TEXT,   
      image_type       TEXT  


    CREATE TABLE IF NOT EXISTS tickets 
      id          INTEGER PRIMARY KEY,
      ref_ticket  INTEGER,
      date        TEXT,
      heure       TEXT,
      type        TEXT,
      titre       TEXT,
      description TEXT,
      status      TEXT,
      priority    TEXT,
      items       TEXT,
      custom_cost REAL DEFAULT NULL, -- 💡 NULL par défaut pour repérer les tickets jamais déplacés
      reopen_cost REAL DEFAULT 0,
      last_added_cost  REAL DEFAULT 0,
      mode_number      REAL DEFAULT 1
      );
      

    CREATE TABLE IF NOT EXISTS ticket_costs 
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      num_ticket       INTEGER,
      duration_second  INTEGER,
      time_cost        REAL,
      fixed_cost       REAL


    CREATE TABLE IF NOT EXISTS ticket_history 
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      num_ticket   INTEGER,
      user_action  TEXT,
      old_status   TEXT,
      new_status   TEXT,
      date_action  TEXT,
      time_action  TEXT,
      comment      TEXT