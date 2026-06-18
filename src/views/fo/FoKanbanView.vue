<template>
  <FoLayout>
    <div class="kanban-page">

      <div class="page-header">
        <div>
          <h1>📋 Tableau Kanban</h1>
          <p class="subtitle">Glissez les tickets pour changer leur statut</p>
        </div>
        <button class="btn-new" @click="showAddForm = true">+ Ajouter 1 ticket</button>
      </div>
      
        <div class="header-actions">
          <!-- ✅ Boutons langue FRS / MLG -->
          <div class="lang-switcher">
            <button
              :class="['lang-btn', { active: lang === 'fr' }]"
              @click="lang = 'fr'"
            >
              🇫🇷 FRS
            </button>
            <button
              :class="['lang-btn', { active: lang === 'mg' }]"
              @click="lang = 'mg'"
            >
              🇲🇬 MLG
            </button>
          </div>

          <!-- <button class="btn-new" @click="showAddForm = true">
            + Ajouter 1 ticket
          </button> -->
        </div>
      

      <!-- Board Kanban -->
      <div class="kanban-board">
        <div
          v-for="col in columns"
          :key="col.status"
          class="kanban-col"
          :style="{ borderTopColor: col.color }"
          @dragover.prevent
          @drop="onDrop($event, col.status)"
        >
          <!-- ✅ En-tête avec nom FR ou MG selon la langue -->
          <div class="col-header" :style="{ background: col.color + '22' }">
            <span class="col-title" :style="{ color: col.color }">
              {{ lang === 'fr' ? col.name : col.nameMg }}
            </span>
            <span class="col-count" :style="{ background: col.color, color: '#fff' }">
              {{ ticketsByStatus(col.status).length }}
            </span>
          </div>
          <!-- En-tête colonne -->
          <!-- <div class="col-header" :style="{ background: col.color + '22' }">
            <span class="col-title" :style="{ color: col.color }">{{ col.name }}</span>
            <span class="col-count" :style="{ background: col.color, color: '#fff' }">
              {{ ticketsByStatus(col.status).length }}
            </span>
          </div> -->

          <!-- Cartes tickets -->
          <div class="col-body">
            <div
              v-for="ticket in ticketsByStatus(col.status)"
              :key="ticket.id"
              class="ticket-card"
              draggable="true"
              @dragstart="onDragStart($event, ticket)"
              @click="openDetail(ticket)"
            >
              <div class="card-id">#{{ ticket.ref_ticket }}</div>
              <div class="card-title">{{ ticket.titre }}</div>
              <div class="card-meta">
                <span class="card-type">{{ ticket.type }}</span>
                <span class="card-prio" :class="'prio-' + ticket.priority?.toLowerCase()">
                  {{ ticket.priority }}
                </span>
              </div>
            </div>

            <!-- Bouton ajouter dans la colonne Nouveau -->
            <button
              v-if="col.status === 'New'"
              class="btn-add-inline"
              @click="showAddForm = true"
            >
              + Ajouter 1 ticket
            </button>
          </div>
        </div>
      </div>

      <!-- Modal : Ajouter un ticket -->
      <transition name="fade">
        <div class="modal-overlay" v-if="showAddForm" @click.self="showAddForm = false">
          <div class="modal">
            <button class="modal-close" @click="showAddForm = false">✕</button>
            <h2>➕ Nouveau ticket</h2>

            <div class="form-fields">
              <div class="field">
                <label>Type *</label>
                <select v-model="newTicket.type" class="input">
                  <option value="">— Choisir —</option>
                  <option value="Incident">Incident</option>
                  <option value="Demande">Demande</option>
                </select>
              </div>
              <div class="field">
                <label>Priorité *</label>
                <select v-model="newTicket.priority" class="input">
                  <option value="">— Choisir —</option>
                  <option value="Basse">🟢 Basse</option>
                  <option value="Moyenne">🟡 Moyenne</option>
                  <option value="Haute">🔴 Haute</option>
                </select>
              </div>
              <div class="field full">
                <label>Titre *</label>
                <input v-model="newTicket.titre" type="text" class="input" placeholder="Titre du ticket" />
              </div>
              <div class="field full">
                <label>Description *</label>
                <textarea v-model="newTicket.description" class="input" rows="4" placeholder="Description..."></textarea>
              </div>
            </div>

            <div class="error-msg" v-if="formError">❌ {{ formError }}</div>

            <div class="modal-actions">
              <button class="btn-cancel" @click="showAddForm = false">Annuler</button>
              <button class="btn-submit" @click="submitNewTicket" :disabled="submitting">
                {{ submitting ? 'Création...' : '✅ Créer' }}
              </button>
            </div>
          </div>
        </div>
      </transition>

      <!-- Modal : Détail ticket -->
      <transition name="fade">
        <div class="modal-overlay" v-if="selectedTicket" @click.self="selectedTicket = null">
          <div class="modal">
            <button class="modal-close" @click="selectedTicket = null">✕</button>
            <div class="detail-header">
              <span class="detail-id">#{{ selectedTicket.ref_ticket }}</span>
              <span
                class="detail-status"
                :style="{ background: statusColor(selectedTicket.status) }"
              >
                {{ statusLabel(selectedTicket.status) }}
              </span>
            </div>
            <h2 class="detail-title">{{ selectedTicket.titre }}</h2>
            <div class="detail-grid">
              <div><span class="label">Type</span><p>{{ selectedTicket.type }}</p></div>
              <div><span class="label">Priorité</span><p>{{ selectedTicket.priority }}</p></div>
              <div><span class="label">Date</span><p>{{ formatDate(selectedTicket.date) }}</p></div>
              <div><span class="label">Heure</span><p>{{ selectedTicket.heure || '—' }}</p></div>
            </div>
            <div class="detail-desc">
              <span class="label">Description</span>
              <p>{{ selectedTicket.description || 'Aucune description.' }}</p>
            </div>
            <div v-if="selectedTicket.items && selectedTicket.items !== '[]'" class="detail-assets">
              <span class="label">Équipements</span>
              <p>{{ formatItems(selectedTicket.items) }}</p>
            </div>
          </div>
        </div>
      </transition>

      <!-- Modal : Infos supplémentaires au changement de statut -->
      <transition name="fade">
        <div class="modal-overlay" v-if="showStatusModal" @click.self="cancelStatusChange">
          <div class="modal">
            <button class="modal-close" @click="cancelStatusChange">✕</button>
            <h2>📝 Changement de statut</h2>
            <p class="status-change-info">
              Ticket <strong>#{{ pendingMove?.ticket.ref_ticket }}</strong> →
              <span :style="{ color: statusColor(pendingMove?.newStatus) }">
                <strong>{{ statusLabel(pendingMove?.newStatus) }}</strong>
              </span>
            </p>

            <div class="field">
              <label>Commentaire (obligatoire)</label>
              <textarea
                v-model="statusComment"
                class="input"
                rows="3"
                placeholder="Expliquez le changement de statut..."
              ></textarea>
            </div>
            
            <div class="field" v-if="pendingMove?.newStatus === 'Closed'">
              <label>Coût / Prix du ticket (Ar)</label>
              <input 
                type="number" 
                v-model.number="statusPrice" 
                class="input" 
                placeholder="Ex: 50000"
                min="0"
              />
            </div>

            <div class="field" style="margin-top: 15px;">
              <label style="font-weight: bold; display: block; margin-bottom: 8px;">
                Action de réouverture du Ticket :
              </label>
              
              <div style="display: flex; flex-direction: column; gap: 12px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <label for="">mode : </label>
                  <select name="" id="" v-model="mode_number">
                    <option>choisir</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                  <input  
                    type="number" 
                    placeholder="nb en pourcentage" 
                    v-model.number="pourcentageReouverture"
                    style="padding: 6px; width: 140px;"
                    min="0"
                    max="100"
                  >
                  <button class="btn-submit" @click.prevent="handleReopenWithPercent">
                    📈 Réouverture (%age)
                  </button>
                </div>

                <div style="border-top: 1px dashed #ccc; margin: 5px 0;"></div>

                <div style="text-align: left;">
                  <button class="btn-cancel" style="background-color: #d92727; color: white;" @click.prevent="handleCancelCost">
                    ❌ ANNULATION (Supprimer le coût)
                  </button>
                </div>
              </div>
            </div>

            <div class="error-msg" v-if="statusError">❌ {{ statusError }}</div>

            <div class="modal-actions">
              <button class="btn-cancel" @click="cancelStatusChange">Annuler</button>
              <button class="btn-submit" @click="confirmStatusChange">✅ Confirmer</button>
            </div>
          </div> </div>
      </transition>

      <div class="asset-img-wrap">
        <img
          v-if="src"
          :src="src"
          :alt="name"
          class="asset-img"
          @error="onError"
        />
        <div v-else class="asset-img-placeholder">
          <span>{{ icon }}</span>
        </div>
      </div>
    </div>

    <!-- </div> -->
  </FoLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import FoLayout from '@/layouts/FoLayout.vue'
