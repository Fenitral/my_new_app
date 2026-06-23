<template>
  <div class="container mt-4">
    <h2 class="mb-4">Gestion des Actions (Réouvertures & Clôtures)</h2>

    <div class="card shadow-sm">
      <div class="card-body p-0">
        <table class="table table-hover mb-0" width="600px">
          <thead class="table-light">
            <tr>
              <th>Ticket</th>
              <th>Type d'action</th>
              <th>Mode actif</th>
              <th>Valeur saisie</th>
              <th class="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in actionsHistory" :key="item.history_id">
              <td><strong>{{ item.ref_ticket }}</strong></td>
              <td>
                <span :class="item.typeMvt === 'open' ? 'badge bg-warning text-dark' : 'badge bg-success'">
                  {{ item.typeMvt === 'open' ? 'Réouverture' : ' Clôture (Close)' }}
                </span>
              </td>
              <td>
                <span class="text-muted">{{ item.typeMvt === 'open' ? 'Mode ' + item.mode : '—' }}</span>
              </td>
              <td>
                <strong>
                  {{ item.typeMvt === 'open' ? item.valeur + ' %' : formatDeviseLocal(item.valeur) + ' Ar' }}
                </strong>
              </td>
              <td class="text-end">
                <button class="btn btn-sm btn-outline-primary" @click="ouvrirModale(item)">
                  Modifier
                </button>
              </td>
            </tr>
            <tr v-if="actionsHistory.length === 0">
              <td colspan="6" class="text-center py-4 text-muted">
                Aucun mouvement de réouverture ou de clôture trouvé dans l'historique.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showModal" class="modal-backdrop fade show"></div>
    <div v-if="showModal" class="modal fade show d-block" tabindex="-1">
      <div class="modal-content-custom">
        <div class="modal-header">
          <h5 class="modal-title">Modifier l'action du {{ ligneEnCours.ref_ticket }}</h5>
          <button type="button" class="btn-close" @click="showModal = false"></button>
        </div>
        <div class="modal-body">

          <div v-if="ligneEnCours.typeMvt === 'open'">
            <div class="mb-3">
              <label class="form-label">Mode de réouverture (1 à 4)</label>
              <select class="form-select" v-model="form.mode">
                <option value="1">1 — Mode Standard</option>
                <option value="2">2 — Mode Avancé</option>
                <option value="3">3 — Mode Spécifique</option>
                <option value="4">4 — Mode Urgent</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">Pourcentage de valeur (%)</label>
              <input type="number" class="form-control" v-model.number="form.valeur" min="0" max="100" />
            </div>
          </div>

          <div v-else-if="ligneEnCours.typeMvt === 'close'">
            <div class="mb-3">
              <label class="form-label">Valeur du montant à la clôture (Ar)</label>
              <input type="number" class="form-control" v-model.number="form.valeur" min="0" />
            </div>
          </div>

        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="showModal = false">Annuler</button>
          <button type="button" class="btn btn-primary" @click="sauvegarderChangements">
            Appliquer la modification
          </button>
        </div>
      </div>
    </div>
  </div>
  <div>
    <h2>Liste des annulations</h2>
    <table width="300px" border="1px">
      <thead>
          <th>id</th>
          <th>numero ticket</th>
          <th>status</th>
          <th>montant</th>
          <th>action</th>
      </thead>
      <tbody>
            <tr v-for="item in cancels" :key="item.ticket_id">
              <td><strong >{{ item.ticket_id }}</strong></td>
              <td><strong>{{ item.Num_Ticket }}</strong></td>
              <td>
                <span>
                  {{ item.typeMvt }}
                </span>
              </td>
              <td><strong>{{ item.montant }}</strong></td>
              <td class="text-end">
                <button class="btn btn-sm btn-outline-primary" @click="ouvrirCancelModal(item)">
                  Retablir
                </button>
              </td>
            </tr>
      </tbody>
    </table>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getModificationsHistory,retablir, updateHistoryLine,getCanceledTickets } from '@/services/sqliteService'

const actionsHistory = ref([])
const showModal = ref(false)
const ligneEnCours = ref(null)
const cancels = ref([])
// const cancel_ticket_id = ref(null)
// const cancel_typemvt = ref(null)

const form = ref({
  mode: '1',
  valeur: 0
})

const chargerDonnees = async () => {
  actionsHistory.value = await getModificationsHistory()
}

const chargerCancels = async () => {
  cancels.value = await getCanceledTickets()
}


onMounted(() => {
  chargerDonnees()
  chargerCancels()
})

const ouvrirModale = (item) => {
  ligneEnCours.value = item
  form.value.mode = item.mode
  form.value.valeur = item.valeur
  showModal.value = true
}


// db = await retablir()

// const ouvrirCancelModal  = async (item) => {
//   try{
//     const result = await retablir('close', item.ticket_id)
//     if(result.success){
//       await chargerDonnees()
//       await chargerCancels()
//     }
//     else {
//       console.warn('retablissement failed')
//     }

//   }
//   catch(e){
//      console.error('err retablir:', e.message)
//   }

// }

const ouvrirCancelModal = async (item) => {
  try {
    // ✅ Bon ordre — idTicket en premier !
    const result = await retablir(item.Num_Ticket, 'Closed')

    if (result.success) {
      await chargerDonnees()
      await chargerCancels()
    } else {
      console.warn('Rétablissement échoué')
    }
  } catch(e) {
    console.error('err retablir:', e.message)
  }
}

const sauvegarderChangements = async () => {
  if (!ligneEnCours.value) return

  // Mettre à jour l'objet avec les valeurs du formulaire
  ligneEnCours.value.mode = form.value.mode
  ligneEnCours.value.valeur = form.value.valeur

  // Sauvegarde dans la base SQLite locale
  await updateHistoryLine(ligneEnCours.value)

  showModal.value = false
  await chargerDonnees() // Rafraîchir instantanément le tableau
}


const formatDeviseLocal = (valeur) => {
  if (!valeur) return '0,00'
  return new Intl.NumberFormat('fr-FR', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  }).format(valeur)
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  top: 0; left: 0; width: 100vw; height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1040;
}
.modal-content-custom {
  position: fixed;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  padding: 20px;
  border-radius: 8px;
  width: 90%; max-width: 500px;
  z-index: 1050;
  box-shadow: 0 4px 16px rgba(0,0,0,0.2);
}
</style>