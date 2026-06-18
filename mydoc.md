--------------
AVANT ENREGISTREMENT: 
FERMER toutes les onglets de IA
afficher l'etu sur le txt + HEURE DE DEBUT DE L'ENREGISTREMENT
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

---------------------------------------------------------------------------------------------------------
Get-ChildItem C:\xampp\htdocs\S6\my_new_app -Recurse -File |
Where-Object {$_.LastWriteTime -gt (Get-Date).AddMinutes(-30)} |
Sort-Object LastWriteTime -Descending |
Select-Object LastWriteTime, FullName

>ping -t 8.8.8.8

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