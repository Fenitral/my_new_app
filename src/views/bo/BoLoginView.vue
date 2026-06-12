<template>
  <div class="bo-login-page">
    <div class="bo-login-card">

      <div class="logo-zone">
        <div class="logo-icon">⚙️</div>
        <h1>Back-office <span>Admin</span></h1>
        <p>Accès réservé aux administrateurs</p>
      </div>

      <form @submit.prevent="handleLogin">

        <div class="field">
          <label>Code d'accès</label>
          <div class="input-wrap">
            <span class="icon">🔑</span>
            <input
              v-model="code"
              :type="showCode ? 'text' : 'password'"
              placeholder="Entrez le code d'accès"
              autocomplete="off"
            />
            <button type="button" @click="showCode = !showCode" class="toggle-btn">
              {{ showCode ? '🙈' : '👁️' }}
            </button>
          </div>
        </div>

        <!-- Message d'erreur -->
        <div class="error-box" v-if="error">
          ⚠️ {{ error }}
        </div>

        <button type="submit" class="btn-login" :disabled="loading">
          <span v-if="!loading">Accéder au back-office →</span>
          <span v-else class="spinner"></span>
        </button>

      </form>

      <p class="hint">💡 Code par défaut : <strong>BO2026</strong></p>
    </div>
  </div>
</template>

<script setup>
// ==============================
// 💡 CONCEPT : imports VueJS
// - ref() crée une variable réactive
// - useRouter() permet de naviguer entre les pages
// ==============================
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { initSession } from '@/services/glpiService'  // ← ajouter cet import

const router   = useRouter()

// ==============================
// 💡 CONCEPT : ref()
// Chaque fois que "code" change dans l'input,
// Vue met à jour automatiquement le DOM
// ==============================
const code     = ref('BO2026')   // pré-rempli par défaut
const showCode = ref(false)
const error    = ref(null)
const loading  = ref(false)

// Code secret — en vrai projet, ce serait dans un .env
const SECRET_CODE = 'BO2026'

// ==============================
// 💡 CONCEPT : fonction async
// handleLogin est appelée quand on clique sur Valider
// ==============================
function handleLogin() {
  error.value = null

  if (!code.value.trim()) {
    error.value = 'Veuillez entrer le code d\'accès.'
    return
  }

  if (code.value !== SECRET_CODE) {
    error.value = 'Code incorrect. Accès refusé.'
    return
  }

  // ✅ Code correct — on sauvegarde et on redirige
  sessionStorage.setItem('bo_access', 'true')
  router.push('/bo/dashboard')
}
</script>

<style scoped>
/* 💡 CONCEPT : "scoped" = ce CSS s'applique UNIQUEMENT
   à ce composant, pas aux autres */

* { box-sizing: border-box; margin: 0; padding: 0; }

.bo-login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0f1117;
  font-family: 'Segoe UI', sans-serif;
}

.bo-login-card {
  background: #1a1d27;
  border: 1px solid #2e3347;
  border-radius: 18px;
  padding: 48px 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 0 60px rgba(99,102,241,0.15);
  animation: fadeUp 0.4s ease both;
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

.logo-zone { text-align: center; margin-bottom: 32px; }
.logo-icon { font-size: 36px; margin-bottom: 12px; }
h1 { font-size: 1.5rem; color: #fff; font-weight: 700; }
h1 span { color: #818cf8; }
.logo-zone p { color: #6b7280; font-size: 13px; margin-top: 6px; }

.field { margin-bottom: 20px; }
label { display: block; font-size: 13px; font-weight: 600;
        color: #9ca3af; margin-bottom: 8px; }

.input-wrap {
  display: flex; align-items: center;
  background: #111827;
  border: 1px solid #374151;
  border-radius: 10px; padding: 0 14px;
  transition: border-color 0.2s;
}
.input-wrap:focus-within { border-color: #818cf8; box-shadow: 0 0 0 3px rgba(129,140,248,0.15); }

.icon { font-size: 16px; margin-right: 10px; opacity: 0.5; }

input {
  flex: 1; background: transparent; border: none; outline: none;
  color: #f9fafb; font-size: 15px; padding: 13px 0;
  font-family: inherit;
}
input::placeholder { color: #4b5563; }

.toggle-btn { background: none; border: none; cursor: pointer; font-size: 16px; opacity: 0.6; }
.toggle-btn:hover { opacity: 1; }

.error-box {
  background: rgba(239,68,68,0.1);
  border: 1px solid rgba(239,68,68,0.3);
  color: #f87171; border-radius: 8px;
  padding: 10px 14px; font-size: 13px;
  margin-bottom: 16px;
  animation: shake 0.3s ease;
}
@keyframes shake {
  0%,100% { transform: translateX(0); }
  25%      { transform: translateX(-5px); }
  75%      { transform: translateX(5px); }
}

.btn-login {
  width: 100%; padding: 14px;
  background: linear-gradient(135deg, #6366f1, #818cf8);
  color: #fff; border: none; border-radius: 10px;
  font-size: 15px; font-weight: 600; cursor: pointer;
  transition: opacity 0.2s, transform 0.1s;
  display: flex; align-items: center; justify-content: center;
  min-height: 50px;
}
.btn-login:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
.btn-login:disabled { opacity: 0.5; cursor: not-allowed; }

.hint {
  text-align: center; margin-top: 20px;
  font-size: 12px; color: #4b5563;
}
.hint strong { color: #818cf8; }

.spinner {
  width: 18px; height: 18px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff; border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>