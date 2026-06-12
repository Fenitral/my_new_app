<template>
  <BoLayout>
    <div class="assets-page">

      <div class="page-header">
        <h1>🖥️ Assets</h1>
        <p>Tous les équipements, ordinateurs et accessoires importés</p>
      </div>

      <!-- Loading state -->
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Chargement des assets...</p>
      </div>

      <!-- Error state -->
      <div v-else-if="error" class="error-banner">
        ❌ {{ error }}
      </div>

      <!-- Empty state -->
      <div v-else-if="assets.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <h2>Aucun asset trouvé</h2>
        <p>Importez les fichiers depuis la page <strong>Import fichiers</strong></p>
      </div>

      <!-- Assets list -->
      <div v-else>

        <!-- Stats bar -->
        <div class="stats-bar">
          <div class="stat-card">
            <div class="stat-number">{{ assets.length }}</div>
            <div class="stat-label">Assets total</div>
          </div>
          <div class="stat-card" v-for="(count, type) in assetsByType" :key="type">
            <div class="stat-number">{{ count }}</div>
            <div class="stat-label">{{ type }}</div>
          </div>
        </div>

        <!-- Search and filter -->
        <div class="controls">
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="🔍 Rechercher un asset..."
            class="search-input"
          />
          <select v-model="filterType" class="filter-select">
            <option value="">Tous les types</option>
            <option v-for="type in uniqueTypes" :key="type" :value="type">
              {{ type }}
            </option>
          </select>
        </div>

        <!-- Table -->
        <div class="table-container">
          <table class="assets-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Type</th>
                <th>Statut</th>
                <th>Emplacement</th>
                <th>Fabricant</th>
                <th>Modèle</th>
                <th>Num. inventaire</th>
                <th>Utilisateur</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="asset in filteredAssets" :key="asset.id" class="table-row" @click="selectedAsset = asset">
                <td class="name-cell">{{ asset.name }}</td>
                <td>{{ asset.item_type }}</td>
                <td>
                  <span class="status-badge" :class="`status-${asset.status?.toLowerCase()}`">
                    {{ asset.status }}
                  </span>
                </td>
                <td>{{ asset.location || '—' }}</td>
                <td>{{ asset.manufacturer || '—' }}</td>
                <td>{{ asset.model || '—' }}</td>
                <td class="monospace">{{ asset.inventory_number || '—' }}</td>
                <td>{{ asset.user_assigned || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Result count -->
        <div class="result-count">
          Affichage de {{ filteredAssets.length }} asset(s)
        </div>

      </div>

      <!-- Detail modal -->
      <div v-if="selectedAsset" class="modal-overlay" @click="selectedAsset = null">
        <div class="modal-content" @click.stop>
          <button class="modal-close" @click="selectedAsset = null">✕</button>
          
          <div class="modal-header">
            <h2>{{ selectedAsset.name }}</h2>
            <span class="status-badge" :class="`status-${selectedAsset.status?.toLowerCase()}`">
              {{ selectedAsset.status }}
            </span>
          </div>

          <div class="modal-body">
            <div class="detail-group">
              <label>Type</label>
              <p>{{ selectedAsset.item_type }}</p>
            </div>
            <div class="detail-group">
              <label>Fabricant</label>
              <p>{{ selectedAsset.manufacturer || '—' }}</p>
            </div>
            <div class="detail-group">
              <label>Modèle</label>
              <p>{{ selectedAsset.model || '—' }}</p>
            </div>
            <div class="detail-group">
              <label>Numéro d'inventaire</label>
              <p class="monospace">{{ selectedAsset.inventory_number || '—' }}</p>
            </div>
            <div class="detail-group">
              <label>Emplacement</label>
              <p>{{ selectedAsset.location || '—' }}</p>
            </div>
            <div class="detail-group">
              <label>Utilisateur assigné</label>
              <p>{{ selectedAsset.user_assigned || '—' }}</p>
            </div>
          </div>
        </div>
      </div>

    </div>
    <div class="bo-assets">
          <div class="page-header">
            <h1>🖥️ Assets</h1>
            <p>{{ assets.length }} équipements importés</p>
          </div>

          <div class="assets-grid">
            <div
              v-for="asset in assets"
              :key="asset.id"
              class="asset-card"
              @click="selected = asset"
            >
              <!-- Image ou placeholder -->
              <div class="card-img">
                <AssetImage :asset="asset" />
              </div>

              <div class="card-body">
                <div class="card-name">{{ asset.name }}</div>
                <div class="card-type">{{ asset.item_type }}</div>
                <div class="card-meta">
                  <span :class="'status-dot s-' + statusClass(asset.status)"></span>
                  {{ asset.status }}
                </div>
              </div>
            </div>
          </div>

          <!-- Modal détail asset -->
          <transition name="fade">
            <div class="modal-overlay" v-if="selected" @click.self="selected = null">
              <div class="modal">
                <button class="modal-close" @click="selected = null">✕</button>

                <!-- Grande image -->
                <div class="modal-img">
                  <AssetImage :asset="selected" size="lg" />
                </div>

                <h2>{{ selected.name }}</h2>
                <div class="modal-grid">
                  <div><span class="label">Type</span><p>{{ selected.item_type }}</p></div>
                  <div><span class="label">Statut</span><p>{{ selected.status }}</p></div>
                  <div><span class="label">Lieu</span><p>{{ selected.location }}</p></div>
                  <div><span class="label">Marque</span><p>{{ selected.manufacturer }}</p></div>
                  <div><span class="label">Modèle</span><p>{{ selected.model }}</p></div>
                  <div><span class="label">N° Inventaire</span><p>{{ selected.inventory_number }}</p></div>
                  <div><span class="label">Utilisateur</span><p>{{ selected.user_assigned || '—' }}</p></div>
                </div>
              </div>
            </div>
          </transition>

        </div>
  </BoLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import BoLayout from '@/layouts/BoLayout.vue'
import { getAllAssets } from '@/services/sqliteService'
import AssetImage  from '@/components/AssetImage.vue'
// import { getAllAssets } from '@/services/sqliteService'

const assets = ref([])
const loading = ref(true)
const error = ref(null)
const searchQuery = ref('')
const filterType = ref('')
const selectedAsset = ref(null)
const selected = ref(null)

const uniqueTypes = computed(() => {
  const types = assets.value.map(a => a.item_type).filter(Boolean)
  return [...new Set(types)].sort()
})

const assetsByType = computed(() => {
  const map = {}
  assets.value.forEach(a => {
    const type = a.item_type || 'Non défini'
    map[type] = (map[type] || 0) + 1
  })
  return map
})

const filteredAssets = computed(() => {
  return assets.value.filter(asset => {
    const matchSearch = !searchQuery.value || 
      asset.name?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      asset.inventory_number?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      asset.user_assigned?.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    const matchFilter = !filterType.value || asset.item_type === filterType.value
    
    return matchSearch && matchFilter
  })
})

function statusClass(s) {
  if (!s) return 'unknown'
  const lower = s.toLowerCase()
  if (lower.includes('production')) return 'active'
  if (lower.includes('maintenance')) return 'warning'
  if (lower.includes('panne'))      return 'error'
  if (lower.includes('stock'))      return 'stock'
  return 'unknown'
}


onMounted(async () => {
  try {
    assets.value = await getAllAssets()
  } catch (err) {
    console.error('Erreur lors du chargement des assets :', err)
    error.value = 'Erreur lors du chargement des assets.'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.assets-page {
  max-width: 1200px;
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
  margin-bottom: 24px;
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
  min-width: 200px;
}

.filter-select {
  min-width: 150px;
  cursor: pointer;
}

.search-input:focus, .filter-select:focus {
  outline: none;
  border-color: #818cf8;
}

.table-container {
  overflow-x: auto;
  background: #1a1d27;
  border-radius: 8px;
  border: 1px solid #2e3347;
}

.assets-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.assets-table thead {
  background: #262a38;
  border-bottom: 1px solid #374151;
}

.assets-table th {
  padding: 12px;
  text-align: left;
  color: #d1d5db;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 11px;
}

.table-row {
  border-bottom: 1px solid #2e3347;
  cursor: pointer;
  transition: background 0.15s;
}

.table-row:hover {
  background: #262a38;
}

.assets-table td {
  padding: 12px;
  color: #d1d5db;
}

.name-cell {
  color: #818cf8;
  font-weight: 600;
}

.monospace {
  font-family: 'Courier New', monospace;
  color: #9ca3af;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-active {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
}

.status-inactive {
  background: rgba(156, 163, 175, 0.15);
  color: #9ca3af;
}

.status-retired {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
}

.result-count {
  margin-top: 16px;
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
  max-width: 500px;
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

.modal-header h2 {
  color: #f9fafb;
  font-size: 18px;
  margin: 0;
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

.bo-assets { color: #f9fafb; font-family: 'Segoe UI', sans-serif; }
.page-header { margin-bottom: 28px; display: flex; justify-content: space-between; align-items: center; }
.page-header h1 { font-size: 1.6rem; margin: 0 0 6px; }
.page-header p  { color: #9ca3af; font-size: 14px; margin: 0; }

/* ✅ Grille uniforme */
.assets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.asset-card {
  background: #1a1d27;
  border: 1px solid #2e3347;
  border-radius: 12px;
  overflow: hidden;          /* ← empêche l'image de déborder */
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
}
.asset-card:hover {
  border-color: #818cf8;
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(129,140,248,0.15);
}

/* ✅ Zone image — hauteur FIXE */
.card-img {
  height: 120px;             /* ← hauteur fixe */
  width: 100%;
  background: #111827;
  overflow: hidden;
  flex-shrink: 0;
}

.card-body { padding: 12px; flex: 1; }
.card-name { font-weight: 700; font-size: 13px; color: #f9fafb; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-type { font-size: 11px; color: #6b7280; margin-bottom: 6px; }
.card-meta { display: flex; align-items: center; gap: 6px; font-size: 11px; color: #9ca3af; }

.status-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.s-active  { background: #34d399; }
.s-warning { background: #fbbf24; }
.s-error   { background: #f87171; }
.s-stock   { background: #818cf8; }
.s-unknown { background: #6b7280; }

/* Modal */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 200; }
.modal { background: #1a1d27; border: 1px solid #374151; border-radius: 16px; padding: 32px; width: 90%; max-width: 480px; max-height: 90vh; overflow-y: auto; position: relative; color: #f9fafb; }
.modal-close { position: absolute; top: 14px; right: 14px; background: #374151; border: none; border-radius: 50%; width: 32px; height: 32px; color: #f9fafb; cursor: pointer; font-size: 16px; }
.modal-img { height: 200px; border-radius: 10px; overflow: hidden; margin-bottom: 20px; background: #111827; }
.modal h2 { font-size: 1.2rem; margin: 0 0 20px; }
.modal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6b7280; margin-bottom: 4px; }
.modal-grid p { margin: 0; font-size: 14px; color: #d1d5db; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.asset-img-wrap {
  width: 100%;
  height: 100%;           /* ← prend toute la hauteur du parent */
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #111827;
}

.asset-img {
  width: 100%;
  height: 100%;
  object-fit: cover;      /* ← remplit le cadre sans déformer */
  object-position: center;
}

.asset-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  height: 100%;
  color: #4b5563;
}
.placeholder-icon { font-size: 2rem; }
.placeholder-name {
  font-size: 10px;
  font-weight: 600;
  color: #6b7280;
  text-align: center;
  padding: 0 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}
</style>
