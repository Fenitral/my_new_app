<template>
  <div class="costs-container">
    <div class="header">
      <h2>📊 Suivi des Coûts par Type d'Équipement</h2>
      <button class="btn-refresh" @click="loadData">🔄 Actualiser</button>
    </div>

    <div v-if="loading" class="loading">⏳ Chargement...</div>

    <div v-else-if="assetsReport.length === 0" class="empty">
      Aucun équipement trouvé. Importez d'abord les CSV.
    </div>

    <table v-else class="costs-table">
      <thead>
        <tr>
          <th>N°</th>
          <th>Type Équipement</th>
          <th>Équipements</th>
          <th>Tickets</th>
          <th>Coût CSV</th>
          <th>Coût Entrée 2</th>
          <th>Coût Réouverture</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, index) in assetsReport"
          :key="row.asset_name"
          class="data-row"
          @click="openDetail(row)"
        >
          <td>{{ index + 1 }}</td>

          <td>
            <span class="badge-type">{{ row.asset_name }}</span>
          </td>

          <!-- Équipements complets -->
          <td>
            <div class="eq-wrap">
              <span
                v-for="eq in row.equipements"
                :key="eq"
                class="badge-eq"
              >
                {{ eq }}
              </span>
            </div>
          </td>

          <!-- Tickets -->
          <td>
            <div class="tickets-wrap">
              <span
                v-for="t in row.tickets"
                :key="t"
                class="badge-ticket"
              >
                #{{ t }}
              </span>
            </div>
          </td>

          <td class="cout1">{{ fmt(row.cout1) }} Ar</td>
          <td class="cout2">{{ fmt(row.super_cost) }} Ar</td>
          <td class="cout3">{{ fmt(row.reopen_cost) }} Ar</td>
          <td class="total">{{ fmt(row.total) }} Ar</td>
        </tr>
      </tbody>
      <tfoot v-if="assetsReport.length > 0">
        <tr style="background-color: #f8fafc; border-top: 3px double #cbd5e1; font-weight: bold;">
          <td colspan="4" style="text-align: right; padding: 12px; font-size: 15px; color: #0f172a;">
            TOTAL GÉNÉRAL :
          </td>
          
          <td style="color: #2563eb; padding: 12px;">
            {{ formatDevise(totalGeneralCsv) }} Ar
          </td>
          
          <td style="color: #d97706; padding: 12px;">
            {{ formatDevise(totalGeneralSuperCost) }} Ar
          </td>
          
          <td style="color: #dc2626; padding: 12px;">
            {{ formatDevise(totalGeneralReopen) }} Ar
          </td>
          
          <td style="color: #15803d; font-size: 16px; padding: 12px; background-color: #f0fdf4;">
            {{ formatDevise(totalGeneralGlobal) }} Ar
          </td>
        </tr>
      </tfoot>
    </table>

    <!-- Modal détail -->
    <transition name="fade">
      <div class="modal-overlay" v-if="selectedRow" @click.self="selectedRow = null">
        <div v-if="selectedRow" class="modal">
          <button class="modal-close" @click="selectedRow = null">✕</button>
          <h2>📦 Détails — Type <span class="type-title">{{ selectedRow.asset_name }}</span></h2>

          <div v-if="loadingDetail" class="loading">⏳ Chargement...</div>

          <div v-else-if="!detailTickets || detailTickets.length === 0" class="empty">
            Aucun mouvement trouvé.
          </div>

          <div
            v-else
            v-for="ticket in detailTickets"
            :key="ticket.ref_ticket"
            class="ticket-detail-block"
          >
            <div class="ticket-block-header">
              <span class="badge-ticket">#{{ ticket.ref_ticket }}</span>
              <span class="ticket-equip">
                {{ Array.isArray(ticket.equipements_categorie) ? ticket.equipements_categorie.join(', ') : ticket.equipements_categorie }}
              </span>
              <span class="ticket-part" v-if="ticket.part_cout < 1">
                ({{ Math.round(ticket.part_cout * 100) }}% des coûts)
              </span>
            </div>

            <table class="mvt-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Heure</th>
                  <th>Mouvement</th>
                  <th>Ancien statut</th>
                  <th>Nouveau statut</th>
                  <th>Valeur</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(mvt, i) in ticket.mouvements"
                  :key="i"
                  :class="'row-' + mvt.typeMvt"
                >
                  <td>{{ mvt.date }}</td>
                  <td>{{ mvt.heure }}</td>
                  <td>
                    <span :class="'badge-mvt mvt-' + mvt.typeMvt">
                      {{ labelMouvement ? labelMouvement(mvt.typeMvt) : mvt.typeMvt }}
                    </span>
                  </td>
                  <td class="status-cell">{{ mvt.old_status }}</td>
                  <td class="status-cell">{{ mvt.new_status }}</td>
                  <td class="valeur-cell">{{ mvt.valeurStr }}</td>
                </tr>

                <tr v-if="!ticket.mouvements || ticket.mouvements.length === 0">
                  <td colspan="6" class="no-mvt">Aucun mouvement enregistré</td>
                </tr>
              </tbody>
            </table>

            <!-- <div class="ticket-cout-recap">
              <span>Coût CSV : <strong>{{ fmt(ticket.cout_csv) }} Ar</strong></span>
              <span>Super-cost : <strong>{{ fmt(ticket.super_cost) }} Ar</strong></span>
              <span>Réouverture : <strong>{{ fmt(ticket.reopen_cost) }} Ar</strong></span>
            </div> -->
          </div> 
          <!-- <div class="detail-total">
            <span>Total <strong>{{ selectedRow.asset_name }}</strong> :</span>
            <strong class="total">{{ fmt(selectedRow.total) }} Ar</strong>
          </div>     -->
