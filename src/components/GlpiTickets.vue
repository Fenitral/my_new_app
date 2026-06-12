<template>
  <div class="glpi-tickets">
    <div class="header">
      <h2>🎫 Tickets GLPI</h2>
      <button @click="loadData" :disabled="loading" class="btn-refresh">
        {{ loading ? 'Chargement...' : '🔄 Rafraîchir' }}
      </button>
    </div>

    <!-- Erreur -->
    <div v-if="error" class="error-box">
      ❌ {{ error }}
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading">
      <span>Connexion à l'API GLPI...</span>
    </div>

    <!-- Table des tickets -->
    <table v-if="!loading && tickets.length > 0" class="tickets-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Titre</th>
          <th>Statut</th>
          <th>Priorité</th>
          <th>Date création</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="ticket in tickets" :key="ticket.id">
          <td>#{{ ticket.id }}</td>
          <td>{{ ticket.name }}</td>
          <td>
            <span :class="'badge status-' + ticket.status">
              {{ getStatusLabel(ticket.status) }}
            </span>
          </td>
          <td>
            <span :class="'badge priority-' + ticket.priority">
              {{ getPriorityLabel(ticket.priority) }}
            </span>
          </td>
          <td>{{ formatDate(ticket.date_creation) }}</td>
        </tr>
      </tbody>
    </table>

    <div v-if="!loading && tickets.length === 0 && !error" class="empty">
      Aucun ticket trouvé.
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getTickets } from '@/services/glpiService';

const tickets = ref([]);
const loading = ref(false);
const error = ref(null);

const STATUS_LABELS = {
  1: 'Nouveau', 2: 'En cours (assigné)', 3: 'En cours (planifié)',
  4: 'En attente', 5: 'Résolu', 6: 'Clos',
};

const PRIORITY_LABELS = {
  1: 'Très bas', 2: 'Bas', 3: 'Moyen', 4: 'Haut', 5: 'Très haut', 6: 'Majeur',
};

function getStatusLabel(status) {
  return STATUS_LABELS[status] ?? `Statut ${status}`;
}

function getPriorityLabel(priority) {
  return PRIORITY_LABELS[priority] ?? `Priorité ${priority}`;
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('fr-FR');
}

async function loadData() {
  loading.value = true;
  error.value = null;
  try {
    tickets.value = await getTickets();
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

onMounted(loadData);
</script>

<style scoped>
.glpi-tickets { padding: 20px; font-family: sans-serif; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.btn-refresh { padding: 8px 16px; background: #0078d4; color: white; border: none; border-radius: 6px; cursor: pointer; }
.btn-refresh:disabled { background: #aaa; cursor: not-allowed; }
.error-box { background: #ffe0e0; border: 1px solid red; padding: 10px; border-radius: 6px; color: red; margin-bottom: 12px; }
.loading { text-align: center; padding: 30px; color: #666; }
.tickets-table { width: 100%; border-collapse: collapse; }
.tickets-table th, .tickets-table td { padding: 10px 14px; border-bottom: 1px solid #e0e0e0; text-align: left; }
.tickets-table th { background: #f5f5f5; font-weight: 600; }
.badge { padding: 3px 8px; border-radius: 12px; font-size: 0.8em; font-weight: 500; }
.status-1 { background: #cce5ff; color: #004085; }
.status-5 { background: #d4edda; color: #155724; }
.status-6 { background: #e2e3e5; color: #383d41; }
.priority-5, .priority-6 { background: #f8d7da; color: #721c24; }
.priority-3 { background: #fff3cd; color: #856404; }
.empty { text-align: center; color: #999; padding: 30px; }
</style>