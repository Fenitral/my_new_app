Pour lier un formulaire à un tableau en Vue.js (version 3 avec <script setup>), on utilise deux concepts clés :

v-model : Pour capter en temps réel ce que l'utilisateur tape dans les champs du formulaire (liaison bidirectionnelle).

ref (Réactivité) : Un tableau réactif pour stocker la liste des données, et un objet réactif pour le formulaire.

<template>
  <div class="container">
    <h2>📝 Ajouter un Équipement</h2>

    <form @submit.prevent="ajouterElement" class="formulaire">
      <div class="field">
        <label>Nom de l'équipement (ex: PC-ADM-001) :</label>
        <input 
          type="text" 
          v-model="nouveauTicket.nom" 
          placeholder="Entrez le nom..." 
          required
        />
      </div>

      <div class="field">
        <label>Statut :</label>
        <select v-model="nouveauTicket.statut">
          <option value="En production">En production</option>
          <option value="Maintenance">Maintenance</option>
          <option value="En panne">En panne</option>
        </select>
      </div>

      <button type="submit" class="btn-add">➕ Ajouter au tableau</button>
    </form>

    <hr />

    <h2>📊 Liste des Équipements Saisis</h2>
    <table class="tableau">
      <thead>
        <tr>
          <th>N°</th>
          <th>Nom</th>
          <th>Type Extrait</th>
          <th>Statut</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="listeEquipements.length === 0">
          <td colspan="4" style="text-align: center; color: #aaa;">Aucun équipement ajouté.</td>
        </tr>
        
        <tr v-for="(item, index) in listeEquipements" :key="index">
          <td>{{ index + 1 }}</td>
          <td><strong>{{ item.nom }}</strong></td>
          <td><span class="badge">{{ item.type }}</span></td>
          <td>{{ item.statut }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 1. Déclaration du tableau réactif qui va contenir tous nos éléments
const listeEquipements = ref([])

// 2. Déclaration de l'objet réactif lié aux champs du formulaire via v-model
const nouveauTicket = ref({
  nom: '',
  statut: 'En production'
})

// 3. Fonction de traitement appelée lors de la soumission du formulaire
const ajouterElement = () => {
  // Extraction du type (PC, MN...) basé sur ce qu'on s'est dit (avant le premier tiret)
  const prefixe = nouveauTicket.value.nom.split('-')[0].toUpperCase().trim()
  
  // Création du nouvel objet à insérer
  const elementA Ajouter = {
    nom: nouveauTicket.value.nom,
    statut: nouveauTicket.value.statut,
    type: prefixe || 'AUTRE' // Si pas de tiret, met 'AUTRE'
  }

  // 🔥 Insertion dans le tableau réactif (.value.push)
  listeEquipements.value.push(elementAAjouter)

  // 🧹 Réinitialisation du formulaire pour la prochaine saisie
  nouveauTicket.value.nom = ''
  nouveauTicket.value.statut = 'En production'
}
</script>

MILA MIHAINO TSARA NDRI REHEFA LE MANAZAVA ALEA INY M. FA MANJARY TSY ARAKA 

CE QUI EST DANS SQLITE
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
> ─────────────────────────────────────────────
export async function getCategoryDetails(typeEquipement) {
  const database = await getDb()

  // 1. Trouver tous les tickets qui ont cet équipement
  const allTickets = database.exec(
    'SELECT id, ref_ticket, items, custom_cost, reopen_cost, last_added_cost FROM tickets'
  )
  if (!allTickets.length) return []

  >Filtrer les tickets qui contiennent le type demandé (PC, MN...)
  const ticketsConcernes = []
  for (const row of allTickets[0].values) {
    const [id, ref_ticket, items, custom_cost, reopen_cost, last_added_cost] = row

    // Parser les items
    const equipements = parseItems(items)
    const nbEquip     = equipements.length

    >Vérifier si ce ticket contient le type demandé
    const matchingEquip = equipements.filter(eq =>
      eq.split('-')[0].toUpperCase() === typeEquipement.toUpperCase()
    )
    if (matchingEquip.length === 0) continue

    // 2. Récupérer l'historique des mouvements pour ce ticket
    const history = database.exec(
      `SELECT user_action, old_status, new_status, date_action, time_action, comment
       FROM ticket_history
       WHERE num_ticket = ?
       ORDER BY rowid ASC`,
      [id]
    )

    const mouvements = []
    if (history.length && history[0].values.length) {
      for (const h of history[0].values) {
        const [user_action, old_status, new_status, date_action, time_action, comment] = h

        // Déterminer le type de mouvement depuis le commentaire
        let typeMvt   = 'inconnu'
        let valeur    = null
        let valeurStr = '—'

        if (comment?.includes('[Réouverture')) {
          typeMvt = 'open'
          // Extraire le % depuis le commentaire
          const match = comment.match(/\[Réouverture\s+([\d,\.]+)%\]/)
          if (match) {
            valeur    = parseFloat(match[1])
            valeurStr = `${valeur}%`
          }
        } else if (comment?.includes('[Annulation]')) {
          typeMvt   = 'cancel'
          valeurStr = '—'
        } else if (new_status === 'Closed' || new_status === 'Solved') {
          typeMvt = 'close'
          // Extraire le montant depuis le commentaire
          const match = comment?.match(/montant\s+([\d,\.]+)\s*Ar/i)
          if (match) {
            valeur    = parseFloat(match[1].replace(',', '.'))
            valeurStr = `${valeur} Ar`
          }
        } else if (new_status === 'New') {
          typeMvt   = 'open'
          valeurStr = '→ New'
        }

        mouvements.push({
          typeMvt,
          old_status,
          new_status,
          date:     date_action,
          heure:    time_action,
          valeur,
          valeurStr,
          comment,
        })
      }
    }

    // 3. Récupérer les coûts CSV3 pour ce ticket
    const costs = database.exec(
      `SELECT duration_second, time_cost, fixed_cost FROM ticket_costs WHERE num_ticket = ?`,
      [ref_ticket]
    )
    let totalCsvCost = 0
    if (costs.length && costs[0].values.length) {
      for (const c of costs[0].values) {
        totalCsvCost += (parseFloat(c[1]) || 0) + (parseFloat(c[2]) || 0)
      }
    }

    // 4. Répartir les coûts selon le nombre d'équipements du ticket
    const part = 1 / nbEquip

    ticketsConcernes.push({
      ref_ticket,
      equipements_du_ticket: equipements,     // tous les équipements de ce ticket
      equipements_categorie: matchingEquip,   // ceux qui appartiennent à notre catégorie
      part_cout:             part,            // fraction des coûts pour notre catégorie
      cout_csv:              totalCsvCost * part,
      super_cost:            (parseFloat(custom_cost)      || 0) * part,
      reopen_cost:           (parseFloat(reopen_cost)      || 0) * part,
      last_added_cost:       (parseFloat(last_added_cost)  || 0),
      mouvements,
    })
  }

  return ticketsConcernes
}

-----
>FLUX DE MODIFICATION:
>BASE : (SQLITE)
|
>DANS SCRIPT SETUP