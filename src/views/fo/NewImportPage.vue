<template>
  <FoLayout>
    <div class="page-container">
      <h2>📋 Import des Mouvements de Tickets</h2>
      <p class="subtitle">Saisissez manuellement ou importez un fichier CSV</p>

      <!-- ══ Formulaire de saisie manuelle ══ -->
      <div class="form-card">
        <h3>✏️ Saisie manuelle</h3>
        <form @submit.prevent="ajouterElement">
          <div class="form-grid">

            <div class="field">
              <label>N° Ticket *</label>
              <input
                type="number"
                v-model="form.idTicket"
                placeholder="ex: 2"
                min="1"
                class="input"
              />
            </div>

            <div class="field">
              <label>Mouvement *</label>
              <!-- ✅ v-model ajouté sur le select -->
              <select v-model="form.mouvement" class="input">
                <option value="">-- Choisir --</option>
                <option value="close">close (Terminé)</option>
                <option value="open">open (Réouverture)</option>
                <option value="cancel">cancel (Annuler)</option>
              </select>
            </div>

            <div class="field">
              <label>
                Valeur
                <span v-if="form.mouvement === 'open'" class="hint-label">
                  (% de réouverture)
                </span>
                <span v-if="form.mouvement === 'close'" class="hint-label">
                  (montant Ar)
                </span>
              </label>
              <input
                type="number"
                v-model="form.valeur"
                placeholder="ex: 100"
                class="input"
                :disabled="form.mouvement === 'cancel'"
              />
            </div>

            <div class="field">
              <label>
                mode
                <span v-if="form.mouvement === 'open'" class="hint-label">
                  (entre 1 a 4)
                </span>
              </label>
                  <select name="" id="" v-model="form.mode_number">
                    <option>choisir</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="4">0</option>
                  </select>
              <!-- <input
                type="number"
                v-model="form.valeur"
                placeholder="ex: 100"
                class="input"
                :disabled="form.mouvement === 'cancel'"
              /> -->
            </div>

          </div>

          <!-- Erreur formulaire -->
          <div class="error-msg" v-if="formError">❌ {{ formError }}</div>

          <div class="form-actions">
            <!-- <button type="button" class="btn-reset" @click="resetForm">
              Réinitialiser
            </button> -->
            <button type="submit" class="btn-submit">
              ✅ TRAITER
            </button>
          </div>
        </form>
      </div>

      <!-- ══ Import CSV ══ -->
      <div class="form-card">
        <h3>📁 Import depuis un fichier CSV</h3>
        <p class="hint">Format attendu : <code>ticket, mvt, valeur</code></p>

        <input
          type="file"
          accept=".csv,.tsv,.txt"
          ref="fileInput"
          style="display:none"
          @change="handleFile"
        />
        <div
          class="drop-zone"
          @dragover.prevent
          @dragleave="isDragging = false"
          @dragenter="isDragging = true"
          @drop.prevent="handleDrop"
          :class="{ active: isDragging }"
          @click="$refs.fileInput.click()"
        >
          <div class="drop-icon">📂</div>
          <span v-if="!selectedFile">
            Glissez le CSV ici ou <u>cliquez</u>
          </span>
          <span v-else class="file-name">📄 {{ selectedFile.name }}</span>
        </div>

        <div class="file-actions" v-if="selectedFile">
          <button class="btn-submit" @click="importerCSV">
            ⚡ Importer le fichier
          </button>
        </div>

        <div class="success-msg" v-if="importResult">✅ {{ importResult }}</div>
        <div class="error-msg"   v-if="importError">❌ {{ importError }}</div>
      </div>

      <!-- ══ Tableau des mouvements saisis ══ -->
      <div class="form-card" v-if="tableauMouvements.length > 0">
        <div class="table-header">
          <h3>📊 Mouvements enregistrés ({{ tableauMouvements.length }})</h3>
          <button class="btn-save" @click="sauvegarder" :disabled="saving">
            {{ saving ? 'Sauvegarde...' : '💾 Sauvegarder dans SQLite' }}
          </button>
        </div>

        <table class="costs-table">
          <thead>
            <tr>
              <th>N°</th>
              <th>Ticket</th>
              <th>Mouvement</th>
              <th>Valeur</th>
              <th>mode</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in tableauMouvements" :key="index">
              <td>{{ index + 1 }}</td>
              <td>
                <span class="badge-ticket">#{{ item.idTicket }}</span>
              </td>
              <td>
                <span :class="'badge-mvt mvt-' + item.mouvement">
                  {{ labelMouvement(item.mouvement) }}
                </span>
              </td>
              <td>
                <span v-if="item.mouvement === 'cancel'" class="na">—</span>
                <span v-else-if="item.mouvement === 'open'">{{ item.valeur }} %</span>
                <span v-else>{{ fmt(item.valeur) }} Ar</span>
              </td>
              <td>
                <span v-if="item.mouvement === 'cancel'" class="na">—</span>
                <span v-else-if="item.mouvement === 'open'">m : {{ item.mode_number }} </span>
                <span v-else>{{ fmt(item.mode_number) }}</span>
              </td>
              <td>
                <button class="btn-delete" @click="supprimerLigne(index)">🗑️</button>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="success-msg" v-if="saveSuccess">✅ {{ saveSuccess }}</div>
      </div>

    </div>
  </FoLayout>
