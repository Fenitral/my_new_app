<template>
  <FoLayout>
    <div class="fo-catalogue">

      <div class="page-header">
        <h1>🖥️ Catalogue des équipements</h1>
        <p>Découvrez tous les équipements disponibles</p>
      </div>

      <!-- Recherche et filtres -->
      <div class="search-bar">
        <div class="search-input-wrap">
          <span class="search-icon">🔍</span>
          <input
            v-model="search"
            type="text"
            placeholder="Rechercher par nom ou inventaire..."
            class="search-input"
          />
        </div>
        <select v-model="filterType"   class="filter-select">
          <option value="">Tous les types</option>
          <option value="Computer">Computer</option>
          <option value="Monitor">Monitor</option>
        </select>
        <select v-model="filterStatus" class="filter-select">
          <option value="">Tous les statuts</option>
          <option value="En production">En production</option>
          <option value="Maintenance">Maintenance</option>
          <option value="En panne">En panne</option>
          <option value="En stock">En stock</option>
        </select>
      </div>

      <!-- Compteur -->
      <div class="result-count">
        <strong>{{ filtered.length }}</strong> équipement{{ filtered.length > 1 ? 's' : '' }} trouvé{{ filtered.length > 1 ? 's' : '' }}
      </div>

      <!-- Grille assets -->
      <div v-if="loading" class="loading">⏳ Chargement...</div>

      <div v-else-if="filtered.length === 0" class="empty">
        Aucun équipement trouvé.
      </div>

      <div v-else class="assets-grid">
        <div
          v-for="asset in filtered"
          :key="asset.id"
          class="asset-card"
          @click="selected = asset"
        >
          <!-- Image -->
          <div class="card-img">
            <AssetImage :asset="asset" size="md" />
          </div>

          <div class="card-body">
            <div class="card-name">{{ asset.name }}</div>
            <div class="card-type">{{ asset.item_type }}</div>
            <span :class="'status-badge s-' + statusClass(asset.status)">
              {{ asset.status }}
            </span>
            <div class="card-location">{{ asset.location }}</div>
          </div>
        </div>
      </div>

      <!-- Modal détail -->
      <transition name="fade">
        <div class="modal-overlay" v-if="selected" @click.self="selected = null">
          <div class="modal">
            <button class="modal-close" @click="selected = null">✕</button>

            <div class="modal-img">
              <AssetImage :asset="selected" size="lg" />
            </div>

            <h2>{{ selected.name }}</h2>
            <span :class="'status-badge s-' + statusClass(selected.status)" style="margin-bottom:16px;display:inline-block">
              {{ selected.status }}
            </span>

            <div class="modal-grid">
              <div><span class="label">Type</span><p>{{ selected.item_type }}</p></div>
              <div><span class="label">Marque</span><p>{{ selected.manufacturer }}</p></div>
              <div><span class="label">Modèle</span><p>{{ selected.model }}</p></div>
              <div><span class="label">Lieu</span><p>{{ selected.location }}</p></div>
              <div><span class="label">N° Inventaire</span><p>{{ selected.inventory_number }}</p></div>
              <div><span class="label">Utilisateur</span><p>{{ selected.user_assigned || '—' }}</p></div>
            </div>
          </div>
        </div>
      </transition>

    </div>
  </FoLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import FoLayout   from '@/layouts/FoLayout.vue'
import AssetImage from '@/components/AssetImage.vue'
import { getAllAssets } from '@/services/sqliteService'

const assets       = ref([])
const loading      = ref(false)
const selected     = ref(null)
const search       = ref('')
const filterType   = ref('')
const filterStatus = ref('')

// Filtrage multi-critères
const filtered = computed(() => {
  return assets.value.filter(a => {
    const matchSearch = !search.value ||
      a.name?.toLowerCase().includes(search.value.toLowerCase()) ||
      a.inventory_number?.toLowerCase().includes(search.value.toLowerCase()) ||
      a.manufacturer?.toLowerCase().includes(search.value.toLowerCase())

    const matchType   = !filterType.value   || a.item_type === filterType.value
    const matchStatus = !filterStatus.value || a.status    === filterStatus.value

    return matchSearch && matchType && matchStatus
  })
})

function statusClass(s) {
  if (!s) return 'unknown'
  const l = s.toLowerCase()
  if (l.includes('production')) return 'active'
  if (l.includes('maintenance')) return 'warning'
  if (l.includes('panne'))      return 'error'
  if (l.includes('stock'))      return 'stock'
  return 'unknown'
}

onMounted(async () => {
  loading.value = true
  assets.value  = await getAllAssets()
  loading.value = false
})
</script>

<style scoped>
.fo-catalogue { max-width: 1100px; margin: 0 auto; padding: 28px 20px; font-family: 'Segoe UI', sans-serif; }

h1 { font-size: 1.6rem; margin: 0 0 4px; color: #1a1a2e; }
.page-header p { color: #666; font-size: 14px; margin: 0 0 24px; }

/* Recherche */
.search-bar { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
.search-input-wrap { flex: 1; min-width: 240px; display: flex; align-items: center; background: #fff; border: 1px solid #dde3f0; border-radius: 10px; padding: 0 14px; }
.search-icon { font-size: 16px; margin-right: 8px; opacity: 0.5; }
.search-input { flex: 1; border: none; outline: none; font-size: 14px; padding: 12px 0; font-family: inherit; background: transparent; }
.filter-select { padding: 10px 14px; border: 1px solid #dde3f0; border-radius: 10px; font-size: 14px; background: #fff; outline: none; cursor: pointer; }

.result-count { font-size: 13px; color: #888; margin-bottom: 20px; }
.result-count strong { color: #0078d4; font-size: 18px; }

.loading, .empty { text-align: center; padding: 48px; color: #aaa; }

/* Grille */
.assets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.asset-card {
  background: #fff;
  border: 1px solid #e4e9f2;
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
}
.asset-card:hover { border-color: #0078d4; box-shadow: 0 6px 20px rgba(0,120,212,0.12); transform: translateY(-2px); }

.card-img { height: 140px; background: #f8faff; }

.card-body { padding: 14px; }
.card-name { font-weight: 700; font-size: 15px; color: #1a1a2e; margin-bottom: 4px; }
.card-type { font-size: 12px; font-weight: 600; color: #0078d4; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
.card-location { font-size: 12px; color: #888; margin-top: 6px; }

/* Badges statut */
.status-badge { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; }
.s-active  { background: #d4edda; color: #155724; }
.s-warning { background: #fff3cd; color: #856404; }
.s-error   { background: #ffe0e0; color: #c00; }
.s-stock   { background: #e0f0ff; color: #0060a0; }
.s-unknown { background: #f0f0f0; color: #888; }

/* Modal */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 100; }
.modal { background: #fff; border-radius: 16px; padding: 32px; width: 90%; max-width: 500px; max-height: 90vh; overflow-y: auto; position: relative; }
.modal-close { position: absolute; top: 14px; right: 14px; background: #f0f0f0; border: none; border-radius: 50%; width: 32px; height: 32px; cursor: pointer; font-size: 16px; }
.modal-img { height: 200px; border-radius: 10px; overflow: hidden; margin-bottom: 20px; background: #f8faff; }
.modal h2 { font-size: 1.2rem; margin: 0 0 8px; color: #1a1a2e; }
.modal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 16px; }
.label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #999; margin-bottom: 4px; }
.modal-grid p { margin: 0; font-size: 14px; color: #333; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>