import {
  getAllTickets,
  createTicket,
  updateTicketStatus,
  getKanbanConfig,
  mapGlpiStatusToKanban,
  CostPourcentageReopen
} from '@/services/sqliteService'


// ── State principal ──────────────────────────
const tickets         = ref([])
const kanbanConfig    = ref(null)
const showAddForm     = ref(false)
const selectedTicket  = ref(null)
const submitting      = ref(false)
const formError       = ref(null)

// ── Drag & Drop ──────────────────────────────
const draggedTicket   = ref(null)
const showStatusModal = ref(false)
const pendingMove     = ref(null)
const statusComment   = ref('')
const statusError     = ref(null)
const statusPrice = ref(0) // 🛠️ Stocke le prix saisi
const showReopenModal = ref(false)

// ── Langue FRS / MLG ─────────────────────────
const lang = ref('fr')

// ── Formulaire nouveau ticket ─────────────────
const newTicket = ref({
  type:        '',
  titre:       '',
  priority:    '',
  description: ''
})

// Remplacez la computed columns
const columns = computed(() => {
  const cfg = kanbanConfig.value
  if (!cfg) return []
  return [
    {
      status: 'New',
      name:   cfg.col1_name    ?? 'Nouveau',
      nameMg: cfg.col1_name_mg ?? 'Vaovao',
      color:  cfg.col1_color   ?? '#3b82f6',
    },
    {
      status: 'InProgress',         // ← était 'Medium'
      name:   cfg.col2_name    ?? 'In Progress',
      nameMg: cfg.col2_name_mg ?? 'Efa manao',
      color:  cfg.col2_color   ?? '#f59e0b',
    },
    {
      status: 'Closed',             // ← était 'Solved'
      name:   cfg.col3_name    ?? 'Terminé',
      nameMg: cfg.col3_name_mg ?? 'Vita',
      color:  cfg.col3_color   ?? '#10b981',
    },
  ]
})

