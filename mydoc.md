2️⃣ onMounted() - Qu'est-ce que c'est ?
C'est un "Hook" Vue.js = une fonction qui s'exécute à un moment spécifique du cycle de vie d'un composant.

onMounted(async () => {  // S'exécute UNE SEULE FOIS quand le composant s'affiche
-----------------------------
Quand utiliser : Données qui changent (inputs, toggles, listes)
Timeline ? toggles?
--------------------------------
(l'écran affiche le spinner ⏳)

onMounted(async () => {  // S'exécute UNE SEULE FOIS quand le composant s'affiche
  try {
    stats.value = await getStats()  // Charger les stats depuis la base
  } catch (err) {
    // Si erreur → afficher le message d'erreur
    error.value = 'Erreur lors du chargement...'
  } finally {
    // TOUJOURS exécuté à la fin (erreur ou pas)
    loading.value = false  // Arrêter l'animation de chargement
  }
})
Les 3 parties try/catch/finally :
•	try = "essaie de faire ça"
•	catch = "si ça casse, fais ça"
•	finally = "dans tous les cas, fais ça à la fin"

computed() = quoi ?
C'est une fonction Vue.js qui recalcule automatiquement quand les dépendances changent.

Donc si tu tapes dans la recherche → filteredTickets se recalcule tout seul ! ⚡

