<template>
  <FoLayout>
    <div class="fo-tickets">

      <!-- En-tête -->
      <div class="page-header">
        <div>
          <h1>🎫 Mes Tickets</h1>
          <p class="subtitle">Gestion de vos demandes d'assistance</p>
        </div>
        <button class="btn-new" @click="showForm = !showForm">
          {{ showForm ? '✕ Annuler' : '+ Nouveau ticket' }}
        </button>
      </div>

      <!-- Formulaire de création -->
      <transition name="slide">
        <div class="create-form" v-if="showForm">
          <h2>📝 Créer un ticket</h2>

          <div class="form-container">
            <!-- Gauche : formulaire -->
            <div class="form-section">
              <div class="form-grid">
                <div class="field">
                  <label>Type de demande *</label>
                  <select v-model="newTicket.type" class="form-input">
                    <option value="">Sélectionnez un type</option>
                    <option value="Incident">Incident</option>
                    <option value="Demande">Demande</option>
                  </select>
                  <span class="err" v-if="formErrors.type">{{ formErrors.type }}</span>
                </div>

                <div class="field">
                  <label>Priorité *</label>
                  <select v-model="newTicket.priority" class="form-input">
                    <option value="">Sélectionnez une priorité</option>
                    <option value="Basse">🟢 Basse</option>
                    <option value="Moyenne">🟡 Moyenne</option>
                    <option value="Haute">🔴 Haute</option>
                  </select>
                  <span class="err" v-if="formErrors.priority">{{ formErrors.priority }}</span>
                </div>

                <div class="field full">
                  <label>Titre *</label>
                  <input
                    v-model="newTicket.titre"
                    type="text"
                    placeholder="Résumé de votre demande"
                    class="form-input"
                  />
                  <span class="err" v-if="formErrors.titre">{{ formErrors.titre }}</span>
                </div>

                <div class="field full">
                  <label>Description *</label>
                  <textarea
                    v-model="newTicket.description"
                    placeholder="Décrivez votre problème en détail..."
                    class="form-input"
                    rows="5"
                  ></textarea>
                  <span class="err" v-if="formErrors.description">{{ formErrors.description }}</span>
                </div>
              </div>
            </div>

            <!-- Droite : sélection assets -->
            <div class="assets-section">
              <h3>🖥️ Équipements concernés</h3>
              <div class="search-assets">
                <input
                  v-model="assetSearchQuery"
                  type="text"
                  placeholder="🔍 Rechercher un équipement..."
                  class="form-input"
                />
              </div>

              <div class="assets-list">
                <h4>Disponibles</h4>
                <div v-if="availableAssets.length === 0" class="no-items">Aucun équipement</div>
                <div v-else class="items">
                  <div
                    v-for="asset in availableAssets"
                    :key="asset.id"
                    class="asset-item"
                    @click="addAssetToTicket(asset)"
                  >
                    <span class="btn-add">+</span>
                    <span class="asset-name">{{ asset.name }}</span>
                    <span class="asset-type">{{ asset.item_type }}</span>
                  </div>
                </div>
              </div>

              <div class="assets-list selected">
                <h4>Sélectionnés ({{ selectedAssets.length }})</h4>
                <div v-if="selectedAssets.length === 0" class="no-items">Aucun équipement sélectionné</div>
                <div v-else class="items">
                  <div
                    v-for="asset in selectedAssets"
                    :key="asset.id"
                    class="asset-item selected-item"
                  >
                    <span class="btn-remove" @click="removeAssetFromTicket(asset)">✕</span>
                    <span class="asset-name">{{ asset.name }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn-reset" @click="resetForm">Réinitialiser</button>
            <button class="btn-submit" @click="submitTicket" :disabled="submitting">
              <span v-if="!submitting">✅ Créer le ticket</span>
              <span v-else>Création en cours...</span>
            </button>
          </div>

          <div class="success-msg" v-if="successMsg">🎉 {{ successMsg }}</div>
          <div class="error-msg"   v-if="submitError">❌ {{ submitError }}</div>
        </div>
      </transition>

      <!-- Chargement -->
      <div v-if="loading" class="loading">⏳ Chargement des tickets...</div>
      <div v-if="loadError" class="error-msg">❌ {{ loadError }}</div>

      <div v-if="!loading">
        <!-- Filtres -->
        <div class="filters">
          <button
            v-for="f in filters"
            :key="f.value"
            :class="['filter-btn', { active: activeFilter === f.value }]"
            @click="activeFilter = f.value"
          >
            {{ f.label }}
            <span class="count">{{ countByFilter(f.value) }}</span>
          </button>
        </div>

        <!-- ✅ Liste des tickets — champs SQLite : titre, status (texte), type, priority -->
        <div class="tickets-list">
          <div
            v-for="ticket in filteredTickets"
            :key="ticket.id"
            class="ticket-card"
            @click="selectedTicket = ticket"
          >
            <div class="ticket-left">
              <span :class="'dot dot-' + statusClass(ticket.status)"></span>
            </div>
            <div class="ticket-body">
              <div class="ticket-title">#{{ ticket.ref_ticket }} — {{ ticket.titre }}</div>
              <div class="ticket-meta">
                <span class="type-badge">{{ ticket.type }}</span>
                <span class="priority-badge" :class="'prio-' + ticket.priority?.toLowerCase()">
                  {{ ticket.priority }}
                </span>
                <span class="date">{{ formatDate(ticket.date) }}</span>
              </div>
            </div>
            <div class="ticket-right">
              <span :class="'status-badge s-' + statusClass(ticket.status)">
                {{ ticket.status || 'Ouvert' }}
              </span>
            </div>
          </div>

          <div v-if="filteredTickets.length === 0" class="empty">
            Aucun ticket{{ activeFilter !== 'all' ? ' dans cette catégorie' : '' }}.
          </div>
        </div>
      </div>

      <!-- Modal détail ticket -->
      <transition name="fade">
        <div class="modal-overlay" v-if="selectedTicket" @click.self="selectedTicket = null">
          <div class="modal">
            <button class="modal-close" @click="selectedTicket = null">✕</button>
            <h2>Ticket #{{ selectedTicket.ref_ticket }}</h2>
            <p class="modal-title">{{ selectedTicket.titre }}</p>

            <div class="modal-grid">
              <div>
                <span class="label">Type</span>
                <p>{{ selectedTicket.type }}</p>
              </div>
              <div>
                <span class="label">Priorité</span>
                <p>{{ selectedTicket.priority }}</p>
              </div>
              <div>
                <span class="label">Statut</span>
                <p>
                  <span :class="'status-badge s-' + statusClass(selectedTicket.status)">
                    {{ selectedTicket.status || 'Ouvert' }}
                  </span>
                </p>
              </div>
              <div>
                <span class="label">Date</span>
                <p>{{ formatDate(selectedTicket.date) }}</p>
              </div>
            </div>

            <div class="modal-desc">
              <span class="label">Description</span>
              <p>{{ selectedTicket.description || 'Aucune description.' }}</p>
            </div>

            <div v-if="selectedTicket.items && selectedTicket.items !== '[]'" class="modal-assets">
              <span class="label">Équipements associés</span>
              <p>{{ formatItems(selectedTicket.items) }}</p>
            </div>
          </div>
        </div>
      </transition>

    </div>
  </FoLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import FoLayout from '@/layouts/FoLayout.vue'
import { getAllTickets, createTicket, getAllAssets } from '@/services/sqliteService'

// ── State ──────────────────────────────────────────
const tickets      = ref([])
const allAssets    = ref([])
const loading      = ref(false)
const loadError    = ref(null)
const showForm     = ref(false)
const submitting   = ref(false)
const submitError  = ref(null)
const successMsg   = ref(null)
const selectedTicket   = ref(null)
const activeFilter     = ref('all')
const assetSearchQuery = ref('')

const newTicket = ref({ type: '', titre: '', priority: '', description: '' })
const selectedAssets = ref([])
const formErrors = ref({ type: '', titre: '', priority: '', description: '' })

// ── Filtres — correspondent aux valeurs SQLite ──────
const filters = [
  { label: '📋 Tous',     value: 'all'    },
  { label: '🆕 New',      value: 'new'    },
  { label: '⚙️ En cours', value: 'medium' },
  { label: '✅ Résolu',   value: 'solved' },
  { label: '🔒 Fermé',    value: 'closed' },
]

// ── Helper : normalise le statut pour les classes CSS ──
function statusClass(status) {
  if (!status) return 'new'
  const s = status.toLowerCase()
  if (s === 'new')    return 'new'
  if (s === 'medium' || s === 'en cours') return 'medium'
  if (s === 'solved' || s === 'résolu')   return 'solved'
  if (s === 'closed' || s === 'fermé')    return 'closed'
  return 'new'
}

// ── Assets disponibles (filtrés par recherche et non sélectionnés) ──
const availableAssets = computed(() =>
  allAssets.value.filter(asset => {
    const notSelected = !selectedAssets.value.find(s => s.id === asset.id)
    const matchSearch = !assetSearchQuery.value ||
      asset.name?.toLowerCase().includes(assetSearchQuery.value.toLowerCase()) ||
      asset.item_type?.toLowerCase().includes(assetSearchQuery.value.toLowerCase())
    return notSelected && matchSearch
  })
)

// ── Tickets filtrés ──────────────────────────────────
const filteredTickets = computed(() => {
  if (activeFilter.value === 'all') return tickets.value
  return tickets.value.filter(t => statusClass(t.status) === activeFilter.value)
})

function countByFilter(val) {
  if (val === 'all') return tickets.value.length
  return tickets.value.filter(t => statusClass(t.status) === val).length
}

// ── Formatage ────────────────────────────────────────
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

// ── Assets sélection ────────────────────────────────
function addAssetToTicket(asset) {
  selectedAssets.value.push(asset)
  assetSearchQuery.value = ''
}

function removeAssetFromTicket(asset) {
  selectedAssets.value = selectedAssets.value.filter(s => s.id !== asset.id)
}

// ── Validation ───────────────────────────────────────
function validateForm() {
  formErrors.value = { type: '', titre: '', priority: '', description: '' }
  let ok = true
  if (!newTicket.value.type)        { formErrors.value.type        = 'Requis'; ok = false }
  if (!newTicket.value.titre.trim()){ formErrors.value.titre       = 'Requis'; ok = false }
  if (!newTicket.value.priority)    { formErrors.value.priority    = 'Requis'; ok = false }
  if (!newTicket.value.description.trim()) { formErrors.value.description = 'Requis'; ok = false }
  return ok
}

// ── Soumission ticket ────────────────────────────────
async function submitTicket() {
  if (!validateForm()) return
  submitting.value  = true
  submitError.value = null
  successMsg.value  = null
  try {
    await createTicket({
      type:        newTicket.value.type,
      titre:       newTicket.value.titre,
      priority:    newTicket.value.priority,
      description: newTicket.value.description,
      status:      'New',
      items:       JSON.stringify(selectedAssets.value.map(a => a.name))
    })
    successMsg.value = 'Ticket créé avec succès !'
    resetForm()
    await loadTickets()
    setTimeout(() => { showForm.value = false }, 1500)
  } catch (err) {
    submitError.value = 'Erreur lors de la création du ticket.'
    console.error(err)
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  newTicket.value      = { type: '', titre: '', priority: '', description: '' }
  selectedAssets.value = []
  formErrors.value     = { type: '', titre: '', priority: '', description: '' }
  submitError.value    = null
  successMsg.value     = null
}

// ── Chargement données ───────────────────────────────
async function loadTickets() {
  loading.value   = true
  loadError.value = null
  try {
    tickets.value = await getAllTickets()
  } catch (err) {
    loadError.value = 'Erreur lors du chargement des tickets.'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadTickets()
  allAssets.value = await getAllAssets()
})
</script>

<style scoped>
.fo-tickets { max-width: 1100px; margin: 0 auto; padding: 28px 20px; font-family: 'Segoe UI', sans-serif; }

.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
h1 { font-size: 1.6rem; margin: 0 0 4px; color: #1a1a2e; }
.subtitle { color: #666; font-size: 14px; margin: 0; }
.btn-new { padding: 10px 20px; background: #0078d4; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
.btn-new:hover { background: #005fa3; }

/* Formulaire */
.create-form { background: #f8faff; border: 1px solid #d0e4ff; border-radius: 14px; padding: 24px; margin-bottom: 24px; }
.create-form h2 { margin: 0 0 20px; font-size: 1.1rem; color: #0078d4; }
.form-container { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
@media (max-width: 900px) { .form-container { grid-template-columns: 1fr; } }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field.full { grid-column: 1 / -1; }
label, h3, h4 { font-size: 13px; font-weight: 600; color: #444; margin: 0; }
h3 { margin-bottom: 12px; }
h4 { margin: 12px 0 8px; }
.form-input { padding: 10px 12px; border: 1px solid #ccd6e8; border-radius: 8px; font-size: 14px; font-family: inherit; outline: none; background: #fff; width: 100%; box-sizing: border-box; }
.form-input:focus { border-color: #0078d4; box-shadow: 0 0 0 3px rgba(0,120,212,0.1); }
textarea.form-input { resize: vertical; }
.err { font-size: 12px; color: #e53935; }

/* Assets */
.assets-section { background: #fff; border: 1px solid #e4e9f2; border-radius: 10px; padding: 16px; }
.search-assets { margin-bottom: 12px; }
.assets-list { margin-bottom: 12px; }
.assets-list.selected { border-top: 1px solid #e4e9f2; padding-top: 12px; }
.items { max-height: 160px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; }
.asset-item { display: flex; align-items: center; gap: 8px; padding: 8px; background: #f8faff; border: 1px solid #e4e9f2; border-radius: 6px; cursor: pointer; transition: all 0.15s; }
.asset-item:hover { border-color: #0078d4; }
.asset-item.selected-item { background: #eef4ff; border-color: #0078d4; cursor: default; }
.btn-add, .btn-remove { width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; border: none; border-radius: 4px; font-weight: 700; cursor: pointer; font-size: 12px; flex-shrink: 0; }
.btn-add { background: #0078d4; color: #fff; }
.btn-remove { background: #f87171; color: #fff; }
.asset-name { font-size: 13px; color: #1a1a2e; flex: 1; }
.asset-type { font-size: 11px; color: #888; background: #eef2fa; padding: 2px 6px; border-radius: 4px; }
.no-items { text-align: center; color: #bbb; font-size: 12px; padding: 12px; }

/* Actions */
.form-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 16px; }
.btn-submit { padding: 11px 24px; background: #00a86b; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
.btn-submit:disabled { background: #aaa; cursor: not-allowed; }
.btn-reset { padding: 11px 20px; background: #f0f0f0; color: #333; border: none; border-radius: 8px; font-size: 14px; cursor: pointer; }
.success-msg { background: #d4edda; color: #155724; padding: 10px 14px; border-radius: 8px; font-size: 14px; margin-top: 12px; }
.error-msg { background: #ffe0e0; color: #c00; padding: 10px 14px; border-radius: 8px; font-size: 14px; margin-top: 12px; }

/* Filtres */
.filters { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
.filter-btn { padding: 7px 14px; border: 1px solid #dde3f0; border-radius: 20px; background: #fff; cursor: pointer; font-size: 13px; display: flex; align-items: center; gap: 6px; color: #555; transition: all 0.2s; }
.filter-btn:hover { border-color: #0078d4; color: #0078d4; }
.filter-btn.active { background: #0078d4; color: #fff; border-color: #0078d4; }
.count { background: #eef2fa; color: #0078d4; padding: 1px 7px; border-radius: 10px; font-size: 11px; font-weight: 700; }
.filter-btn.active .count { background: rgba(255,255,255,0.25); color: #fff; }

/* Tickets liste */
.tickets-list { display: flex; flex-direction: column; gap: 10px; }
.ticket-card { display: flex; align-items: center; gap: 14px; background: #fff; border: 1px solid #e8edf5; border-radius: 12px; padding: 16px; cursor: pointer; transition: all 0.2s; }
.ticket-card:hover { border-color: #0078d4; box-shadow: 0 4px 16px rgba(0,120,212,0.1); transform: translateY(-1px); }

/* Points de statut */
.dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.dot-new    { background: #0078d4; }
.dot-medium { background: #f7b500; }
.dot-solved { background: #00a86b; }
.dot-closed { background: #aaa; }

.ticket-body { flex: 1; }
.ticket-title { font-weight: 600; font-size: 15px; color: #1a1a2e; margin-bottom: 6px; }
.ticket-meta { font-size: 12px; color: #888; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.type-badge { background: #eef4ff; color: #0078d4; padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; }
.priority-badge { padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; }
.prio-basse   { background: #e8f5e9; color: #00a86b; }
.prio-moyenne { background: #fff8e1; color: #f7b500; }
.prio-haute   { background: #ffe0e0; color: #e53935; }

/* Badges statut */
.status-badge { padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.s-new    { background: #e3f2fd; color: #0078d4; }
.s-medium { background: #fff8e1; color: #f7b500; }
.s-solved { background: #e8f5e9; color: #00a86b; }
.s-closed { background: #f5f5f5; color: #888; }

.loading { text-align: center; padding: 32px; color: #666; }
.empty { text-align: center; padding: 32px; color: #aaa; }

/* Modal */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal { background: #fff; border-radius: 16px; width: 90%; max-width: 580px; max-height: 90vh; overflow-y: auto; padding: 32px; position: relative; }
.modal-close { position: absolute; top: 14px; right: 14px; background: #f0f0f0; border: none; border-radius: 50%; width: 32px; height: 32px; font-size: 16px; cursor: pointer; }
.modal h2 { margin: 0 0 6px; color: #0078d4; font-size: 1rem; }
.modal-title { margin: 0 0 20px; font-size: 1.2rem; font-weight: 700; color: #1a1a2e; }
.modal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #e4e9f2; }
.label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #999; margin-bottom: 4px; }
.modal-grid p, .modal-desc p, .modal-assets p { margin: 4px 0 0; color: #1a1a2e; font-size: 14px; }
.modal-desc, .modal-assets { margin-bottom: 16px; }

/* Transitions */
.slide-enter-active, .slide-leave-active { transition: all 0.3s ease; }
.slide-enter-from, .slide-leave-to { opacity: 0; transform: translateY(-10px); }
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>