// Remplacez ticketsByStatus
function ticketsByStatus(colStatus) {
  return tickets.value.filter(t => {
    const mapped = mapGlpiStatusToKanban(t.status ?? 'New')
    return mapped === colStatus
  })
}

function statusLabel(status) {
  const col = columns.value.find(c =>
    c.status.toLowerCase() === (status || 'new').toLowerCase()
  )
  return lang.value === 'fr'
    ? (col?.name  ?? status ?? 'Nouveau')
    : (col?.nameMg ?? status ?? 'Vaovao')
}

function statusColor(status) {
  const col = columns.value.find(c =>
    c.status.toLowerCase() === (status || 'new').toLowerCase()
  )
  return col?.color ?? '#3b82f6'
}

function formatDate(d) {
  if (!d) return '—'
  try { return new Date(d).toLocaleDateString('fr-FR') } catch { return d }
}

function formatItems(items) {
  try {
    const arr = JSON.parse(items)
    return Array.isArray(arr) ? arr.join(', ') : items
  } catch { return items }
}

function openDetail(ticket) {
  selectedTicket.value = ticket
}

// ── Drag & Drop ───────────────────────────────

// ── Drag & Drop & Validation Logic ───────────────────────────────

function onDragStart(event, ticket) {
  draggedTicket.value = ticket
  event.dataTransfer.effectAllowed = 'move'
}

