<template>
  <BoLayout>
    <div class="bo-settings">
      <div class="page-header">
        <h1>⚙️ Paramètres Kanban</h1>
        <p>Personnalisez les couleurs et noms des colonnes</p>
      </div>

      <div class="settings-card">
        <h2>📋 Colonnes du tableau Kanban</h2>
        <p class="hint">Ces paramètres s'appliquent au tableau Kanban du Front-office.</p>

        <div class="cols-grid">
          <div v-for="(col, i) in localConfig" :key="i" class="col-preview">

            <!-- Prévisualisation -->
            <div class="preview-card" :style="{ borderTopColor: col.color, background: col.color + '11' }">
              <div class="preview-header" :style="{ color: col.color }">
                <span class="preview-name">{{ col.name || 'Colonne ' + (i+1) }}</span>
                <span class="preview-count" :style="{ background: col.color }">0</span>
              </div>
              <div class="preview-ticket">Exemple ticket</div>
            </div>

            <!-- Champs -->
            <div class="col-fields">
              <div class="field">
                <label>Nom affiché</label>
                <input v-model="col.name" type="text" class="input" :placeholder="'Colonne ' + (i+1)" />
              </div>
              <div class="field">
                <label>Couleur</label>
                <div class="color-row">
                  <input v-model="col.color" type="color" class="color-picker" />
                  <input v-model="col.color" type="text" class="input color-text" placeholder="#3b82f6" />
                </div>
              </div>
              <div class="field">
                <label>Nom en malgache</label>
                <input v-model="col.nameMg" type="text" class="input" :placeholder="mgDefaults[i]" />
              </div>
            </div>

          </div>
        </div>

        <div class="save-actions">
          <button class="btn-reset-cfg" @click="resetToDefaults">🔄 Réinitialiser</button>
          <button class="btn-save" @click="saveConfig" :disabled="saving">
            {{ saving ? 'Sauvegarde...' : '💾 Sauvegarder' }}
          </button>
        </div>

        <div class="success-msg" v-if="saved">✅ Configuration sauvegardée !</div>
      </div>

      <!-- Prévisualisation du board -->
      <div class="settings-card">
        <h2>👁️ Prévisualisation</h2>
        <div class="kanban-preview">
          <div
            v-for="col in localConfig"
            :key="col.name"
            class="preview-col"
            :style="{ borderTopColor: col.color }"
          >
            <div class="preview-col-header" :style="{ background: col.color + '22', color: col.color }">
              {{ col.name }}
              <span v-if="col.nameMg" class="mg-name">({{ col.nameMg }})</span>
            </div>
            <div class="preview-col-body">
              <div class="preview-mini-ticket">Ticket exemple 1</div>
              <div class="preview-mini-ticket">Ticket exemple 2</div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </BoLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import BoLayout from '@/layouts/BoLayout.vue'
import { getKanbanConfig, saveKanbanConfig } from '@/services/sqliteService'

const saving = ref(false)
const saved  = ref(false)

const mgDefaults = ['Vaovao', 'Efa manao', 'Vita']

const localConfig = ref([
  { name: 'Nouveau',     nameMg: 'Vaovao',    color: '#3b82f6' },
  { name: 'In Progress', nameMg: 'Efa manao',  color: '#f59e0b' },
  { name: 'Terminé',     nameMg: 'Vita',       color: '#10b981' },
])

async function saveConfig() {
  saving.value = true
  saved.value  = false
  try {
    await saveKanbanConfig({
      col1_name:    localConfig.value[0].name,
      col2_name:    localConfig.value[1].name,
      col3_name:    localConfig.value[2].name,
      col1_color:   localConfig.value[0].color,
      col2_color:   localConfig.value[1].color,
      col3_color:   localConfig.value[2].color,
      col1_name_mg: localConfig.value[0].nameMg,
      col2_name_mg: localConfig.value[1].nameMg,
      col3_name_mg: localConfig.value[2].nameMg,
    })
    saved.value = true
    setTimeout(() => { saved.value = false }, 3000)
  } finally {
    saving.value = false
  }
}

