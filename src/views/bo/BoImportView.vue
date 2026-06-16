<template>
  <BoLayout>
    <div class="bo-import">

      <div class="page-header">
        <h1>📁 Import des fichiers</h1>
        <p>Importez les 3 fichiers CSV et le ZIP des images</p>
      </div>

      <div class="import-grid">

        <!-- CSV Feuille 1 — Assets -->
        <div class="import-card" :class="states[0].status">
          <div class="card-header">
            <span class="card-icon">🖥️</span>
            <div>
              <h2>Feuille 1 — Assets</h2>
              <p>Ordinateurs, moniteurs, équipements</p>
            </div>
          </div>
          <!-- 💡 ref directement sur l'input, pas dans un tableau -->
          <input
            type="file" accept=".csv,.tsv,.txt"
            ref="input0" style="display:none"
            @change="e => handleFile(e, 0)"
          />
          <div class="drop-zone"
            @dragover.prevent
            @dragleave="dragOver[0] = false"
            @dragenter="dragOver[0] = true"
            @drop.prevent="e => handleDrop(e, 0)"
            :class="{ active: dragOver[0] }"
            @click="$refs.input0.click()"
          >
            <div class="drop-icon">📂</div>
            <span v-if="!states[0].file">Glissez le CSV ici ou <u>cliquez</u></span>
            <span v-else class="file-name">📄 {{ states[0].file.name }}</span>
          </div>
          <div class="card-result" v-if="states[0].result">{{ states[0].result }}</div>
          <div class="card-error"  v-if="states[0].error">❌ {{ states[0].error }}</div>
        </div>

        <!-- CSV Feuille 2 — Tickets -->
        <div class="import-card" :class="states[1].status">
          <div class="card-header">
            <span class="card-icon">🎫</span>
            <div>
              <h2>Feuille 2 — Tickets</h2>
              <p>Tickets avec assets associés</p>
            </div>
          </div>
          <input
            type="file" accept=".csv,.tsv,.txt"
            ref="input1" style="display:none"
            @change="e => handleFile(e, 1)"
          />
          <div class="drop-zone"
            @dragover.prevent
            @dragleave="dragOver[1] = false"
            @dragenter="dragOver[1] = true"
            @drop.prevent="e => handleDrop(e, 1)"
            :class="{ active: dragOver[1] }"
            @click="$refs.input1.click()"
          >
            <div class="drop-icon">📂</div>
            <span v-if="!states[1].file">Glissez le CSV ici ou <u>cliquez</u></span>
            <span v-else class="file-name">📄 {{ states[1].file.name }}</span>
          </div>
          <div class="card-result" v-if="states[1].result">{{ states[1].result }}</div>
          <div class="card-error"  v-if="states[1].error">❌ {{ states[1].error }}</div>
        </div>

        <!-- CSV Feuille 3 — Coûts -->
        <div class="import-card" :class="states[2].status">
          <div class="card-header">
            <span class="card-icon">💰</span>
            <div>
              <h2>Feuille 3 — Coûts</h2>
              <p>Durées et coûts par ticket</p>
            </div>
          </div>
          <input
            type="file" accept=".csv,.tsv,.txt"
            ref="input2" style="display:none"
            @change="e => handleFile(e, 2)"
          />
          <div class="drop-zone"
            @dragover.prevent
            @dragleave="dragOver[2] = false"
            @dragenter="dragOver[2] = true"
            @drop.prevent="e => handleDrop(e, 2)"
            :class="{ active: dragOver[2] }"
            @click="$refs.input2.click()"
          >
            <div class="drop-icon">📂</div>
            <span v-if="!states[2].file">Glissez le CSV ici ou <u>cliquez</u></span>
            <span v-else class="file-name">📄 {{ states[2].file.name }}</span>
          </div>
          <div class="card-result" v-if="states[2].result">{{ states[2].result }}</div>
          <div class="card-error"  v-if="states[2].error">❌ {{ states[2].error }}</div>
        </div>

        <!-- ZIP Images -->
        <div class="import-card" :class="states[3].status">
          <div class="card-header">
            <span class="card-icon">🖼️</span>
            <div>
              <h2>Images — ZIP</h2>
              <p>Photos des équipements</p>
            </div>
          </div>
          <input
            type="file" accept=".zip"
            ref="input3" style="display:none"
            @change="e => handleFile(e, 3)"
          />
          <div class="drop-zone"
            @dragover.prevent
            @dragleave="dragOver[3] = false"
            @dragenter="dragOver[3] = true"
            @drop.prevent="e => handleDrop(e, 3)"
            :class="{ active: dragOver[3] }"
            @click="$refs.input3.click()"
          >
            <div class="drop-icon">📦</div>
            <span v-if="!states[3].file">Glissez le ZIP ici ou <u>cliquez</u></span>
            <span v-else class="file-name">📦 {{ states[3].file.name }}</span>
          </div>
          <div class="card-result" v-if="states[3].result">{{ states[3].result }}</div>
          <div class="card-error"  v-if="states[3].error">❌ {{ states[3].error }}</div>
        </div>

      </div>

      <!-- Bouton import -->
      <div class="import-actions">
        <button class="btn-import" @click="importAll" :disabled="importing || !hasFiles">
          <span v-if="!importing">⚡ Lancer l'import</span>
          <span v-else>
            <span class="spinner"></span> Import en cours...
          </span>
        </button>
        <p class="hint" v-if="!hasFiles">Sélectionnez au moins un fichier</p>
      </div>

      <!-- Résumé -->
      <div class="summary" v-if="summary">
        <h3>✅ Import terminé !</h3>
        <div class="summary-grid">
          <div class="summary-item" v-if="summary.assets !== undefined">
            <span class="num">{{ summary.assets }}</span>
            <span>assets importés</span>
          </div>
          <div class="summary-item" v-if="summary.tickets !== undefined">
            <span class="num">{{ summary.tickets }}</span>
            <span>tickets importés</span>
          </div>
          <div class="summary-item" v-if="summary.costs !== undefined">
            <span class="num">{{ summary.costs }}</span>
            <span>coûts importés</span>
          </div>
          <div class="summary-item" v-if="summary.images !== undefined">
            <span class="num">{{ summary.images }}</span>
            <span>images traitées</span>
          </div>
        </div>
      </div>

    </div>
  </BoLayout>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import BoLayout from '@/layouts/BoLayout.vue'
