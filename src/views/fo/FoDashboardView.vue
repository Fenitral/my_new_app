<template>
  <FoLayout>
    <div class="fo-dashboard">
      <h1>📊 Mon tableau de bord</h1>

      <!-- Stats tickets — 3 statuts -->
      <div class="stats-section">
        <h2>🎫 Tickets</h2>
        <div class="stats-grid">

          <div class="stat-card new">
            <span class="stat-num">{{ stats.tickets.new }}</span>
            <span class="stat-label">Nouveau</span>
          </div>

          <div class="stat-card inprogress">
            <span class="stat-num">{{ stats.tickets.inProgress }}</span>
            <span class="stat-label">En cours</span>
          </div>

          <div class="stat-card closed">
            <span class="stat-num">{{ stats.tickets.closed }}</span>
            <span class="stat-label">Closed</span>
          </div>

        </div>

        <!-- Total -->
        <div class="total-badge">
          Total : <strong>{{ stats.tickets.total }}</strong> ticket(s)
        </div>
      </div>

      <!-- Stats assets -->
      <div class="stats-section">
        <h2>🖥️ Assets</h2>
        <div class="stats-grid">
          <div class="stat-card asset">
            <span class="stat-num">{{ stats.assets.total }}</span>
            <span class="stat-label">Total assets</span>
          </div>
          <div
            class="stat-card asset"
            v-for="(count, type) in stats.assets.byType"
            :key="type"
          >
            <span class="stat-num">{{ count }}</span>
            <span class="stat-label">{{ type }}</span>
          </div>
        </div>
      </div>

    </div>
  </FoLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import FoLayout from '@/layouts/FoLayout.vue'
import { getStats } from '@/services/sqliteService'

const stats = ref({
  tickets: { total: 0, new: 0, inProgress: 0, closed: 0 },
  assets:  { total: 0, byType: {}, byStatus: {} }
})

onMounted(async () => {
  stats.value = await getStats()
})
</script>

<style scoped>
.fo-dashboard { max-width: 900px; margin: 0 auto; padding: 28px 20px; font-family: 'Segoe UI', sans-serif; }
h1 { font-size: 1.6rem; margin: 0 0 28px; color: #1a1a2e; }

.stats-section { margin-bottom: 32px; }
.stats-section h2 { font-size: 1.1rem; color: #444; margin: 0 0 16px; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 12px;
}

.stat-card {
  border-radius: 14px;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  border: 1px solid transparent;
}

.stat-card.new        { background: #e3f2fd; border-color: #90caf9; }
.stat-card.inprogress { background: #fff8e1; border-color: #ffe082; }
.stat-card.closed     { background: #f3e5f5; border-color: #ce93d8; }
.stat-card.asset      { background: #e8f5e9; border-color: #a5d6a7; }

.stat-num {
  font-size: 2.2rem;
  font-weight: 800;
  color: #1a1a2e;
}
.stat-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #666;
}

.total-badge {
  font-size: 14px;
  color: #888;
  text-align: right;
}
.total-badge strong { color: #0078d4; }
</style>