</template>

<script setup>
import { ref, reactive } from 'vue'
import FoLayout from '@/layouts/FoLayout.vue'
import {
  updateTicketStatus,
  CostPourcentageReopen,
  getAllTickets
} from '@/services/sqliteService'

// ── Formulaire ────────────────────────────────
const form = reactive({
  idTicket:  '',
  mouvement: '',
  valeur:    '',
  mode_number: '',
})
const formError = ref(null)

// ------------------

// ── Ajouter manuellement ──────────────────────
function ajouterElement() {
  formError.value = null

  // Validation
  if (!form.idTicket) {
    formError.value = 'Le numéro de ticket est requis.'
    return
  }
  if (!form.mouvement) {
    formError.value = 'Le mouvement est requis.'
    return
  }
  if (form.mouvement !== 'cancel' && !form.valeur) {
    formError.value = 'La valeur est requise pour ce mouvement.'
    return
  }

  if (!form.mode_number) {
    formError.value = 'mode mode_number'
    return
  }

  // Ajouter dans le tableau
  tableauMouvements.value.push({
    idTicket:  parseInt(form.idTicket),
    mouvement: form.mouvement,
    valeur:    form.mouvement === 'cancel' ? null : parseFloat(form.valeur),
    mode_number: form.mode_number,

  })

  // Réinitialiser le formulaire
  resetForm()
}

function resetForm() {
  form.idTicket  = ''
  form.mouvement = ''
  form.valeur    = ''
  form.mode_number    = ''
  formError.value = null
}


// ── Import fichier ────────────────────────────
const fileInput    = ref(null)
const selectedFile = ref(null)
const isDragging   = ref(false)
const importResult = ref(null)
const importError  = ref(null)

// ── Tableau des mouvements (prévisualisation) ─
const tableauMouvements = ref([])

// ── Sauvegarde ────────────────────────────────
const saving      = ref(false)
const saveSuccess = ref(null)

// ── Labels ────────────────────────────────────
function labelMouvement(mvt) {
  if (mvt === 'close')  return '🔒 close (Terminé)'
  if (mvt === 'open')   return '🔄 open (Réouverture %)'
  if (mvt === 'cancel') return '❌ cancel (Annulation)'
  return mvt
}

function fmt(val) {
  if (!val) return '0'
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(val)
}

function supprimerLigne(index) {
  tableauMouvements.value.splice(index, 1)
}

function handleFile(event) {
  const file = event.target.files[0]
  if (file) {
    selectedFile.value = file
    importError.value  = null
    importResult.value = null
  }
}

function handleDrop(event) {
  isDragging.value = false
  const file = event.dataTransfer.files[0]
  if (file) {
    selectedFile.value = file
    importError.value  = null
    importResult.value = null
  }
}