// import { importAssets, importTickets, importTicketCosts } from '@/services/sqliteService'
import { importAssets, importTickets, importTicketCosts, importImages } from '@/services/sqliteService'
// ──────────────────────────────────────────
// 💡 CONCEPT : $refs en Vue
// On donne un nom "ref" à chaque input dans
// le template, et on y accède via $refs.input0
// C'est plus simple qu'un tableau de ref()
// ──────────────────────────────────────────

const states = reactive([
  { file: null, status: '', result: '', error: '' },
  { file: null, status: '', result: '', error: '' },
  { file: null, status: '', result: '', error: '' },
  { file: null, status: '', result: '', error: '' },
])

// Pour l'effet visuel quand on survole avec un fichier
const dragOver = reactive([false, false, false, false])

const importing = ref(false)
const summary   = ref(null)

const hasFiles = computed(() => states.some(s => s.file !== null))

// ──────────────────────────────────────────
// Gestion des fichiers
// ──────────────────────────────────────────
function handleFile(event, index) {
  const file = event.target.files[0]
  if (!file) return
  states[index].file   = file
  states[index].status = 'selected'
  states[index].error  = ''
  states[index].result = ''
  console.log(`📄 Fichier ${index} sélectionné :`, file.name)
}

function handleDrop(event, index) {
  dragOver[index] = false
  const file = event.dataTransfer.files[0]
  if (!file) return
  states[index].file   = file
  states[index].status = 'selected'
  states[index].error  = ''
  states[index].result = ''
  console.log(`📄 Fichier ${index} déposé :`, file.name)
}

