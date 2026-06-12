<template>
  <BoLayout>
    <div class="tickets-page">

      <div class="page-header">
        <h1>🎫 Tickets</h1>
        <p>Toutes les demandes et interventions importées</p>
      </div>

      <!-- Loading state -->
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Chargement des tickets...</p>
      </div>

      <!-- Error state -->
      <div v-else-if="error" class="error-banner">
        ❌ {{ error }}
      </div>

      <!-- Empty state -->
      <div v-else-if="tickets.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <h2>Aucun ticket trouvé</h2>
        <p>Importez les fichiers depuis la page <strong>Import fichiers</strong></p>
      </div>

      <!-- Tickets list -->
      <div v-else>

        <!-- Stats bar -->
        <div class="stats-bar">
          <div class="stat-card">
            <div class="stat-number">{{ tickets.length }}</div>
            <div class="stat-label">Tickets total</div>
          </div>
          <div class="stat-card" v-for="(count, type) in ticketsByType" :key="type">
            <div class="stat-number">{{ count }}</div>
            <div class="stat-label">{{ type }}</div>
          </div>
        </div>

        <!-- Status stats -->
        <div class="status-stats">
          <div class="status-item" v-for="(count, status) in ticketsByStatus" :key="status">
            <span class="status-badge" :class="`status-${status?.toLowerCase()}`">
              {{ status }}: {{ count }}
            </span>
          </div>
        </div>

        <!-- Search and filter -->
        <div class="controls">
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="🔍 Rechercher (ref, titre)..."
            class="search-input"
          />
          <select v-model="filterType" class="filter-select">
            <option value="">Tous les types</option>
            <option v-for="type in uniqueTypes" :key="type" :value="type">
              {{ type }}
            </option>
          </select>
          <select v-model="filterStatus" class="filter-select">
            <option value="">Tous les statuts</option>
            <option v-for="status in uniqueStatuses" :key="status" :value="status">
              {{ status }}
            </option>
          </select>
        </div>

        <!-- Grid of tickets -->
        <div class="tickets-grid">
          <div 
            v-for="ticket in filteredTickets" 
            :key="ticket.id"
            class="ticket-card"
            @click="selectedTicket = ticket"
          >
            <div class="ticket-header">
              <div class="ticket-ref">#{{ ticket.ref_ticket }}</div>
              <span class="status-badge" :class="`status-${ticket.status?.toLowerCase()}`">
                {{ ticket.status }}
              </span>
            </div>

            <h3 class="ticket-title">{{ ticket.titre }}</h3>

            <div class="ticket-meta">
              <div class="meta-item">
                <span class="label">Type:</span>
                <span class="value">{{ ticket.type }}</span>
              </div>
              <div class="meta-item">
                <span class="label">Priorité:</span>
                <span class="priority" :class="`priority-${ticket.priority?.toLowerCase()}`">
                  {{ ticket.priority }}
                </span>
              </div>
              <div class="meta-item">
                <span class="label">Date:</span>
                <span class="value">{{ formatDate(ticket.date) }}</span>
              </div>
            </div>

            <p class="ticket-desc">
              {{ ticket.description ? ticket.description.substring(0, 100) + (ticket.description.length > 100 ? '...' : '') : '—' }}
            </p>

            <div class="ticket-footer">
              <span class="click-hint">Cliquer pour plus de détails →</span>
            </div>
          </div>
        </div>

        <!-- Result count -->
        <div class="result-count">
          Affichage de {{ filteredTickets.length }} ticket(s)
        </div>

      </div>

      <!-- Detail modal -->
      <div v-if="selectedTicket" class="modal-overlay" @click="selectedTicket = null">
        <div class="modal-content" @click.stop>
          <button class="modal-close" @click="selectedTicket = null">✕</button>
          
          <div class="modal-header">
            <div>
              <div class="ticket-ref-large">#{{ selectedTicket.ref_ticket }}</div>
              <h2>{{ selectedTicket.titre }}</h2>
            </div>
            <span class="status-badge" :class="`status-${selectedTicket.status?.toLowerCase()}`">
              {{ selectedTicket.status }}
            </span>
          </div>

          <div class="modal-body">
            <div class="detail-group">
              <label>Type</label>
              <p>{{ selectedTicket.type }}</p>
            </div>
            <div class="detail-group">
              <label>Priorité</label>
              <p>
                <span class="priority" :class="`priority-${selectedTicket.priority?.toLowerCase()}`">
                  {{ selectedTicket.priority }}
                </span>
              </p>
            </div>
            <div class="detail-group">
              <label>Date et heure</label>
              <p>{{ formatDate(selectedTicket.date) }} {{ selectedTicket.heure }}</p>
            </div>
            <div class="detail-group">
              <label>Description</label>
              <p class="description-text">{{ selectedTicket.description || '—' }}</p>
            </div>
            <div class="detail-group" v-if="selectedTicket.items">
              <label>Items / Assets associés</label>
              <p>{{ selectedTicket.items }}</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  </BoLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import BoLayout from '@/layouts/BoLayout.vue'
import { getAllTickets } from '@/services/sqliteService'

const tickets = ref([])
const loading = ref(true)
const error = ref(null)
const searchQuery = ref('')
const filterType = ref('')
const filterStatus = ref('')
const selectedTicket = ref(null)

const uniqueTypes = computed(() => {
  const types = tickets.value.map(t => t.type).filter(Boolean)
  return [...new Set(types)].sort()
})

const uniqueStatuses = computed(() => {
  const statuses = tickets.value.map(t => t.status).filter(Boolean)
  return [...new Set(statuses)].sort()
})

