<template>
  <FoLayout>
    <div class="fo-assets">

      <div class="page-header">
        <h1>🖥️ Catalogue des équipements</h1>
        <p>Découvrez tous les équipements disponibles</p>
      </div>

      <!-- Loading state -->
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Chargement des équipements...</p>
      </div>

      <!-- Error state -->
      <div v-else-if="error" class="error-banner">
        ❌ {{ error }}
      </div>

      <!-- Empty state -->
      <div v-else-if="assets.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <h2>Aucun équipement trouvé</h2>
        <p>Aucun équipement n'est actuellement disponible.</p>
      </div>

      <!-- Content -->
      <div v-else>

        <!-- Search & Filters -->
        <div class="controls">
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="🔍 Rechercher par nom ou inventaire..."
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

        <!-- Stats -->
        <div class="stats">
          <div class="stat">
            <span class="stat-number">{{ filteredAssets.length }}</span>
            <span class="stat-label">équipements trouvés</span>
          </div>
        </div>

        <!-- Assets Grid -->
        <div class="assets-grid">
          <div 
            v-for="asset in filteredAssets" 
            :key="asset.id"
            class="asset-card"
            @click="selectedAsset = asset"
          >
            <div class="card-icon">📦</div>
            <h3>{{ asset.name }}</h3>
            <p class="card-type">{{ asset.item_type }}</p>
            <div class="card-meta">
              <span class="badge">{{ asset.status }}</span>
            </div>
            <p class="card-desc">{{ asset.location || 'Emplacement non défini' }}</p>
          </div>
        </div>

      </div>

      <!-- Detail Modal -->
      <div v-if="selectedAsset" class="modal-overlay" @click="selectedAsset = null">
        <div class="modal-content" @click.stop>
          <button class="modal-close" @click="selectedAsset = null">✕</button>
          
          <div class="modal-header">
            <h2>{{ selectedAsset.name }}</h2>
            <span class="badge">{{ selectedAsset.status }}</span>
          </div>

          <div class="modal-body">
            <div class="detail-row">
              <label>Type</label>
              <p>{{ selectedAsset.item_type }}</p>
            </div>
            <div class="detail-row">
              <label>Fabricant</label>
              <p>{{ selectedAsset.manufacturer || '—' }}</p>
            </div>
            <div class="detail-row">
              <label>Modèle</label>
              <p>{{ selectedAsset.model || '—' }}</p>
            </div>
            <div class="detail-row">
              <label>Numéro d'inventaire</label>
              <p class="monospace">{{ selectedAsset.inventory_number || '—' }}</p>
            </div>
            <div class="detail-row">
              <label>Emplacement</label>
              <p>{{ selectedAsset.location || '—' }}</p>
            </div>
            <div class="detail-row">
              <label>Utilisateur assigné</label>
              <p>{{ selectedAsset.user_assigned || '—' }}</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  </FoLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import FoLayout from '@/layouts/FoLayout.vue'
import { getAllAssets } from '@/services/sqliteService'

const assets = ref([])
const loading = ref(true)
const error = ref(null)
const searchQuery = ref('')
const filterType = ref('')
const filterStatus = ref('')
const selectedAsset = ref(null)

const uniqueTypes = computed(() => {
  const types = assets.value.map(a => a.item_type).filter(Boolean)
  return [...new Set(types)].sort()
})

const uniqueStatuses = computed(() => {
  const statuses = assets.value.map(a => a.status).filter(Boolean)
  return [...new Set(statuses)].sort()
})

const filteredAssets = computed(() => {
  return assets.value.filter(asset => {
    const matchSearch = !searchQuery.value || 
      asset.name?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      asset.inventory_number?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      asset.location?.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    const matchType = !filterType.value || asset.item_type === filterType.value
    const matchStatus = !filterStatus.value || asset.status === filterStatus.value
    
    return matchSearch && matchType && matchStatus
  })
})

onMounted(async () => {
  try {
    assets.value = await getAllAssets()
  } catch (err) {
    console.error('Erreur :', err)
    error.value = 'Erreur lors du chargement des équipements.'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.fo-assets { max-width: 1200px; margin: 0 auto; }

.page-header { margin-bottom: 32px; }
.page-header h1 { color: #1a1a2e; font-size: 24px; margin-bottom: 8px; }
.page-header p { color: #666; }

.loading, .empty-state, .error-banner {
  text-align: center;
  padding: 64px 32px;
  background: #fff;
  border-radius: 12px;
  color: #666;
}

.spinner {
  display: inline-block;
  width: 24px;
  height: 24px;
  border: 3px solid #e4e9f2;
  border-top-color: #0078d4;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-banner {
  background: #ffe0e0;
  color: #c00;
  border: 1px solid #ffcccc;
}

.controls {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
  background: #fff;
  padding: 16px;
  border-radius: 8px;
}

.search-input, .filter-select {
  padding: 10px 14px;
  border: 1px solid #e4e9f2;
  border-radius: 8px;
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
  border-color: #0078d4;
  box-shadow: 0 0 8px rgba(0, 120, 212, 0.1);
}

.stats {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.stat {
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid #0078d4;
  display: flex;
  flex-direction: column;
}

.stat-number {
  font-size: 24px;
  font-weight: 700;
  color: #0078d4;
}

.stat-label {
  font-size: 12px;
  color: #666;
  text-transform: uppercase;
}

.assets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
}

.asset-card {
  background: #fff;
  border: 1px solid #e4e9f2;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.asset-card:hover {
  border-color: #0078d4;
  box-shadow: 0 4px 16px rgba(0, 120, 212, 0.1);
  transform: translateY(-2px);
}

.card-icon {
  font-size: 36px;
  margin-bottom: 12px;
}

.asset-card h3 {
  color: #1a1a2e;
  font-size: 16px;
  margin: 0 0 8px 0;
  line-height: 1.3;
}

.card-type {
  color: #0078d4;
  font-size: 12px;
  font-weight: 600;
  margin: 0 0 12px 0;
  text-transform: uppercase;
}

.card-meta {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-bottom: 12px;
}

.badge {
  display: inline-block;
  padding: 4px 8px;
  background: #eef4ff;
  color: #0078d4;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}

.card-desc {
  color: #666;
  font-size: 13px;
  margin: 0;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #fff;
  border-radius: 16px;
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
  font-size: 24px;
  cursor: pointer;
  color: #999;
  z-index: 10;
}

.modal-close:hover {
  color: #333;
}

.modal-header {
  padding: 24px;
  border-bottom: 1px solid #e4e9f2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.modal-header h2 {
  color: #1a1a2e;
  font-size: 21px;
  margin: 0;
}

.modal-body {
  padding: 24px;
  display: grid;
  gap: 16px;
}

.detail-row {
  display: grid;
  gap: 4px;
}

.detail-row label {
  color: #666;
  font-size: 12px;
  text-transform: uppercase;
  font-weight: 600;
}

.detail-row p {
  color: #1a1a2e;
  margin: 0;
  word-break: break-word;
}

.monospace {
  font-family: 'Courier New', monospace;
  color: #666;
}
</style>