// ──────────────────────────────────────────────
// Lire le CSV et remplir le tableau prévisualisation
// ──────────────────────────────────────────────
async function importerCSV() {
  if (!selectedFile.value) return
  importError.value  = null
  importResult.value = null
  tableauMouvements.value = []

  try {
    const text  = await selectedFile.value.text()
    const lines = text.trim().split('\n').filter(l => l.trim())

    // Détecter séparateur
    const sep = lines[0].includes('\t') ? '\t' : ','

    // Ignorer l'en-tête si présente
    const dataLines = lines[0].toLowerCase().includes('ticket') ? lines.slice(1) : lines

    let count = 0
    for (const line of dataLines) {
      const parts = line.split(sep).map(p =>
        p.trim().replace(/\r/g, '').replace(/^'|'$/g, '').replace(/^"|"$/g, '')
      )
      if (parts.length < 2) continue

      const idTicket  = parseInt(parts[0])
      const mouvement = parts[1]?.toLowerCase().trim()
      // Gérer les valeurs avec virgule : "16,5" → 16.5
      const valeur    = parts[2]
        ? parseFloat(parts[2].replace(/'/g, '').replace(/"/g, '').replace(',', '.'))
        : null
      // const mode = parseInt(parts[3]).replace(/'/g, '').replace(/"/g, '').trim())
      //     : 1                             // ← valeur par défaut si absent
      const mode_number = parts[3]      // ← CORRECT : parts[3] = mode
        ? parseInt(parts[3].replace(/'/g, '').replace(/"/g, '').trim())
        : 1   

      if (!idTicket || !mouvement) continue

      tableauMouvements.value.push({ idTicket, mouvement, valeur ,mode_number})
      count++
    }

    importResult.value = `${count} ligne(s) lue(s) — vérifiez puis cliquez sur Appliquer.`
    selectedFile.value = null
  } catch (e) {
    importError.value = `Erreur lecture : ${e.message}`
  }
}

// ──────────────────────────────────────────────
// Appliquer les mouvements dans SQLite
// en utilisant les fonctions existantes
// ──────────────────────────────────────────────
async function sauvegarder() {
  saving.value     = true
  saveSuccess.value = null
  formError.value   = null

  // Récupérer tous les tickets pour retrouver l'id interne par ref_ticket
  const allTickets = await getAllTickets()
  console.log('📋 Tickets disponibles:', allTickets)

  let ok     = 0
  let errors = 0

  for (const mvt of tableauMouvements.value) {
    // Trouver le ticket par ref_ticket
    const ticket = allTickets.find(t => t.ref_ticket === mvt.idTicket)

    if (!ticket) {
      console.warn(`⚠️ Ticket #${mvt.idTicket} non trouvé dans SQLite`)
      errors++
      continue
    }

    const internalId = ticket.id  // id interne SQLite

    try {
      if (mvt.mouvement === 'close') {
        // ✅ Fermeture → updateTicketStatus avec montant comme price
        await updateTicketStatus(
          internalId,
          'Closed',
          `[Import CSV] close avec montant ${mvt.valeur} Ar`,
          mvt.valeur ?? 0
        )
        console.log(`✅ Ticket #${mvt.idTicket} → Closed (${mvt.valeur} Ar)`)

      } else if (mvt.mouvement === 'open') {
        // ✅ Réouverture → CostPourcentageReopen avec %
        await CostPourcentageReopen(
          internalId,
          'New',
          `[Import CSV] open ${mvt.valeur}%`,
          mvt.valeur ?? 0,
          'reouverture',
          mvt.mode_number ?? 1
        )
        console.log(`✅ Ticket #${mvt.idTicket} → Réouvert (${mvt.valeur}%)`)

      } else if (mvt.mouvement === 'cancel') {
        // ✅ Annulation → CostPourcentageReopen avec actionType 'annulation'
        await CostPourcentageReopen(
          internalId,
          'New',
          `[Import CSV] cancel — annulation dernier coût`,
          0,
          'annulation',
          // mvt.mode_number ?? 0
        )
        console.log(`✅ Ticket #${mvt.idTicket} → Annulation`)
      }

      ok++
    } catch (e) {
      console.error(`❌ Erreur ticket #${mvt.idTicket}:`, e.message)
      errors++
    }
  }

  saveSuccess.value = `✅ ${ok} mouvement(s) appliqué(s)${errors > 0 ? ` | ⚠️ ${errors} erreur(s)` : ''}`
  tableauMouvements.value = []
  saving.value = false
}
</script>

<style scoped>
.page-container { max-width: 900px; margin: 0 auto; padding: 28px 20px; font-family: 'Segoe UI', sans-serif; }
h2 { font-size: 1.5rem; color: #1a1a2e; margin: 0 0 4px; }
.subtitle { color: #666; font-size: 14px; margin: 0 0 24px; }

.form-card { background: #fff; border: 1px solid #e4e9f2; border-radius: 14px; padding: 24px; margin-bottom: 20px; }
.form-card h3 { font-size: 1rem; color: #1a1a2e; margin: 0 0 16px; }
.hint { font-size: 13px; color: #888; margin: 0 0 14px; }
.hint code { background: #f0f4f8; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
.hint-label { font-size: 11px; color: #0078d4; font-weight: 400; margin-left: 6px; }

.form-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: 16px; }
.field { display: flex; flex-direction: column; gap: 6px; }
label { font-size: 13px; font-weight: 600; color: #444; }
.input { padding: 10px 12px; border: 1px solid #ccd6e8; border-radius: 8px; font-size: 14px; font-family: inherit; outline: none; background: #fff; }
.input:focus { border-color: #0078d4; box-shadow: 0 0 0 3px rgba(0,120,212,0.1); }
.input:disabled { background: #f5f5f5; color: #aaa; }

.form-actions { display: flex; gap: 10px; justify-content: flex-end; }
.btn-submit { padding: 10px 24px; background: #0078d4; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
.btn-submit:hover { background: #005a9e; }
.btn-submit:disabled { background: #aaa; cursor: not-allowed; }
.btn-reset { padding: 10px 20px; background: #f0f0f0; color: #333; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
.btn-save { padding: 10px 20px; background: #00a86b; color: #fff; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-delete { background: none; border: none; cursor: pointer; font-size: 16px; opacity: 0.6; }
.btn-delete:hover { opacity: 1; }

/* Zone de dépôt */
.drop-zone { border: 2px dashed #ccd6e8; border-radius: 10px; padding: 28px; text-align: center; cursor: pointer; font-size: 13px; color: #888; transition: all 0.2s; }
.drop-zone:hover, .drop-zone.active { border-color: #0078d4; color: #0078d4; background: #f0f7ff; }
.drop-icon { font-size: 24px; margin-bottom: 8px; }
.file-name { color: #0078d4; font-weight: 600; }

</style>