// ──────────────────────────────────────────
// 💡 CONCEPT : lecture fichier avec FileReader
// Le navigateur lit le fichier localement
// sans l'envoyer à un serveur
// ──────────────────────────────────────────
function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = e => resolve(e.target.result)
    reader.onerror = () => reject(new Error('Erreur de lecture'))
    reader.readAsText(file, 'UTF-8')
  })
}

// ──────────────────────────────────────────
// 💡 CONCEPT : parsing CSV/TSV
// On détecte automatiquement le séparateur
// ──────────────────────────────────────────
// ✅ Remplacez votre fonction parseCSV existante par celle-ci
function parseCSV(text) {
  const lines = text.trim().split('\n').filter(l => l.trim())
  if (lines.length < 2) throw new Error('Fichier vide ou invalide')

  const firstLine = lines[0]

  // Détection séparateur
  const separator = firstLine.includes('\t') ? '\t' : ','

  // Parser les en-têtes
  const headers = parseCsvLine(firstLine, separator)
    .map(h => h.trim().replace(/\r/g, ''))

  console.log('📋 En-têtes détectés:', headers)

  return lines.slice(1).map(line => {
    const values = parseCsvLine(line, separator)
    return Object.fromEntries(
      headers.map((h, i) => [h, (values[i] ?? '').replace(/\r/g, '')])
    )
  })
}

// ✅ Parser CSV qui respecte les guillemets — NE COUPE PAS à l'intérieur des guillemets
function parseCsvLine(line, separator = ',') {
  const result = []
  let current  = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    const next = line[i + 1]

    if (char === '"' && inQuotes && next === '"') {
      // "" à l'intérieur des guillemets → un seul "
      current += '"'
      i++ // sauter le prochain "
    } else if (char === '"') {
      // Ouvrir/fermer les guillemets
      inQuotes = !inQuotes
    } else if (char === separator && !inQuotes) {
      // Séparateur hors guillemets → nouvelle colonne
      result.push(current)
      current = ''
    } else {
      current += char
    }
  }

  result.push(current) // Dernière colonne
  return result
}

// ──────────────────────────────────────────
// Import global
// ──────────────────────────────────────────
async function importAll() {
  importing.value = true
  summary.value   = null
  const result    = {}

  // Feuille 1 — Assets
  if (states[0].file) {
    try {
      states[0].status = 'loading'
      const text  = await readFileAsText(states[0].file)
      const rows  = parseCSV(text)
      console.log('📦 Lignes assets parsées :', rows.length, rows[0])
      const count = await importAssets(rows)
      states[0].status = 'success'
      states[0].result = `✅ ${count} assets importés`
      result.assets    = count
    } catch (e) {
      states[0].status = 'error'
      states[0].error  = e.message
      console.error('❌ Erreur assets :', e)
    }
  }

  // Feuille 2 — Tickets
  if (states[1].file) {
    try {
      states[1].status = 'loading'
      const text  = await readFileAsText(states[1].file)
      const rows  = parseCSV(text)
      console.log('📦 Lignes tickets parsées :', rows.length, rows[0])
      const count = await importTickets(rows)
      states[1].status = 'success'
      states[1].result = `✅ ${count} tickets importés`
      result.tickets   = count
    } catch (e) {
      states[1].status = 'error'
      states[1].error  = e.message
      console.error('❌ Erreur tickets :', e)
    }
  }

  // Feuille 3 — Coûts
  if (states[2].file) {
    try {
      states[2].status = 'loading'
      const text  = await readFileAsText(states[2].file)
      const rows  = parseCSV(text)
      console.log('📦 Lignes coûts parsées :', rows.length, rows[0])
      const count = await importTicketCosts(rows)
      states[2].status = 'success'
      states[2].result = `✅ ${count} coûts importés`
      result.costs     = count
    } catch (e) {
      states[2].status = 'error'
      states[2].error  = e.message
      console.error('❌ Erreur coûts :', e)
    }
  }

  // ZIP Images
  if (states[3].file) {
    try {
      states[3].status = 'loading'
      states[3].result = ''

      // ✅ Vrai traitement du ZIP avec JSZip
      const zipResults = await importImages(states[3].file)

      states[3].status = 'success'
      states[3].result = `✅ ${zipResults.linked} images liées, ${zipResults.skipped} ignorées`
      result.images    = zipResults.linked

      // Log détaillé
      console.log('📊 Détail import images:')
      zipResults.files.forEach(f => {
        console.log(`  ${f.status === 'linked' ? '✅' : '⚠️'} ${f.name} → ${f.reason ?? f.asset}`)
      })

    } catch (e) {
      states[3].status = 'error'
      states[3].error  = `Erreur ZIP: ${e.message}`
      console.error('❌ Erreur import ZIP:', e)
    }
  }

  summary.value   = result
  importing.value = false
}
</script>