function resetToDefaults() {
  localConfig.value = [
    { name: 'Nouveau',     nameMg: 'Vaovao',   color: '#3b82f6' },
    { name: 'In Progress', nameMg: 'Efa manao', color: '#f59e0b' },
    { name: 'Terminé',     nameMg: 'Vita',      color: '#10b981' },
  ]
}

onMounted(async () => {
  const cfg = await getKanbanConfig()
  localConfig.value = [
    { name: cfg.col1_name, nameMg: cfg.col1_name_mg ?? 'Vaovao',   color: cfg.col1_color },
    { name: cfg.col2_name, nameMg: cfg.col2_name_mg ?? 'Efa manao', color: cfg.col2_color },
    { name: cfg.col3_name, nameMg: cfg.col3_name_mg ?? 'Vita',      color: cfg.col3_color },
  ]
})
</script>

<style scoped>
.bo-settings { color: #f9fafb; font-family: 'Segoe UI', sans-serif; }
.page-header { margin-bottom: 28px; }
.page-header h1 { font-size: 1.6rem; margin: 0 0 6px; }
.page-header p  { color: #9ca3af; margin: 0; font-size: 14px; }

.settings-card { background: #1a1d27; border: 1px solid #2e3347; border-radius: 14px; padding: 28px; margin-bottom: 24px; }
.settings-card h2 { font-size: 1.1rem; margin: 0 0 6px; color: #f9fafb; }
.hint { color: #6b7280; font-size: 13px; margin: 0 0 24px; }

.cols-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 24px; }

.col-preview { display: flex; flex-direction: column; gap: 14px; }

.preview-card { border-top: 4px solid; border-radius: 10px; padding: 12px; }
.preview-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.preview-name { font-size: 13px; font-weight: 700; }
.preview-count { min-width: 22px; height: 22px; border-radius: 11px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #fff; padding: 0 6px; }
.preview-ticket { background: rgba(255,255,255,0.08); border-radius: 6px; padding: 8px; font-size: 12px; color: #9ca3af; }

.col-fields { display: flex; flex-direction: column; gap: 12px; }
.field { display: flex; flex-direction: column; gap: 6px; }
label { font-size: 12px; font-weight: 600; color: #9ca3af; }
.input { padding: 9px 12px; background: #111827; border: 1px solid #374151; border-radius: 8px; color: #f9fafb; font-size: 13px; font-family: inherit; outline: none; box-sizing: border-box; width: 100%; }
.input:focus { border-color: #818cf8; }

.color-row { display: flex; gap: 8px; align-items: center; }
.color-picker { width: 40px; height: 38px; padding: 2px; border: 1px solid #374151; border-radius: 6px; background: #111827; cursor: pointer; }
.color-text { flex: 1; }

.save-actions { display: flex; gap: 12px; justify-content: flex-end; }
.btn-save { padding: 11px 28px; background: linear-gradient(135deg, #6366f1, #818cf8); color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
.btn-save:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-reset-cfg { padding: 11px 20px; background: #1f2937; color: #9ca3af; border: 1px solid #374151; border-radius: 8px; cursor: pointer; font-size: 14px; }
.success-msg { background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.3); color: #34d399; padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-top: 14px; }

/* Prévisualisation board */
.kanban-preview { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.preview-col { border-top: 4px solid; border-radius: 10px; background: #111827; overflow: hidden; }
.preview-col-header { padding: 12px 14px; font-size: 13px; font-weight: 700; display: flex; flex-direction: column; gap: 2px; }
.mg-name { font-size: 11px; font-weight: 400; opacity: 0.7; }
.preview-col-body { padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.preview-mini-ticket { background: #1a1d27; border: 1px solid #2e3347; border-radius: 6px; padding: 10px; font-size: 12px; color: #6b7280; }
</style>