/**
 * 🛠️ Étape A : Capturer le dépôt du ticket et ouvrir la modale
 */
function onDrop(event, newStatus) {
  if (!draggedTicket.value) return
  const ticket = draggedTicket.value

  // Si le statut ne change pas, on ignore
  if ((ticket.status || 'New').toLowerCase() === newStatus.toLowerCase()) {
    draggedTicket.value = null
    return
  }

  // Stocker le mouvement en attente et ouvrir la modale
  pendingMove.value     = { ticket, newStatus }
  statusComment.value   = ''
  statusPrice.value     = 0
  statusError.value     = null
  showStatusModal.value = true
  draggedTicket.value   = null
}

/**
 * 🛠️ Étape B : Confirmer et sauvegarder les données en SQLite
 */
const confirmStatusChange = async () => {
  statusError.value = ''

  // Validation du commentaire obligatoire
  if (!statusComment.value.trim()) {
    statusError.value = "Le commentaire est obligatoire."
    return
  }

  // Récupération des données stockées à l'étape A
  const ticketId = pendingMove.value?.ticket.id
  const targetStatus = pendingMove.value?.newStatus

  try {
    // Si c'est fermé, on récupère le montant, sinon 0
    const finalPrice = targetStatus === 'Closed' ? parseFloat(statusPrice.value) || 0 : 0

    // Envoi à la base de données SQLite
    await updateTicketStatus(
      ticketId, 
      targetStatus, 
      statusComment.value, 
      finalPrice
    )

    console.log(`✅ Ticket #${ticketId} mis à jour avec succès via la modale.`)

    // Fermeture propre de la modale et reset
    showStatusModal.value = false
    statusComment.value   = ''
    statusPrice.value     = 0
    pendingMove.value     = null

    // Recharger la liste des tickets depuis la DB pour rafraîchir le Kanban
    await loadTickets()

  } catch (error) {
    console.error("Erreur lors du changement de statut :", error)
    statusError.value = error.message || "Erreur technique lors de la sauvegarde."
  }
}

/**
 * Annuler proprement le changement
 */
const cancelStatusChange = () => {
  showStatusModal.value = false
  pendingMove.value     = null
  statusComment.value   = ''
  statusPrice.value     = 0
  statusError.value     = null
  loadTickets() // Recharge pour la sécurité visuelle
}

const pourcentageReouverture = ref(10)
const mode_number = ref()

const confirmReouverture = async () => {
  const ticketId = pendingMove.value?.ticket.id
  const targetStatus = pendingMove.value?.newStatus // Devrait être 'InProgress'

  if (!ticketId) return

  // Validation simple
  if (pourcentageReouverture.value < 0 || pourcentageReouverture.value > 100) {
    alert("Veuillez saisir un pourcentage valide entre 0 et 100")
    return
  }

  try {
    // 🚀 Appel de ta fonction SQLite fraîchement écrite
    await CostPourcentageReopen(
      ticketId, 
      targetStatus, 
      "Réouverture du ticket depuis le Kanban", 
      pourcentageReouverture.value
    )

    // Optionnel : un petit message de succès à la place de ton alerte de test
    console.log("Ticket rouvert avec succès !")

    // 🔄 Fermer ta modale de réouverture (ajuste le nom de ta variable réactive si besoin)
    showReopenModal.value = false 

    // 🔄 Recharger instantanément les tickets à l'écran sur le Kanban
    await loadTickets() 

  } catch (error) {
    console.error("Erreur lors de la réouverture :", error)
    alert("Impossible de modifier le ticket en base de données.")
  }
}

