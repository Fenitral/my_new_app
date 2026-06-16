<template>
  <div class="fo-app">
    <nav class="fo-nav">
      <div class="nav-brand">🖥️ <span>Mon Espace</span></div>
      <div class="nav-links">
        <RouterLink to="/fo/tickets">🎫 Mes tickets</RouterLink>
        <RouterLink to="/fo/dashboard">📊 Tableau de bord</RouterLink>
        <RouterLink to="/fo/profil">👤 Mon profil</RouterLink>
        <RouterLink to="/fo/assets">🖥️ Assets</RouterLink>
        <!-- Dans nav-links, ajoutez : -->
        <RouterLink to="/fo/kanban">📋 Kanban</RouterLink>
        <RouterLink to="/fo/NewImportPage">📋 NewImportPage</RouterLink>
      </div>
      <div class="nav-right">
        <span class="nav-user">{{ login }}</span>
        <button class="btn-logout" @click="logout">Déconnexion</button>
      </div>
    </nav>
    <main class="fo-main">
      <slot />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, useRouter } from 'vue-router'
const router = useRouter()
const login  = sessionStorage.getItem('glpi_login') ?? '—'

function logout() {
  sessionStorage.clear()
  router.push('/')
}
</script>

<style scoped>
.fo-app  { min-height: 100vh; background: #f4f7fb; }
.fo-nav  { display: flex; align-items: center; gap: 24px; padding: 0 28px; height: 58px; background: #fff; border-bottom: 1px solid #e4e9f2; position: sticky; top: 0; z-index: 50; }
.nav-brand { font-weight: 800; font-size: 1rem; color: #0078d4; margin-right: 12px; white-space: nowrap; }
.nav-brand span { color: #1a1a2e; }
.nav-links { display: flex; gap: 4px; flex: 1; }
.nav-links a { padding: 7px 14px; border-radius: 8px; font-size: 14px; font-weight: 500; color: #555; text-decoration: none; transition: all 0.15s; }
.nav-links a:hover, .nav-links a.router-link-active { background: #eef4ff; color: #0078d4; }
.nav-right { display: flex; align-items: center; gap: 12px; margin-left: auto; }
.nav-user { font-size: 13px; font-weight: 600; color: #444; }
.btn-logout { padding: 6px 14px; background: #f0f0f0; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; color: #555; transition: background 0.2s; }
.btn-logout:hover { background: #ffe0e0; color: #c00; }
.fo-main { padding: 20px; }
</style>