<br><br>
          <!-- <div class="detail-section">
            <h3>🖥️ Équipements ({{ selectedRow.equipements?.length ?? 0 }})</h3>
            <div class="eq-grid">
              <div
                v-for="eq in selectedRow.equipements"
                :key="eq"
                class="eq-card"
              >
                {{ eq }}
              </div>
            </div>
          </div> -->

          <div class="detail-section">
            <h3>🎫 Tickets associés ({{ selectedRow.tickets?.length ?? 0 }})</h3>
            <div class="tickets-wrap">
              <span
                v-for="t in selectedRow.tickets"
                :key="t"
                class="badge-ticket lg"
              >
                #{{ t }}
              </span>
            </div>
          </div>

          <div class="detail-section">
            <h3>💰 Récapitulatif des coûts</h3>
            <table class="detail-table">
              <tr>
                <td>Coût CSV importé</td>
                <td class="cout1">{{ fmt(selectedRow.cout1) }} Ar</td>
              </tr>
              <tr>
                <td>Coût Entrée 2</td>
                <td class="cout2">{{ fmt(selectedRow.super_cost) }} Ar</td>
              </tr>
              <tr>
                <td>Coût Réouverture</td>
                <td class="cout3">{{ fmt(selectedRow.reopen_cost) }} Ar</td>
              </tr>
              <tr class="total-row">
                <td><strong>Total</strong></td>
                <td class="total"><strong>{{ fmt(selectedRow.total) }} Ar</strong></td>
              </tr>
            </table>
          </div>

        </div>
      </div>
    </transition>

  </div>
</template>

<script setup>
import { ref, onMounted,computed } from 'vue'
import { getAssetsCostsReport,getCategoryDetails } from '@/services/sqliteService'

const assetsReport = ref([])
const loading      = ref(false)
const selectedRow  = ref(null)

// const selectedRow   = ref(null)
const detailTickets = ref([])
const loadingDetail = ref(false)

// Ouvrir le détail d'une catégorie
async function openDetail(row) {
  selectedRow.value   = row
  detailTickets.value = []
  loadingDetail.value = true
  try {
    detailTickets.value = await getCategoryDetails(row.asset_name)
    console.log('🔍 Détails catégorie:', detailTickets.value)
  } catch(e) {
    console.error(e)
  } finally {
    loadingDetail.value = false
  }
}

// const assetsReport = ref([])
// 🧮 Calcul vertical de la colonne Coût CSV
const totalGeneralCsv = computed(() => {
  return assetsReport.value.reduce((sum, row) => sum + (row.cout1 || 0), 0)
})

