<template>
  <FoLayout>
    <div class="fo-create-ticket">

      <div class="page-header">
        <h1>🎫 Créer un ticket</h1>
        <p>Décrivez votre demande et associez les équipements concernés</p>
      </div>

      <div class="form-container">

        <!-- Partie gauche : Formulaire -->
        <div class="form-section">
          <h2>📝 Informations du ticket</h2>

          <div class="form-group">
            <label>Type de demande *</label>
            <select v-model="formData.type" class="form-input">
              <option value="">Sélectionnez un type</option>
              <option v-for="type in ticketTypes" :key="type" :value="type">
                {{ type }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Titre *</label>
            <input 
              v-model="formData.titre" 
              type="text" 
              placeholder="Résumé de votre demande"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label>Priorité *</label>
            <select v-model="formData.priority" class="form-input">
              <option value="">Sélectionnez une priorité</option>
              <option value="Basse">🟢 Basse</option>
              <option value="Moyenne">🟡 Moyenne</option>
              <option value="Haute">🔴 Haute</option>
            </select>
          </div>

          <div class="form-group">
            <label>Description détaillée *</label>
            <textarea 
              v-model="formData.description" 
              placeholder="Décrivez votre problème en détail..."
              class="form-textarea"
              rows="6"
            ></textarea>
          </div>

          <div class="form-actions">
            <button @click="submitTicket" class="btn-submit" :disabled="isSubmitting">
              <span v-if="!isSubmitting">✅ Créer le ticket</span>
              <span v-else>Création en cours...</span>
            </button>
            <button @click="resetForm" class="btn-cancel">Réinitialiser</button>
          </div>

          <div v-if="successMessage" class="success-message">
            ✅ {{ successMessage }}
          </div>
          <div v-if="errorMessage" class="error-message">
            ❌ {{ errorMessage }}
          </div>

        </div>

        <!-- Partie droite : Sélection des assets -->
        <div class="assets-section">
          <h2>🖥️ Équipements concernés</h2>

          <div class="search-zone">
            <input 
              v-model="assetSearchQuery"
              type="text" 
              placeholder="🔍 Rechercher un équipement..."
              class="form-input"
            />
          </div>

          <!-- Assets disponibles -->
          <div class="available-assets">
            <h3>Disponibles ({{ availableAssets.length }})</h3>
            <div v-if="availableAssets.length === 0" class="no-assets">
              Aucun équipement trouvé
            </div>
            <div v-else class="assets-list">
              <div 
                v-for="asset in availableAssets" 
                :key="asset.id"
                class="asset-item"
                @click="addAssetToTicket(asset)"
              >
                <div class="asset-checkbox">+</div>
                <div class="asset-info">
                  <div class="asset-name">{{ asset.name }}</div>
                  <div class="asset-type">{{ asset.item_type }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Assets sélectionnés -->
          <div class="selected-assets">
            <h3>Sélectionnés ({{ selectedAssets.length }})</h3>
            <div v-if="selectedAssets.length === 0" class="no-assets">
              Aucun équipement sélectionné
            </div>
            <div v-else class="assets-list">
              <div 
                v-for="asset in selectedAssets" 
                :key="asset.id"
                class="asset-item selected"
              >
                <div class="asset-checkbox" @click="removeAssetFromTicket(asset)">✕</div>
                <div class="asset-info">
                  <div class="asset-name">{{ asset.name }}</div>
                  <div class="asset-type">{{ asset.item_type }}</div>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  </FoLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import FoLayout from '@/layouts/FoLayout.vue'
import { getAllAssets, getStats } from '@/services/sqliteService'

const router = useRouter()

// Formulaire
const formData = ref({
  type: '',
  titre: '',
  priority: '',
  description: ''
})

// Assets
const allAssets = ref([])
const selectedAssets = ref([])
const assetSearchQuery = ref('')

// UI states
const isSubmitting = ref(false)
const successMessage = ref(null)
const errorMessage = ref(null)

// Types de tickets disponibles (récupérés depuis les stats)
const ticketTypes = computed(() => {
  return ['Incident', 'Demande', 'Problème', 'Autre']
})

// Assets disponibles (non sélectionnés et correspondant à la recherche)
const availableAssets = computed(() => {
  return allAssets.value.filter(asset => {
    const isNotSelected = !selectedAssets.value.find(s => s.id === asset.id)
    const matchSearch = !assetSearchQuery.value || 
      asset.name?.toLowerCase().includes(assetSearchQuery.value.toLowerCase()) ||
      asset.item_type?.toLowerCase().includes(assetSearchQuery.value.toLowerCase())
    
    return isNotSelected && matchSearch
  })
})

function addAssetToTicket(asset) {
  selectedAssets.value.push(asset)
  assetSearchQuery.value = ''
}

function removeAssetFromTicket(asset) {
  selectedAssets.value = selectedAssets.value.filter(s => s.id !== asset.id)
}

function validateForm() {
  if (!formData.value.type) {
    errorMessage.value = 'Veuillez sélectionner un type de demande'
    return false
  }
  if (!formData.value.titre.trim()) {
    errorMessage.value = 'Veuillez entrer un titre'
    return false
  }
  if (!formData.value.priority) {
    errorMessage.value = 'Veuillez sélectionner une priorité'
    return false
  }
  if (!formData.value.description.trim()) {
    errorMessage.value = 'Veuillez entrer une description'
    return false
  }
  return true
}

async function submitTicket() {
  errorMessage.value = null
  successMessage.value = null

  if (!validateForm()) return

  isSubmitting.value = true

  try {
    // Créer un object avec les données du ticket
    const ticketData = {
      type: formData.value.type,
      titre: formData.value.titre,
      priority: formData.value.priority,
      description: formData.value.description,
      date: new Date().toISOString().split('T')[0],
      heure: new Date().toLocaleTimeString('fr-FR'),
      status: 'Ouvert',
      items: JSON.stringify(selectedAssets.value.map(a => a.name))
    }

    // Ici vous enregistreriez dans la base de données
    console.log('Ticket créé :', ticketData)
    
    successMessage.value = '✅ Ticket créé avec succès ! Redirection...'
    
    // Réinitialiser le formulaire
    resetForm()
    
    // Redirection après 2 secondes
    setTimeout(() => {
      router.push('/fo/tickets')
    }, 2000)

  } catch (err) {
    console.error('Erreur :', err)
    errorMessage.value = 'Erreur lors de la création du ticket'
  } finally {
    isSubmitting.value = false
  }
}

function resetForm() {
  formData.value = {
    type: '',
    titre: '',
    priority: '',
    description: ''
  }
  selectedAssets.value = []
  assetSearchQuery.value = ''
  errorMessage.value = null
  successMessage.value = null
}

onMounted(async () => {
  try {
    allAssets.value = await getAllAssets()
  } catch (err) {
    console.error('Erreur :', err)
    errorMessage.value = 'Erreur lors du chargement des équipements'
  }
})
</script>

<style scoped>
.fo-create-ticket { max-width: 1200px; margin: 0 auto; }

.page-header { margin-bottom: 32px; }
.page-header h1 { color: #1a1a2e; font-size: 24px; margin-bottom: 8px; }
.page-header p { color: #666; }

.form-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

@media (max-width: 1000px) {
  .form-container { grid-template-columns: 1fr; }
}

.form-section, .assets-section {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
}

h2 {
  color: #1a1a2e;
  font-size: 18px;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 2px solid #eef4ff;
}

h3 {
  color: #1a1a2e;
  font-size: 14px;
  margin: 16px 0 12px 0;
  font-weight: 600;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  color: #333;
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 6px;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e4e9f2;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #0078d4;
  box-shadow: 0 0 8px rgba(0, 120, 212, 0.1);
}

.form-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e4e9f2;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  transition: all 0.2s;
}

.form-textarea:focus {
  outline: none;
  border-color: #0078d4;
  box-shadow: 0 0 8px rgba(0, 120, 212, 0.1);
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.btn-submit, .btn-cancel {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
}

.btn-submit {
  background: #0078d4;
  color: #fff;
}

.btn-submit:hover:not(:disabled) {
  background: #106ebe;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-cancel {
  background: #f0f0f0;
  color: #333;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.success-message, .error-message {
  margin-top: 16px;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
}

.success-message {
  background: #e8f5e9;
  color: #2e7d32;
}

.error-message {
  background: #ffe0e0;
  color: #c00;
}

.search-zone {
  margin-bottom: 16px;
}

.assets-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;
}

.asset-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8f9fa;
  border: 1px solid #e4e9f2;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.asset-item:hover {
  background: #f0f4f8;
  border-color: #0078d4;
}

.asset-item.selected {
  background: #eef4ff;
  border-color: #0078d4;
}

.asset-checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: #0078d4;
  color: #fff;
  border-radius: 6px;
  font-weight: 600;
  font-size: 16px;
  flex-shrink: 0;
}

.asset-item.selected .asset-checkbox {
  background: #f87171;
  cursor: pointer;
}

.asset-info {
  flex: 1;
}

.asset-name {
  color: #1a1a2e;
  font-weight: 600;
  font-size: 14px;
}

.asset-type {
  color: #0078d4;
  font-size: 12px;
  text-transform: uppercase;
}

.no-assets {
  text-align: center;
  padding: 24px 12px;
  color: #999;
  font-size: 14px;
}

.available-assets, .selected-assets {
  margin-bottom: 20px;
}
</style>