const handleReopenWithPercent = async () => {
  const ticketId = pendingMove.value?.ticket.id
  const targetStatus = pendingMove.value?.newStatus // 'InProgress'

  if (!ticketId) return

  if (pourcentageReouverture.value === '' || pourcentageReouverture.value < 0) {
    alert("Veuillez saisir un pourcentage valide.")
    return
  }

  try {
    // On appelle notre fonction en passant le pourcentage et l'action 'reouverture'
    await CostPourcentageReopen(ticketId, targetStatus, "Réouverture avec pourcentage", pourcentageReouverture.value, 'reouverture',mode_number.value)
    
    // Fermer la modale et recharger le Kanban
    showReopenModal.value = false 
    await loadTickets()
  } catch (error) {
    console.error(error)
    alert("Erreur lors de la réouverture.")
  }
}

/**
 * CAS 2 : L'utilisateur clique sur "ANNULATION (Supprimer le coût)"
 */
const handleCancelCost = async () => {
  const ticketId = pendingMove.value?.ticket.id
  const targetStatus = pendingMove.value?.newStatus // 'InProgress'

  if (!ticketId) return

  const confirmer = confirm(`Êtes-vous sûr de vouloir annuler et supprimer le super-coût pour le ticket #${ticketId} ?`)
  if (!confirmer) return

  try {
    // Pour l'annulation, on passe 0 en pourcentage et 'annulation' en type d'action
    await CostPourcentageReopen(ticketId, targetStatus, "Annulation du coût", 0, 'annulation')
    
    // Fermer la modale et recharger le Kanban
    showReopenModal.value = false 
    await loadTickets()
  } catch (error) {
    console.error(error)
    alert("Erreur lors de l'annulation.")
  }
}

// ── Création ticket ───────────────────────────
async function submitNewTicket() {
  formError.value = null
  if (!newTicket.value.type)               { formError.value = 'Type requis';        return }
  if (!newTicket.value.titre.trim())       { formError.value = 'Titre requis';       return }
  if (!newTicket.value.priority)           { formError.value = 'Priorité requise';   return }
  if (!newTicket.value.description.trim()) { formError.value = 'Description requise'; return }

  submitting.value = true
  try {
    await createTicket({ ...newTicket.value, status: 'New', items: '[]' })
    newTicket.value   = { type: '', titre: '', priority: '', description: '' }
    showAddForm.value = false
    await loadTickets()
  } catch (e) {
    formError.value = e.message
  } finally {
    submitting.value = false
  }
}

// ── Chargement ────────────────────────────────
async function loadTickets() {
  tickets.value = await getAllTickets()
}

/**
 * Fonction appelée lorsqu'un ticket change de statut dans le Kanban
 * @param {Object} ticket - Le ticket déplacé (doit contenir son id unique)
 * @param {String} newStatus - Le statut de la colonne cible ('New', 'InProgress', 'Closed')
 */

const handleTicketDropped = (ticket, newStatus) => {
  // On enregistre les informations du mouvement en attente
  pendingMove.value = {
    ticket: ticket,
    newStatus: newStatus // 'New', 'InProgress', ou 'Closed'
  }

  // On ouvre la modale personnalisée
  showStatusModal.value = true
}

onMounted(async () => {
  kanbanConfig.value = await getKanbanConfig()
  await loadTickets()
})
</script>

<style scoped>
.kanban-page { padding: 24px 20px; font-family: 'Segoe UI', sans-serif; max-width: 1200px; margin: 0 auto; }