<style scoped>
.bo-import { color: #f9fafb; font-family: 'Segoe UI', sans-serif; }
.page-header { margin-bottom: 32px; }
.page-header h1 { font-size: 1.6rem; margin: 0 0 6px; }
.page-header p  { color: #9ca3af; font-size: 14px; margin: 0; }

.import-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 28px; }

.import-card {
  background: #1a1d27; border: 1.5px solid #2e3347;
  border-radius: 14px; padding: 20px; transition: border-color 0.2s;
}
.import-card.selected { border-color: #818cf8; }
.import-card.success  { border-color: #34d399; }
.import-card.error    { border-color: #f87171; }
.import-card.loading  { border-color: #fbbf24; }

.card-header { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.card-icon   { font-size: 28px; }
.card-header h2 { font-size: 1rem; margin: 0 0 4px; color: #f9fafb; }
.card-header p  { font-size: 12px; color: #6b7280; margin: 0; }

.drop-zone {
  border: 2px dashed #374151; border-radius: 10px;
  padding: 28px 20px; text-align: center; cursor: pointer;
  font-size: 13px; color: #6b7280; transition: all 0.2s;
  user-select: none;
}
.drop-zone:hover, .drop-zone.active {
  border-color: #818cf8; color: #a5b4fc;
  background: rgba(129,140,248,0.07);
}
.drop-icon  { font-size: 24px; margin-bottom: 8px; }
.file-name  { color: #a5b4fc; font-weight: 500; }

.card-result { margin-top: 10px; font-size: 13px; color: #34d399; font-weight: 500; }
.card-error  { margin-top: 10px; font-size: 13px; color: #f87171; }

.import-actions { display: flex; flex-direction: column; align-items: center; gap: 10px; margin-bottom: 28px; }
.btn-import {
  padding: 14px 40px; background: linear-gradient(135deg, #6366f1, #818cf8);
  color: #fff; border: none; border-radius: 10px; font-size: 16px;
  font-weight: 600; cursor: pointer; min-width: 240px;
  display: flex; align-items: center; justify-content: center; gap: 8px;
  transition: opacity 0.2s;
}
.btn-import:disabled { opacity: 0.4; cursor: not-allowed; }
.hint { color: #6b7280; font-size: 13px; margin: 0; }

.summary {
  background: rgba(52,211,153,0.07); border: 1px solid rgba(52,211,153,0.3);
  border-radius: 14px; padding: 24px;
}
.summary h3 { margin: 0 0 16px; color: #34d399; font-size: 1.1rem; }
.summary-grid { display: flex; gap: 20px; flex-wrap: wrap; }
.summary-item {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  background: #1a1d27; border-radius: 10px; padding: 16px 28px; min-width: 110px;
}
.num { font-size: 2rem; font-weight: 700; color: #a5b4fc; }
.summary-item span:last-child { font-size: 12px; color: #9ca3af; }

.spinner {
  display: inline-block; width: 16px; height: 16px;
  border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff;
  border-radius: 50%; animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>