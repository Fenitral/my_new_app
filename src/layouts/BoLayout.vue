<template>
  <div class="bo-app">

    <!-- Sidebar navigation -->
    <aside class="bo-sidebar">
      <div class="sidebar-brand">
        <span>⚙️</span>
        <strong>Back-office</strong>
      </div>

      <nav class="sidebar-nav">
        <!-- 💡 CONCEPT : RouterLink = lien de navigation VueJS
             active-class s'applique automatiquement sur le lien actif -->
        <RouterLink to="/bo/dashboard" class="nav-item">
          <span>📊</span> Dashboard
        </RouterLink>
        <RouterLink to="/bo/tickets" class="nav-item">
          <span>🎫</span> Tickets
        </RouterLink>
        <RouterLink to="/bo/assets" class="nav-item">
          <span>🖥️</span> Assets
        </RouterLink>
        <RouterLink to="/bo/import" class="nav-item">
          <span>📁</span> Import fichiers
        </RouterLink>
        <RouterLink to="/bo/reset" class="nav-item danger">
          <span>🗑️</span> Réinitialisation
        </RouterLink>
        <!-- Dans sidebar-nav, ajoutez : -->
        <RouterLink to="/bo/settings" class="nav-item">
          <span>⚙️</span> Paramètres Kanban
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <button @click="logout" class="btn-logout">
          🚪 Déconnexion
        </button>
      </div>
    </aside>

    <!-- Zone de contenu — chaque page s'affiche ici -->
    <main class="bo-content">
      <!-- 💡 CONCEPT : <slot /> = contenu injecté par la page parente -->
      <slot />
    </main>

  </div>
</template>

<script setup>
import { RouterLink, useRouter } from 'vue-router'

const router = useRouter()

function logout() {
  sessionStorage.removeItem('bo_access')
  router.push('/bo')
}
</script>

<style scoped>
.bo-app {
  display: flex;
  min-height: 100vh;
  font-family: 'Segoe UI', sans-serif;
  background: #0f1117;
}

/* Sidebar */
.bo-sidebar {
  width: 220px;
  flex-shrink: 0;
  background: #1a1d27;
  border-right: 1px solid #2e3347;
  display: flex;
  flex-direction: column;
  padding: 24px 0;
  position: sticky;
  top: 0;
  height: 100vh;
}

.sidebar-brand {
  display: flex; align-items: center; gap: 10px;
  padding: 0 20px 24px;
  border-bottom: 1px solid #2e3347;
  font-size: 15px; color: #fff;
}
.sidebar-brand strong { color: #818cf8; }

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 12px;
}

.nav-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; border-radius: 8px;
  color: #9ca3af; text-decoration: none;
  font-size: 14px; font-weight: 500;
  transition: all 0.15s;
}
.nav-item:hover { background: #262a38; color: #fff; }
/* 💡 router-link-active est ajouté automatiquement par VueRouter
   sur le lien correspondant à la page courante */
.nav-item.router-link-active { background: #312e81; color: #a5b4fc; }
.nav-item.danger { color: #f87171; }
.nav-item.danger:hover { background: rgba(239,68,68,0.1); }
.nav-item.danger.router-link-active { background: rgba(239,68,68,0.15); color: #f87171; }

.sidebar-footer { padding: 16px 12px; border-top: 1px solid #2e3347; }
.btn-logout {
  width: 100%; padding: 10px;
  background: #1f2937; color: #9ca3af;
  border: 1px solid #374151; border-radius: 8px;
  cursor: pointer; font-size: 13px;
  transition: all 0.15s;
}
.btn-logout:hover { background: rgba(239,68,68,0.1); color: #f87171; border-color: rgba(239,68,68,0.3); }

/* Zone contenu */
.bo-content {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
  color: #f9fafb;
}
</style>