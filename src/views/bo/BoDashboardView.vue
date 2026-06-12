<template>
  <BoLayout>
    <div class="dashboard">

      <div class="page-header">
        <h1>📊 Dashboard</h1>
        <p>Vue d'ensemble de votre système de gestion</p>
      </div>

      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Chargement des statistiques...</p>
      </div>

      <div v-else-if="error" class="error-banner">
        ❌ {{ error }}
      </div>

      <div v-else class="dashboard-content">

        <!-- Quick stats -->
        <div class="quick-stats">
          <div class="stat-tile" style="border-left-color: #818cf8;">
            <div class="stat-icon">🖥️</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.assets.total }}</div>
              <div class="stat-label">Assets total</div>
            </div>
          </div>
          <div class="stat-tile" style="border-left-color: #fbbf24;">
            <div class="stat-icon">🎫</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.tickets.total }}</div>
              <div class="stat-label">Tickets total</div>
            </div>
          </div>
        </div>

        <!-- Assets + Tickets par type -->
        <div class="dashboard-grid">

          <div class="dashboard-card">
            <div class="card-header">
              <h2>🖥️ Assets par type</h2>
              <RouterLink to="/bo/assets" class="link-btn">Voir tous →</RouterLink>
            </div>
            <div v-if="assetByTypeEmpty" class="empty-section">
              Aucun asset importé
            </div>
            <div v-else class="chart-data">
              <div
                v-for="(count, type) in stats.assets.byType"
                :key="type"
                class="data-row"
              >
                <span class="data-label">{{ type }}</span>
                <div class="data-bar">
                  <div
                    class="bar-fill"
                    :style="{ width: getPercentage(count, stats.assets.total) + '%' }"
                  ></div>
                  <span class="bar-value">{{ count }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="dashboard-card">
            <div class="card-header">
              <h2>🎫 Tickets par type</h2>
              <RouterLink to="/bo/tickets" class="link-btn">Voir tous →</RouterLink>
            </div>
            <div v-if="ticketByTypeEmpty" class="empty-section">
              Aucun ticket importé
            </div>
            <div v-else class="chart-data">
              <div
                v-for="(count, type) in stats.tickets.byType"
                :key="type"
                class="data-row"
              >
                <span class="data-label">{{ type }}</span>
                <div class="data-bar">
                  <div
                    class="bar-fill"
                    :style="{ width: getPercentage(count, stats.tickets.total) + '%' }"
                  ></div>
                  <span class="bar-value">{{ count }}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        <!-- Tickets par statut -->
        <div class="dashboard-card full-width">
          <div class="card-header">
            <h2>📋 Tickets par statut</h2>
          </div>
          <div v-if="ticketByStatusEmpty" class="empty-section">
            Aucun ticket importé
          </div>
          <div v-else class="status-grid">
            <div
              v-for="(count, status) in stats.tickets.byStatus"
              :key="status"
              class="status-card"
            >
              <div class="status-count">{{ count }}</div>
              <div class="status-name">{{ status }}</div>
            </div>
          </div>
        </div>

        <!-- Assets par statut -->
        <div class="dashboard-card full-width">
          <div class="card-header">
            <h2>📦 Assets par statut</h2>
          </div>
          <div v-if="assetByStatusEmpty" class="empty-section">
            Aucun asset importé
          </div>
          <div v-else class="status-grid">
            <div
              v-for="(count, status) in stats.assets.byStatus"
              :key="status"
              class="status-card"
            >
              <div class="status-count">{{ count }}</div>
              <div class="status-name">{{ status }}</div>
            </div>
          </div>
        </div>

        <!-- Quick actions -->
        <div class="quick-actions">
          <h2>Actions rapides</h2>
          <div class="actions-grid">
            <RouterLink to="/bo/import"  class="action-btn action-import">
              <span class="action-icon">📁</span>
              <span class="action-text">Importer des fichiers</span>
            </RouterLink>
            <RouterLink to="/bo/tickets" class="action-btn action-tickets">
              <span class="action-icon">🎫</span>
              <span class="action-text">Consulter les tickets</span>
            </RouterLink>
            <RouterLink to="/bo/assets"  class="action-btn action-assets">
              <span class="action-icon">🖥️</span>
              <span class="action-text">Consulter les assets</span>
            </RouterLink>
            <RouterLink to="/bo/reset"   class="action-btn action-reset">
              <span class="action-icon">🗑️</span>
              <span class="action-text">Réinitialiser la base</span>
            </RouterLink>
          </div>
        </div>

      </div>
    </div>
  </BoLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import BoLayout from '@/layouts/BoLayout.vue'
import { getStats } from '@/services/sqliteService'

const stats = ref({
  assets:  { total: 0, byType: {}, byStatus: {} },
  tickets: { total: 0, byType: {}, byStatus: {}, new: 0, inProgress: 0, closed: 0 }
})
const loading = ref(true)
const error   = ref(null)

// ✅ Computed — jamais Object.keys() directement dans le template
const assetByTypeEmpty    = computed(() => Object.keys(stats.value.assets.byType   ?? {}).length === 0)
const assetByStatusEmpty  = computed(() => Object.keys(stats.value.assets.byStatus ?? {}).length === 0)
const ticketByTypeEmpty   = computed(() => Object.keys(stats.value.tickets.byType  ?? {}).length === 0)
const ticketByStatusEmpty = computed(() => stats.value.tickets.total === 0)

function getPercentage(count, total) {
  if (!total || total === 0) return 0
  return Math.round((count / total) * 100)
}

onMounted(async () => {
  try {
    const result = await getStats()
    stats.value = {
      assets: {
        total:    result?.assets?.total    ?? 0,
        byType:   result?.assets?.byType   ?? {},
        byStatus: result?.assets?.byStatus ?? {},
      },
      tickets: {
        total:      result?.tickets?.total      ?? 0,
        byType:     result?.tickets?.byType     ?? {},
        byStatus:   result?.tickets?.byStatus   ?? {},
        new:        result?.tickets?.new        ?? 0,
        inProgress: result?.tickets?.inProgress ?? 0,
        closed:     result?.tickets?.closed     ?? 0,
      }
    }
  } catch (err) {
    console.error('Erreur stats :', err)
    error.value = 'Erreur lors du chargement des statistiques.'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.dashboard { color: #f9fafb; font-family: 'Segoe UI', sans-serif; }

.page-header { margin-bottom: 28px; }
.page-header h1 { font-size: 1.6rem; margin: 0 0 6px; }
.page-header p  { color: #9ca3af; margin: 0; font-size: 14px; }

/* Loading */
.loading {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  padding: 80px 20px; gap: 16px;
  background: #1a1d27; border-radius: 14px;
}
.loading p { color: #9ca3af; font-size: 14px; }
.spinner {
  width: 32px; height: 32px;
  border: 3px solid rgba(129,140,248,0.2);
  border-top-color: #818cf8; border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.error-banner {
  background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3);
  border-radius: 10px; padding: 16px; color: #f87171; font-size: 14px;
}

/* Quick stats */
.quick-stats {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px; margin-bottom: 24px;
}
.stat-tile {
  background: #1a1d27; border: 1px solid #2e3347;
  border-left: 4px solid; border-radius: 12px;
  padding: 20px; display: flex; align-items: center; gap: 16px;
}
.stat-icon { font-size: 28px; }
.stat-value { font-size: 1.8rem; font-weight: 800; color: #f9fafb; }
.stat-label { font-size: 12px; color: #9ca3af; text-transform: uppercase; }

/* Grid */
.dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
.dashboard-card {
  background: #1a1d27; border: 1px solid #2e3347;
  border-radius: 14px; padding: 20px;
}
.dashboard-card.full-width { margin-bottom: 20px; }

.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.card-header h2 { font-size: 1rem; margin: 0; color: #f9fafb; }
.link-btn { font-size: 13px; color: #818cf8; text-decoration: none; }
.link-btn:hover { color: #a5b4fc; }

.empty-section { text-align: center; padding: 24px; color: #6b7280; font-size: 14px; }

/* Barres */
.chart-data { display: flex; flex-direction: column; gap: 12px; }
.data-row   { display: flex; align-items: center; gap: 12px; }
.data-label { width: 100px; font-size: 13px; color: #d1d5db; flex-shrink: 0; }
.data-bar   { flex: 1; height: 24px; background: #111827; border-radius: 6px; display: flex; align-items: center; overflow: hidden; position: relative; }
.bar-fill   { height: 100%; background: linear-gradient(90deg, #6366f1, #818cf8); border-radius: 6px; transition: width 0.5s ease; min-width: 4px; }
.bar-value  { position: absolute; right: 8px; font-size: 12px; font-weight: 700; color: #f9fafb; }

/* Statuts */
.status-grid { display: flex; flex-wrap: wrap; gap: 12px; }
.status-card {
  background: #111827; border: 1px solid #2e3347;
  border-radius: 10px; padding: 16px 24px;
  text-align: center; min-width: 120px;
}
.status-count { font-size: 1.8rem; font-weight: 800; color: #a5b4fc; }
.status-name  { font-size: 12px; color: #6b7280; text-transform: uppercase; margin-top: 4px; }

/* Actions */
.quick-actions { margin-top: 8px; }
.quick-actions h2 { font-size: 1rem; color: #9ca3af; margin: 0 0 14px; }
.actions-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}
.action-btn {
  display: flex; align-items: center; gap: 12px;
  padding: 16px; border-radius: 10px; text-decoration: none;
  border: 1px solid #2e3347; background: #1a1d27;
  transition: all 0.2s; color: #d1d5db; font-size: 14px;
}
.action-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
.action-import:hover  { border-color: #818cf8; color: #a5b4fc; }
.action-tickets:hover { border-color: #fbbf24; color: #fcd34d; }
.action-assets:hover  { border-color: #34d399; color: #6ee7b7; }
.action-reset:hover   { border-color: #f87171; color: #fca5a5; }
.action-icon { font-size: 20px; }
</style>