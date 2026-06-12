<template>
  <div class="glpi-users">

    <div class="header">
      <h2>👤 Utilisateurs GLPI</h2>
      <button @click="loadUsers" :disabled="loading" class="btn-refresh">
        {{ loading ? 'Chargement...' : '🔄 Rafraîchir' }}
      </button>
    </div>

    <div v-if="error" class="error-box">❌ {{ error }}</div>

    <div v-if="loading" class="loading">Connexion à l'API GLPI...</div>

    <table v-if="!loading && users.length > 0" class="users-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nom d'utilisateur</th>
          <th>Nom complet</th>
          <th>Email</th>
          <th>Profil</th>
          <th>Actif</th>
          <th>action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in users" :key="user.id">
          <td>#{{ user.id }}</td>
          <td><strong>{{ user.name }}</strong></td>
          <td>{{ user.firstname }} {{ user.realname }}</td>
          <td>{{ user.email ?? '—' }}</td>
          <td>{{ user.profiles_id ?? '—' }}</td>
          <td>
            <span :class="user.is_active ? 'badge active' : 'badge inactive'">
              {{ user.is_active ? 'Actif' : 'Inactif' }}
            </span>
          </td>
            <td>
                <button @click="dupliquer(user)">Dupliquer</button>

                <button @click="supprimer(user.id)">Supprimer</button>
                <button @click="voir(user)">Voir details</button>

            </td>
        </tr>
      </tbody>
    </table>

    <div v-if="!loading && users.length === 0 && !error" class="empty">
      Aucun utilisateur trouvé.
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getUsers ,dupliquerUser } from '@/services/glpiService'

const users   = ref([])
const loading = ref(false)
const error   = ref(null)

async function loadUsers() {
  loading.value = true
  error.value   = null
  try {
    users.value = await getUsers()
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

function dupliquer(user) {
  users.value.push(dupliquerUser(user))
}

function voir(user) {
    alert(
    "Tâche : " + user.name
    )
}


// function dupliquer(user) {
//   users.value.push({
//     ...user,
//     id: Date.now(),
//     name: user.name + " (copie)"
//   })
// }

function supprimer(userId) {
  users.value = users.value.filter(u => u.id !== userId)
}

onMounted(loadUsers)
</script>

<style scoped>
.glpi-users   { padding: 24px; font-family: sans-serif; }
.header       { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
h2            { margin: 0; font-size: 1.4rem; }
.btn-refresh  { padding: 8px 16px; background: #0078d4; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-size: 14px; }
.btn-refresh:disabled { background: #aaa; cursor: not-allowed; }
.error-box    { background: #ffe0e0; border: 1px solid #f00; padding: 10px 14px; border-radius: 6px; color: #c00; margin-bottom: 12px; }
.loading      { text-align: center; padding: 40px; color: #888; font-size: 15px; }
.users-table  { width: 100%; border-collapse: collapse; font-size: 14px; }
.users-table th, .users-table td { padding: 10px 14px; border-bottom: 1px solid #e0e0e0; text-align: left; }
.users-table th   { background: #f5f5f5; font-weight: 600; }
.users-table tr:hover td { background: #fafafa; }
.badge        { padding: 3px 9px; border-radius: 12px; font-size: 12px; font-weight: 500; }
.active       { background: #d4edda; color: #155724; }
.inactive     { background: #e2e3e5; color: #383d41; }
.empty        { text-align: center; color: #999; padding: 40px; }
</style>