.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
h1 { font-size: 1.6rem; margin: 0 0 4px; color: #1a1a2e; }
.subtitle { color: #666; font-size: 14px; margin: 0; }
.btn-new { padding: 10px 20px; background: #0078d4; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
.btn-new:hover { background: #005fa3; }

/* Board */
.kanban-board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }

.kanban-col {
  background: #f8faff;
  border-radius: 14px;
  border-top: 4px solid #ccc;
  display: flex;
  flex-direction: column;
  min-height: 500px;
  transition: background 0.15s;
}
.kanban-col[data-drag-over] { background: #eef4ff; }

.col-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; border-radius: 10px 10px 0 0;
  margin-bottom: 4px;
}
.col-title { font-size: 15px; font-weight: 700; }
.col-count {
  min-width: 26px; height: 26px; border-radius: 13px;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 700; padding: 0 8px;
}

/* Cartes */
.col-body { padding: 8px 12px; flex: 1; display: flex; flex-direction: column; gap: 10px; }

.ticket-card {
  background: #fff;
  border: 1px solid #e4e9f2;
  border-radius: 10px;
  padding: 14px;
  cursor: grab;
  transition: all 0.2s;
  user-select: none;
}
.ticket-card:hover { border-color: #0078d4; box-shadow: 0 4px 12px rgba(0,120,212,0.12); transform: translateY(-2px); }
.ticket-card:active { cursor: grabbing; }

.card-id { font-size: 11px; color: #aaa; margin-bottom: 4px; }
.card-title { font-size: 14px; font-weight: 600; color: #1a1a2e; margin-bottom: 8px; line-height: 1.4; }
.card-meta { display: flex; gap: 6px; flex-wrap: wrap; }
.card-type { background: #eef4ff; color: #0078d4; padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; }
.card-prio { padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; }
.prio-basse   { background: #e8f5e9; color: #00a86b; }
.prio-moyenne { background: #fff8e1; color: #f59e0b; }
.prio-haute   { background: #ffe0e0; color: #e53935; }

.btn-add-inline {
  margin-top: 8px; padding: 10px; width: 100%;
  border: 2px dashed #ccd6e8; border-radius: 8px;
  background: transparent; color: #888; font-size: 13px;
  cursor: pointer; transition: all 0.2s;
}
.btn-add-inline:hover { border-color: #0078d4; color: #0078d4; background: #f0f7ff; }

/* Modal */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 200; }
.modal { background: #fff; border-radius: 16px; width: 90%; max-width: 520px; max-height: 90vh; overflow-y: auto; padding: 32px; position: relative; }
.modal-close { position: absolute; top: 14px; right: 14px; background: #f0f0f0; border: none; border-radius: 50%; width: 32px; height: 32px; font-size: 16px; cursor: pointer; }
.modal h2 { margin: 0 0 20px; color: #1a1a2e; font-size: 1.1rem; }

/* Formulaire modal */
.form-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field.full { grid-column: 1 / -1; }
label { font-size: 13px; font-weight: 600; color: #444; }
.input { padding: 10px 12px; border: 1px solid #ccd6e8; border-radius: 8px; font-size: 14px; font-family: inherit; outline: none; background: #fff; width: 100%; box-sizing: border-box; }
.input:focus { border-color: #0078d4; box-shadow: 0 0 0 3px rgba(0,120,212,0.1); }
textarea.input { resize: vertical; }

/* Détail ticket */
.detail-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.detail-id { font-size: 13px; color: #aaa; font-weight: 600; }
.detail-status { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 700; color: #fff; }
.detail-title { font-size: 1.2rem; font-weight: 700; color: #1a1a2e; margin: 0 0 20px; }
.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #e4e9f2; }
.detail-desc, .detail-assets { margin-bottom: 16px; }
.label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #999; margin-bottom: 4px; }
.detail-grid p, .detail-desc p, .detail-assets p { margin: 0; color: #1a1a2e; font-size: 14px; }

/* Modal changement statut */
.status-change-info { margin-bottom: 16px; font-size: 14px; color: #444; }

.error-msg { background: #ffe0e0; color: #c00; padding: 10px; border-radius: 8px; font-size: 13px; margin-top: 10px; }
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px; }
.btn-submit { padding: 10px 24px; background: #0078d4; color: #fff; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-submit:disabled { background: #aaa; cursor: not-allowed; }
.btn-cancel { padding: 10px 20px; background: #f0f0f0; color: #333; border: none; border-radius: 8px; cursor: pointer; }

/* Animations */
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* Boutons langue FRS / MLG */
.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.lang-switcher {
  display: flex;
  background: #e8edf5;
  border-radius: 10px;
  padding: 3px;
  gap: 2px;
}

.lang-btn {
  padding: 7px 16px;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  background: transparent;
  color: #666;
  transition: all 0.2s;
  white-space: nowrap;
}

.lang-btn:hover {
  background: rgba(0,120,212,0.08);
  color: #0078d4;
}

.lang-btn.active {
  background: #fff;
  color: #0078d4;
  box-shadow: 0 1px 4px rgba(0,0,0,0.12);
}
</style>