<template>
  <div class="costs-container" style="padding: 20px; font-family: Arial, sans-serif;">
    <h2>Page : Répartition des coûts par Équipement (Affiche Costs)</h2>
    
    <button @click="chargerRapport" style="margin-bottom: 15px; padding: 8px 12px; cursor: pointer; background-color: #4f46e5; color: white; border: none; border-radius: 4px;">
      🔄 Actualiser les coûts
    </button>

    <table border="1" cellpadding="10" cellspacing="0" style="width: 100%; border-collapse: collapse; text-align: left;">
      <thead style="background-color: #f3f4f6;">
        <tr>
          <th>Item (Type d'équipement)</th>
          <th>Coût 1 (Importé réparti)</th>
          <th>Coût Montant Entrée 2 (Super Cost réparti)</th>
          <th>Montant Total</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="costsReport.length === 0">
          <td colspan="4" style="text-align: center; color: #6b7280; padding: 20px;">
            Aucune donnée disponible. Veuillez importer les CSV ou clore des tickets dans le Kanban.
          </td>
        </tr>
        
        <tr v-for="row in costsReport" :key="row.item">
          <td style="font-weight: bold; text-transform: capitalize;">{{ row.item }}</td>
          <td style="color: #2563eb;">{{ formatDevise(row.cout1) }} Ar</td>
          <td style="color: #d97706;">{{ formatDevise(row.super_cost) }} Ar</td>
          <td style="font-weight: bold; color: #16a34a;">{{ formatDevise(row.total) }} Ar</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getEquipmentCostsReport } from '@/services/sqliteService' // Ajuste le chemin selon ton projet

const costsReport = ref([])

// Charger le rapport depuis la base SQLite via notre service
const chargerRapport = async () => {
  try {
    costsReport.value = await getEquipmentCostsReport()
  } catch (error) {
    console.error("Erreur lors du chargement du rapport de coûts :", error)
  }
}

// Fonction utilitaire pour formater joliment l'affichage des prix (ex: 150 000 Ar)
const formatDevise = (valeur) => {
  return new Intl.NumberFormat('fr-FR', { 
    minimumFractionDigits: 0, 
    maximumFractionDigits: 2 
  }).format(valeur)
}

// Charger les données dès que le composant est monté à l'écran
onMounted(() => {
  chargerRapport()
})
</script>

<style scoped>
.costs-table tr:hover {
  background-color: #f9fafb;
}
</style>