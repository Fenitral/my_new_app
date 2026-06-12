<template>
  <div class="login-page">
    <!-- Fond animé -->
    <div class="bg-grid"></div>

    <div class="login-card">
      <div class="logo-zone">
        <div class="logo-icon">G</div>
        <h1 class="app-title">GLPI <span>Portal</span></h1>
        <p class="app-sub">Connectez-vous à votre espace</p>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">

        <div class="field" :class="{ 'has-error': errors.login }">
          <label for="login">Identifiant</label>
          <div class="input-wrap">
            <span class="icon">👤</span>
            <input
              id="login"
              v-model="form.login"
              type="text"
              placeholder="ex : glpi"
              autocomplete="username"
              @input="clearError('login')"
            />
          </div>
          <span class="field-error" v-if="errors.login">{{ errors.login }}</span>
        </div>

        <div class="field" :class="{ 'has-error': errors.password }">
          <label for="password">Mot de passe</label>
          <div class="input-wrap">
            <span class="icon">🔒</span>
            <input
              id="password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="••••••••"
              autocomplete="current-password"
              @input="clearError('password')"
            />
            <button type="button" class="toggle-pw" @click="showPassword = !showPassword">
              {{ showPassword ? '🙈' : '👁️' }}
            </button>
          </div>
          <span class="field-error" v-if="errors.password">{{ errors.password }}</span>
        </div>

        <!-- Erreur globale API -->
        <div class="api-error" v-if="apiError">
          <span>⚠️</span> {{ apiError }}
        </div>

        <button type="submit" class="btn-login" :class="{ loading }" :disabled="loading">
          <span v-if="!loading">Valider →</span>
          <span v-else class="spinner"></span>
        </button>

      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { initSession } from '@/services/glpiService'

const router = useRouter()

const form = reactive({ login: '', password: '' })
const errors = reactive({ login: '', password: '' })
const apiError = ref(null)
const loading = ref(false)
const showPassword = ref(false)

function clearError(field) {
  errors[field] = ''
  apiError.value = null
}

function validate() {
  let ok = true
  if (!form.login.trim()) {
    errors.login = "L'identifiant est requis."
    ok = false
  }
  if (!form.password.trim()) {
    errors.password = "Le mot de passe est requis."
    ok = false
  }
  return ok
}

// async function handleLogin() {
//   if (!validate()) return
//   loading.value = true
//   apiError.value = null
//   try {
//     const token = await initSession(form.login, form.password)
//     // On sauvegarde le token pour les autres pages
//     sessionStorage.setItem('glpi_token', token)
//     sessionStorage.setItem('glpi_login', form.login)
//     // Redirection vers la page des users
//     router.push('/glpi')
//   } catch (err) {
//     apiError.value = 'Identifiant ou mot de passe incorrect.'
//   } finally {
//     loading.value = false
//   }
// }

async function handleLogin() {
  if (!validate()) return
  loading.value  = true
  apiError.value = null
  try {
    const token = await initSession(form.login, form.password)
    sessionStorage.setItem('glpi_token', token)
    sessionStorage.setItem('glpi_login', form.login)
    
    // ✅ Pas de getMyProfile pour l'instant — on redirige directement vers FO
    router.push('/fo/tickets')

    // Dans handleLogin(), après avoir sauvegardé le token :
    const profileData = await getMyProfile()
    const isAdmin = profileData.myprofiles?.some(p =>
    ['Super-Admin', 'Admin', 'Technician'].includes(p.name)
    )
    sessionStorage.setItem('glpi_is_admin', isAdmin)
    router.push(isAdmin ? '/bo/dashboard' : '/fo/tickets')

  } catch (err) {
    apiError.value = 'Identifiant ou mot de passe incorrect.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;800&family=DM+Sans:wght@400;500&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0d0f1a;
  position: relative;
  overflow: hidden;
  font-family: 'DM Sans', sans-serif;
}

/* Grille animée en fond */
.bg-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(0,120,255,0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,120,255,0.07) 1px, transparent 1px);
  background-size: 40px 40px;
  animation: gridMove 8s linear infinite;
}
@keyframes gridMove {
  0%   { transform: translateY(0); }
  100% { transform: translateY(40px); }
}

.login-card {
  position: relative;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 20px;
  padding: 48px 40px;
  width: 100%;
  max-width: 420px;
  backdrop-filter: blur(12px);
  box-shadow: 0 0 80px rgba(0,120,255,0.15);
  animation: fadeUp 0.5s ease both;
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

.logo-zone { text-align: center; margin-bottom: 36px; }
.logo-icon {
  display: inline-flex; align-items: center; justify-content: center;
  width: 56px; height: 56px; border-radius: 16px;
  background: linear-gradient(135deg, #0078d4, #00c6ff);
  font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 800;
  color: #fff; margin-bottom: 14px;
  box-shadow: 0 4px 24px rgba(0,120,255,0.4);
}
.app-title {
  font-family: 'Syne', sans-serif; font-size: 1.8rem;
  color: #fff; font-weight: 800; letter-spacing: -0.5px;
}
.app-title span { color: #00aaff; }
.app-sub { color: rgba(255,255,255,0.45); font-size: 0.9rem; margin-top: 4px; }

.login-form { display: flex; flex-direction: column; gap: 20px; }

.field { display: flex; flex-direction: column; gap: 6px; }
label { font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.7); letter-spacing: 0.3px; }

.input-wrap {
  display: flex; align-items: center;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 10px; padding: 0 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.input-wrap:focus-within {
  border-color: #0078d4;
  box-shadow: 0 0 0 3px rgba(0,120,212,0.2);
}
.has-error .input-wrap { border-color: #ff4d4d; }

.icon { font-size: 16px; margin-right: 10px; opacity: 0.6; }

input {
  flex: 1; background: transparent; border: none; outline: none;
  color: #fff; font-family: 'DM Sans', sans-serif; font-size: 15px;
  padding: 13px 0;
}
input::placeholder { color: rgba(255,255,255,0.25); }

.toggle-pw {
  background: none; border: none; cursor: pointer;
  font-size: 16px; padding: 0; opacity: 0.6; transition: opacity 0.2s;
}
.toggle-pw:hover { opacity: 1; }

.field-error { font-size: 12px; color: #ff6b6b; padding-left: 2px; }

.api-error {
  display: flex; align-items: center; gap: 8px;
  background: rgba(255, 77, 77, 0.12);
  border: 1px solid rgba(255, 77, 77, 0.3);
  border-radius: 10px; padding: 12px 16px;
  color: #ff8080; font-size: 14px;
  animation: shake 0.3s ease;
}
@keyframes shake {
  0%,100% { transform: translateX(0); }
  25%      { transform: translateX(-6px); }
  75%      { transform: translateX(6px); }
}

.btn-login {
  margin-top: 4px; padding: 14px;
  background: linear-gradient(135deg, #0078d4, #00aaff);
  color: #fff; font-family: 'Syne', sans-serif;
  font-size: 16px; font-weight: 600;
  border: none; border-radius: 10px; cursor: pointer;
  transition: opacity 0.2s, transform 0.1s;
  display: flex; align-items: center; justify-content: center;
  min-height: 50px;
}
.btn-login:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
.btn-login:disabled { opacity: 0.5; cursor: not-allowed; }

.spinner {
  width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff; border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>