// 🧮 Calcul vertical de la colonne Coût Entrée 2
const totalGeneralSuperCost = computed(() => {
  return assetsReport.value.reduce((sum, row) => sum + (row.super_cost || 0), 0)
})

// 🧮 Calcul vertical de la colonne Coût Réouverture
const totalGeneralReopen = computed(() => {
  return assetsReport.value.reduce((sum, row) => sum + (row.reopen_cost || 0), 0)
})

// 🧮 Calcul vertical du Grand Total de droite
const totalGeneralGlobal = computed(() => {
  return assetsReport.value.reduce((sum, row) => sum + (row.total || 0), 0)
})


const formatDevise = (valeur) => {
  if (!valeur) return '0'
  return new Intl.NumberFormat('fr-FR', { 
    minimumFractionDigits: 3, 
    maximumFractionDigits: 3 
  }).format(valeur)
}

async function loadData() {
  loading.value = true
  try {
    assetsReport.value = await getAssetsCostsReport()
    console.log('📊 assetsReport:', assetsReport.value)
  } catch (e) {
    console.error('Erreur:', e)
  } finally {
    loading.value = false
  }
}

// function openDetail(row) {
//   selectedRow.value = row
// }

function fmt(val) {
  if (!val || val === 0) return '0'
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3
  }).format(val)
}



onMounted(loadData)
</script>

<style scoped>
.costs-container { padding: 24px; font-family: 'Segoe UI', sans-serif; max-width: 1100px; margin: 0 auto; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.header h2 { margin: 0; font-size: 1.2rem; color: #1a1a2e; }
.btn-refresh { padding: 8px 16px; background: #0078d4; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
.btn-refresh:hover { background: #005a9e; }
.loading, .empty { text-align: center; padding: 40px; color: #888; }

/* Table */
.costs-table { width: 100%; border-collapse: collapse; }
.costs-table th, .costs-table td { border: 1px solid #e5e7eb; padding: 12px; text-align: left; vertical-align: middle; }
.costs-table th { background: #f9fafb; font-weight: 600; color: #374151; }
.data-row { cursor: pointer; transition: background 0.15s; }
.data-row:hover td { background: #f0f7ff; }

/* Badges */
.badge-type { background: #1e40af; color: #fff; padding: 4px 12px; border-radius: 6px; font-weight: 700; font-size: 13px; }
.eq-wrap, .tickets-wrap { display: flex; gap: 6px; flex-wrap: wrap; }
.badge-eq { background: #f1f5f9; color: #334155; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; border: 1px solid #cbd5e1; }
.badge-ticket { background: #eff6ff; color: #1e40af; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 700; border: 1px solid #bfdbfe; }
.badge-ticket.lg { font-size: 14px; padding: 4px 12px; }

.cout1 { color: #2563eb; }
.cout2 { color: #d97706; }
.cout3 { color: #dc2626; }
.total { font-weight: 700; color: #16a34a; }

/* Modal */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 200; }
.modal { background: #fff; border-radius: 16px; padding: 32px; width: 90%; max-width: 560px; max-height: 90vh; overflow-y: auto; position: relative; }
.modal-close { position: absolute; top: 14px; right: 14px; background: #f0f0f0; border: none; border-radius: 50%; width: 32px; height: 32px; cursor: pointer; font-size: 16px; }
.modal h2 { margin: 0 0 24px; font-size: 1.2rem; color: #1a1a2e; }
.type-title { color: #1e40af; }

.detail-section { margin-bottom: 20px; }
.detail-section h3 { font-size: 14px; font-weight: 700; color: #444; margin: 0 0 12px; border-bottom: 1px solid #e4e9f2; padding-bottom: 6px; }

.eq-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.eq-card { background: #f8faff; border: 1px solid #dde3f0; border-radius: 8px; padding: 8px 14px; font-size: 13px; font-weight: 600; color: #1a1a2e; }

.detail-table { width: 100%; border-collapse: collapse; }
.detail-table td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; font-size: 14px; }
.detail-table td:last-child { text-align: right; }
.total-row td { border-top: 2px solid #e4e9f2; font-size: 15px; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>