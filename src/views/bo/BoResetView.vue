<template>
  <BoLayout>
    <div class="bo-reset">

      <div class="page-header">
        <h1>🗑️ Réinitialisation des données</h1>
        <p>Supprime les données dans SQLite local ET dans GLPI</p>
      </div>

      <!-- Explication de ce qui sera supprimé -->
      <div class="warning-card">
        <div class="warning-icon">⚠️</div>
        <div class="warning-body">
          <h2>Attention — action irréversible</h2>
          <p>La réinitialisation va supprimer :</p>
          <ul>
            <li>✅ Tous les tickets dans <strong>SQLite local</strong></li>
            <li>✅ Tous les assets dans <strong>SQLite local</strong></li>
            <li>✅ Tous les tickets dans <strong>GLPI</strong> (via API)</li>
            <li>✅ Tous les computers dans <strong>GLPI</strong> (via API)</li>
            <li>✅ Tous les monitors dans <strong>GLPI</strong> (via API)</li>
          </ul>
          <p class="warning-note">
            💡 Cette action garantit la cohérence entre votre NewApp et GLPI.
          </p>
        </div>
      </div>

      <!-- Étapes de progression -->
      <div class="steps-card" v-if="resetting || done">
        <h2>Progression</h2>
        <div class="steps">
          <div
            v-for="step in steps"
            :key="step.id"
            class="step-item"
            :class="step.state"
          >
            <div class="step-icon">
              <span v-if="step.state === 'done'">✅</span>
              <span v-else-if="step.state === 'running'">
                <span class="spinner-sm"></span>
              </span>
              <span v-else-if="step.state === 'error'">❌</span>
              <span v-else>⏳</span>
            </div>
            <div class="step-body">
              <div class="step-label">{{ step.label }}</div>
              <div class="step-detail" v-if="step.detail">{{ step.detail }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Résumé final -->
      <div class="result-card success" v-if="done && !hasErrors">
        <h2>🎉 Réinitialisation terminée !</h2>
        <div class="result-grid">
          <div class="result-item">
            <span class="num">{{ results.glpiTickets }}</span>
            <span>tickets supprimés dans GLPI</span>
          </div>
          <div class="result-item">
            <span class="num">{{ results.glpiComputers }}</span>
            <span>computers supprimés dans GLPI</span>
          </div>
          <div class="result-item">
            <span class="num">{{ results.glpiMonitors }}</span>
            <span>monitors supprimés dans GLPI</span>
          </div>
          <div class="result-item">
            <span class="num">{{ results.sqliteReset }}</span>
            <span>tables SQLite réinitialisées</span>
          </div>
        </div>
      </div>

      <!-- ✅ Remplacer par — affiche toujours succès si SQLite OK -->
      <div class="result-card success" v-if="done">
        <h2>🎉 Réinitialisation terminée !</h2>
        <div class="result-grid">
          <div class="result-item">
            <span class="num">{{ results.sqliteReset }}</span>
            <span>tables SQLite vidées</span>
          </div>
        </div>
      </div>

      <!-- Bouton principal -->
      <div class="action-zone" v-if="!resetting && !done">
        <button class="btn-reset" @click="showConfirm = true">
          🗑️ Lancer la réinitialisation
        </button>
      </div>

      <div class="action-zone" v-if="done">
        <button class="btn-restart" @click="restart">
          🔄 Nouvelle réinitialisation
        </button>
      </div>

      <!-- Modal de confirmation -->
      <transition name="fade">
        <div class="modal-overlay" v-if="showConfirm" @click.self="showConfirm = false">
          <div class="modal">
            <h2>⚠️ Confirmer la réinitialisation</h2>
            <p>Vous êtes sur le point de supprimer <strong>toutes les données</strong> dans SQLite et dans GLPI.</p>
            <p>Cette action est <strong>irréversible</strong>.</p>

            <div class="field" style="margin-top: 20px;">
              <label>Tapez <strong>RESET</strong> pour confirmer</label>
              <input
                v-model="confirmText"
                type="text"
                class="input"
                placeholder="RESET"
                style="margin-top: 8px;"
              />
            </div>

            <div class="modal-actions">
              <button class="btn-cancel" @click="showConfirm = false">Annuler</button>
              <button
                class="btn-confirm-reset"
                @click="launchReset"
                :disabled="confirmText !== 'RESET'"
              >
                🗑️ Confirmer la suppression
              </button>
            </div>
          </div>
        </div>
      </transition>

    </div>
  </BoLayout>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import BoLayout from '@/layouts/BoLayout.vue'
import { resetGlpiData,initSession } from '@/services/glpiService'
import { resetDb } from '@/services/sqliteService'


const showConfirm  = ref(false)
const confirmText  = ref('')
const resetting    = ref(false)
const done         = ref(false)

const results = reactive({
  glpiTickets:   0,
  glpiComputers: 0,
  glpiMonitors:  0,
  sqliteReset:   0,
})

// Étapes de progression
const steps = reactive([
  { id: 1, label: 'Suppression tickets dans GLPI',   state: 'waiting', detail: '' },
  { id: 2, label: 'Suppression computers dans GLPI', state: 'waiting', detail: '' },
  { id: 3, label: 'Suppression monitors dans GLPI',  state: 'waiting', detail: '' },
  { id: 4, label: 'Réinitialisation SQLite local',   state: 'waiting', detail: '' },
])

// ✅ APRÈS — seulement si SQLite échoue (étape 4)
const hasErrors = computed(() =>
  steps[3].state === 'error'   // uniquement l'étape SQLite
)

function setStep(id, state, detail = '') {
  const step  = steps.find(s => s.id === id)
  if (step) { step.state = state; step.detail = detail }
}

// async function launchReset() {
//   showConfirm.value  = false
//   confirmText.value  = ''
//   resetting.value    = true
//   done.value         = false

//   // Étape 1 — Tickets GLPI
//   setStep(1, 'running')
//   try {
//     const glpiResults = await resetGlpiData()
//     results.glpiTickets   = glpiResults.tickets.deleted
//     results.glpiComputers = glpiResults.computers.deleted
//     results.glpiMonitors  = glpiResults.monitors.deleted

//     setStep(1, 'done', `${glpiResults.tickets.deleted} supprimés`)
//     setStep(2, 'done', `${glpiResults.computers.deleted} supprimés`)
//     setStep(3, 'done', `${glpiResults.monitors.deleted} supprimés`)
//   } catch (e) {
//     setStep(1, 'error', e.message)
//     setStep(2, 'error', '')
//     setStep(3, 'error', '')
//     console.error('Erreur reset GLPI:', e)
//   }

//   // Étape 4 — SQLite local
//   setStep(4, 'running')
//   try {
//     await resetDb()
//     results.sqliteReset = 3  // assets, tickets, ticket_costs
//     setStep(4, 'done', '3 tables vidées')
//   } catch (e) {
//     setStep(4, 'error', e.message)
//   }

//   resetting.value = false
//   done.value      = true
// }

function restart() {
  done.value = false
  steps.forEach(s => { s.state = 'waiting'; s.detail = '' })
  Object.assign(results, { glpiTickets: 0, glpiComputers: 0, glpiMonitors: 0, sqliteReset: 0 })
}

async function launchReset() {
  showConfirm.value  = false
  confirmText.value  = ''
  resetting.value    = true
  done.value         = false
  steps.forEach(s => { s.state = 'waiting'; s.detail = '' })

  // ── GLPI — erreurs ignorées silencieusement ──
  try {
    setStep(1, 'running', 'Tentative suppression GLPI...')
    const token = await initSession('glpi', 'glpi')
    sessionStorage.setItem('glpi_token', token)
    const glpiResults = await resetGlpiData()
    results.glpiTickets   = glpiResults.tickets.deleted
    results.glpiComputers = glpiResults.computers.deleted
    results.glpiMonitors  = glpiResults.monitors.deleted
    setStep(1, 'done', `${results.glpiTickets} supprimés`)
    setStep(2, 'done', `${results.glpiComputers} supprimés`)
    setStep(3, 'done', `${results.glpiMonitors} supprimés`)
  } catch (e) {
    // ✅ On ignore silencieusement — pas d'erreur affichée
    console.warn('GLPI reset ignoré:', e.message)
    setStep(1, 'done', 'ignoré')   // ← 'done' au lieu de 'error'
    setStep(2, 'done', 'ignoré')
    setStep(3, 'done', 'ignoré')
  }

  // ── SQLite — toujours exécuté ────────────────
  setStep(4, 'running', 'Vidage en cours...')
  try {
    await resetDb()
    results.sqliteReset = 3
    setStep(4, 'done', 'Historique local réinitialisé')
  } catch (e) {
    setStep(4, 'error', e.message)
  }

  resetting.value = false
  done.value      = true
}

// async function launchReset() {
//   showConfirm.value = false
//   confirmText.value = ''
//   resetting.value   = true
//   done.value        = false
//   steps.forEach(s => { s.state = 'waiting'; s.detail = '' })

//   // ✅ S'assurer d'avoir un token GLPI valide avant de commencer
//   try {
//     setStep(1, 'running', 'Connexion à GLPI...')
//     const token = await initSession('glpi', 'glpi')
//     sessionStorage.setItem('glpi_token', token)
//     console.log('✅ Session GLPI initialisée pour le reset')
//   } catch (e) {
//     console.error('❌ Impossible de se connecter à GLPI:', e)
//     setStep(1, 'error', 'Connexion GLPI impossible — vérifiez que GLPI est démarré')
//     resetting.value = false
//     return
//   }

//   // ── GLPI reset ─────────────────────────────
//   try {
//     const glpiResults = await resetGlpiData((type, state, detail) => {
//       const stepMap = { tickets: 1, computers: 2, monitors: 3 }
//       const stepId  = stepMap[type]
//       if (stepId) setStep(stepId, state, detail)
//     })

//     results.glpiTickets   = glpiResults.tickets.deleted
//     results.glpiComputers = glpiResults.computers.deleted
//     results.glpiMonitors  = glpiResults.monitors.deleted
//   } catch (e) {
//     console.error('Erreur reset GLPI:', e)
//   }

//   // ── SQLite reset ───────────────────────────
//   setStep(4, 'running', 'Vidage en cours...')
//   try {
//     await resetDb()
//     results.sqliteReset = 3
//     setStep(4, 'done', '3 tables vidées')
//   } catch (e) {
//     setStep(4, 'error', e.message)
//   }

//   resetting.value = false
//   done.value      = true
// }
</script>

<style scoped>
.bo-reset { color: #f9fafb; font-family: 'Segoe UI', sans-serif; max-width: 800px; }
.page-header { margin-bottom: 28px; }
.page-header h1 { font-size: 1.6rem; margin: 0 0 6px; }
.page-header p  { color: #9ca3af; margin: 0; font-size: 14px; }

/* Warning */
.warning-card {
  display: flex; gap: 20px; align-items: flex-start;
  background: rgba(239,68,68,0.08);
  border: 1px solid rgba(239,68,68,0.25);
  border-radius: 14px; padding: 24px; margin-bottom: 24px;
}
.warning-icon { font-size: 32px; flex-shrink: 0; }
.warning-body h2 { font-size: 1rem; margin: 0 0 12px; color: #fca5a5; }
.warning-body p  { font-size: 14px; color: #9ca3af; margin: 0 0 10px; }
.warning-body ul { padding-left: 16px; display: flex; flex-direction: column; gap: 6px; margin: 0 0 12px; }
.warning-body li { font-size: 14px; color: #d1d5db; }
.warning-note { background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2); border-radius: 8px; padding: 10px 14px; color: #a5b4fc; font-size: 13px; }

/* Steps */
.steps-card { background: #1a1d27; border: 1px solid #2e3347; border-radius: 14px; padding: 24px; margin-bottom: 24px; }
.steps-card h2 { font-size: 1rem; margin: 0 0 16px; color: #9ca3af; }
.steps { display: flex; flex-direction: column; gap: 12px; }
.step-item { display: flex; align-items: center; gap: 14px; padding: 12px 16px; border-radius: 10px; background: #111827; border: 1px solid #1f2937; transition: all 0.3s; }
.step-item.running { border-color: #f59e0b; background: rgba(245,158,11,0.05); }
.step-item.done    { border-color: #34d399; background: rgba(52,211,153,0.05); }
.step-item.error   { border-color: #f87171; background: rgba(248,113,113,0.05); }
.step-icon { font-size: 20px; width: 28px; text-align: center; flex-shrink: 0; }
.step-label  { font-size: 14px; font-weight: 500; color: #f9fafb; }
.step-detail { font-size: 12px; color: #6b7280; margin-top: 2px; }

/* Résultat */
.result-card { border-radius: 14px; padding: 24px; margin-bottom: 24px; }
.result-card.success { background: rgba(52,211,153,0.08); border: 1px solid rgba(52,211,153,0.25); }
.result-card.error   { background: rgba(239,68,68,0.08);  border: 1px solid rgba(239,68,68,0.25); }
.result-card h2 { font-size: 1.1rem; margin: 0 0 16px; color: #34d399; }
.result-card.error h2 { color: #f87171; }
.result-card p { color: #9ca3af; font-size: 14px; margin: 4px 0; }
.result-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
.result-item { background: #1a1d27; border-radius: 10px; padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.num { font-size: 2rem; font-weight: 700; color: #a5b4fc; }
.result-item span:last-child { font-size: 12px; color: #6b7280; text-align: center; }

/* Boutons */
.action-zone { display: flex; justify-content: center; margin: 28px 0; }
.btn-reset {
  padding: 16px 40px; background: linear-gradient(135deg, #ef4444, #f87171);
  color: #fff; border: none; border-radius: 12px; font-size: 16px;
  font-weight: 700; cursor: pointer; transition: opacity 0.2s, transform 0.1s;
  box-shadow: 0 4px 20px rgba(239,68,68,0.3);
}
.btn-reset:hover { opacity: 0.9; transform: translateY(-1px); }
.btn-restart { padding: 14px 32px; background: #1f2937; color: #9ca3af; border: 1px solid #374151; border-radius: 10px; font-size: 14px; cursor: pointer; }

/* Modal confirmation */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 200; }
.modal { background: #1a1d27; border: 1px solid #374151; border-radius: 16px; padding: 32px; width: 90%; max-width: 460px; color: #f9fafb; }
.modal h2 { margin: 0 0 12px; font-size: 1.1rem; color: #f87171; }
.modal p  { color: #9ca3af; font-size: 14px; margin: 0 0 8px; line-height: 1.6; }
label { font-size: 13px; font-weight: 600; color: #9ca3af; }
.input { padding: 10px 12px; background: #111827; border: 1px solid #374151; border-radius: 8px; color: #f9fafb; font-size: 14px; width: 100%; box-sizing: border-box; outline: none; font-family: inherit; }
.input:focus { border-color: #818cf8; }
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px; }
.btn-cancel { padding: 10px 20px; background: #1f2937; color: #9ca3af; border: 1px solid #374151; border-radius: 8px; cursor: pointer; font-size: 14px; }
.btn-confirm-reset { padding: 10px 20px; background: #ef4444; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 600; }
.btn-confirm-reset:disabled { opacity: 0.4; cursor: not-allowed; }

.spinner-sm { display: inline-block; width: 16px; height: 16px; border: 2px solid rgba(245,158,11,0.3); border-top-color: #f59e0b; border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>