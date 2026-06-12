<template>
  <FoLayout>
    <div class="fo-home">
      <div class="welcome">
        <h1>👋 Bienvenue sur le portail ITU</h1>
        <p>Que souhaitez-vous faire aujourd'hui ?</p>
      </div>

      <div class="cards">
        <!-- 💡 CONCEPT : @click = écouter un clic -->
        <div class="card" @click="$router.push('/fo/tickets')">
          <div class="card-icon">🎫</div>
          <h2>Mes tickets</h2>
          <p>Créer ou suivre vos demandes d'assistance</p>
        </div>
        <div class="card" @click="$router.push('/fo/catalogue')">
          <div class="card-icon">🖥️</div>
          <h2>Catalogue assets</h2>
          <p>Consulter les équipements disponibles</p>
        </div>
        <div class="card" @click="$router.push('/fo/tickets')">
          <div class="card-icon">🎫</div>
          <h2>Créer un ticket</h2>
          <p>Créer une demande d'assistance</p>
        </div>
        <div class="card" @click="$router.push('/fo/assets')">
          <div class="card-icon">🖥️</div>
          <h2>Catalogue assets</h2>
          <p>Consulter les équipements disponibles</p>
        </div>
      </div>
    </div>
  </FoLayout>
</template>

<script setup>
// 💡 CONCEPT : on importe le layout FoLayout
// Tout le contenu de cette page s'affichera dans le <slot /> de FoLayout
import FoLayout from '@/layouts/FoLayout.vue'
</script>

<style scoped>
.fo-home   { max-width: 800px; margin: 0 auto; padding: 48px 20px; }
.welcome   { text-align: center; margin-bottom: 48px; }
.welcome h1 { font-size: 2rem; color: #1a1a2e; margin-bottom: 8px; }
.welcome p  { color: #666; font-size: 16px; }
.cards     { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.card {
  background: #fff; border: 1px solid #e4e9f2;
  border-radius: 16px; padding: 32px 24px;
  text-align: center; cursor: pointer;
  transition: all 0.2s;
}
.card:hover { border-color: #0078d4; box-shadow: 0 8px 24px rgba(0,120,212,0.12); transform: translateY(-2px); }
.card-icon { font-size: 40px; margin-bottom: 16px; }
.card h2   { font-size: 1.2rem; color: #1a1a2e; margin-bottom: 8px; }
.card p    { color: #666; font-size: 14px; }
</style>