const ticketsByType = computed(() => {
  const map = {}
  tickets.value.forEach(t => {
    const type = t.type || 'Non défini'
    map[type] = (map[type] || 0) + 1
  })
  return map
})

const ticketsByStatus = computed(() => {
  const map = {}
  tickets.value.forEach(t => {
    const status = t.status || 'Non défini'
    map[status] = (map[status] || 0) + 1
  })
  return map
})

const filteredTickets = computed(() => {
  return tickets.value.filter(ticket => {
    const matchSearch = !searchQuery.value || 
      ticket.ref_ticket?.toString().includes(searchQuery.value) ||
      ticket.titre?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      ticket.description?.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    const matchType = !filterType.value || ticket.type === filterType.value
    const matchStatus = !filterStatus.value || ticket.status === filterStatus.value
    
    return matchSearch && matchType && matchStatus
  })
})

function formatDate(dateStr) {
  if (!dateStr) return '—'
  // Try to parse and format the date
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('fr-FR')
  } catch {
    return dateStr
  }
}

onMounted(async () => {
  try {
    tickets.value = await getAllTickets()
  } catch (err) {
    console.error('Erreur lors du chargement des tickets :', err)
    error.value = 'Erreur lors du chargement des tickets.'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.tickets-page {
  max-width: 1400px;
}

.page-header {
  margin-bottom: 32px;
}

.page-header h1 {
  color: #f9fafb;
  font-size: 24px;
  margin-bottom: 8px;
}

.page-header p {
  color: #9ca3af;
  font-size: 14px;
}

.loading, .empty-state, .error-banner {
  text-align: center;
  padding: 64px 32px;
  background: #1a1d27;
  border-radius: 12px;
  color: #9ca3af;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state h2 {
  color: #f9fafb;
  margin: 16px 0 8px;
}

.error-banner {
  background: rgba(239, 68, 68, 0.1);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.spinner {
  display: inline-block;
  width: 24px;
  height: 24px;
  border: 3px solid #374151;
  border-top-color: #818cf8;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.stats-bar {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.stat-card {
  background: #1a1d27;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #2e3347;
}

.stat-number {
  font-size: 24px;
  font-weight: 700;
  color: #818cf8;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #9ca3af;
  text-transform: uppercase;
}

.status-stats {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.status-item {
  display: flex;
}

.controls {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.search-input, .filter-select {
  padding: 10px 14px;
  background: #1a1d27;
  border: 1px solid #2e3347;
  border-radius: 8px;
  color: #f9fafb;
  font-size: 14px;
}

.search-input {
  flex: 1;
  min-width: 250px;
}

.filter-select {
  min-width: 120px;
  cursor: pointer;
}

.search-input:focus, .filter-select:focus {
  outline: none;
  border-color: #818cf8;
}

.tickets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.ticket-card {
  background: #1a1d27;
  border: 1px solid #2e3347;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
}

.ticket-card:hover {
  border-color: #818cf8;
  box-shadow: 0 0 20px rgba(129, 140, 248, 0.1);
  transform: translateY(-2px);
}

.ticket-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.ticket-ref {
  color: #818cf8;
  font-weight: 700;
  font-size: 14px;
}

.ticket-title {
  color: #f9fafb;
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 12px 0;
  line-height: 1.4;
}

.ticket-meta {
  display: grid;
  gap: 6px;
  margin-bottom: 12px;
  font-size: 12px;
}

.meta-item {
  display: flex;
  gap: 6px;
}

.meta-item .label {
  color: #9ca3af;
  font-weight: 600;
  min-width: 60px;
}

.meta-item .value {
  color: #d1d5db;
}

.priority {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 3px;
  font-weight: 600;
  font-size: 11px;
}

.priority-haute {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
}

.priority-moyenne {
  background: rgba(251, 191, 36, 0.15);
  color: #fbbf24;
}

.priority-basse {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
}

.ticket-desc {
  color: #9ca3af;
  font-size: 13px;
  margin: 0 0 12px 0;
  flex: 1;
  line-height: 1.4;
}

.ticket-footer {
  text-align: right;
  padding-top: 8px;
  border-top: 1px solid #2e3347;
}

.click-hint {
  color: #6b7280;
  font-size: 11px;
  text-transform: uppercase;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-ouvert {
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
}

.status-fermé {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
}

.status-en\ cours {
  background: rgba(251, 191, 36, 0.15);
  color: #fbbf24;
}

.status-en_cours {
  background: rgba(251, 191, 36, 0.15);
  color: #fbbf24;
}

.result-count {
  text-align: right;
  color: #9ca3af;
  font-size: 13px;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #1a1d27;
  border: 1px solid #2e3347;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  background: none;
  border: none;
  color: #9ca3af;
  font-size: 20px;
  cursor: pointer;
  transition: color 0.15s;
  z-index: 10;
}

.modal-close:hover {
  color: #f9fafb;
}

.modal-header {
  padding: 24px;
  border-bottom: 1px solid #2e3347;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.ticket-ref-large {
  color: #818cf8;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.modal-header h2 {
  color: #f9fafb;
  font-size: 20px;
  margin: 0;
  line-height: 1.3;
}

.modal-body {
  padding: 24px;
  display: grid;
  gap: 20px;
}

.detail-group {
  display: grid;
  gap: 4px;
}

.detail-group label {
  color: #9ca3af;
  font-size: 12px;
  text-transform: uppercase;
  font-weight: 600;
}

.detail-group p {
  color: #d1d5db;
  margin: 0;
  word-break: break-word;
}

.description-text {
  white-space: pre-wrap;
  max-height: 300px;
  overflow-y: auto;
}
</style>
