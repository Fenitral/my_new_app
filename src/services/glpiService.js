const GLPI_URL  = '/api.php/v1/'
const APP_TOKEN = 'qwBIfa5SvmD5evWlhQmiDpsrSyvAUj8LmuXgN7X2'
// ──────────────────────────────────────────
// 🔐 Initialiser une session GLPI (Authentification)
// ──────────────────────────────────────────
// export async function initSession(login, password) {
//   // GLPI demande une authentification Basic (Auth au format Base64)
//   const credential = btoa(`${login}:${password}`)
//   const response = await fetch(`${GLPI_URL}initSession`, {
//     method: 'GET',
//     headers: {
//       'Content-Type': 'application/json',
//       'App-Token': APP_TOKEN,
//       'Authorization': `Basic ${credential}`
//     }
//   })
//   if (!response.ok) {
//     throw new Error(`Échec d'initialisation de session GLPI : ${response.status}`)
//   }
//   const data = await response.json()
//   // L'API GLPI renvoie un objet contenant le session_token
//   return data.session_token 
// }

// ──────────────────────────────────────────
export async function initSession(login, password) {
  const credentials = btoa(`${login}:${password}`)
  const response = await fetch(`${GLPI_URL}initSession`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${credentials}`,
      'App-Token': APP_TOKEN,
    },
  })
  if (!response.ok) throw new Error(`initSession échouée : ${response.status}`)
  const data = await response.json()
  return data.session_token
}
// ──────────────────────────────────────────
// 💡 CONCEPT : fonction utilitaire interne
// Elle renouvelle le token si besoin
// ──────────────────────────────────────────
async function fetchWithSession(url, options = {}) {
  const sessionToken = sessionStorage.getItem('glpi_token')

  const headers = {
    'Content-Type': 'application/json',
    'App-Token': APP_TOKEN,
    'Session-Token': sessionToken,
    ...options.headers,
  }

  let response = await fetch(url, { ...options, headers })

  // 💡 Si 400 → token expiré → on renouvelle et on réessaie
  if (response.status === 400 || response.status === 401) {
    console.warn('Token expiré, renouvellement...')
    const login    = sessionStorage.getItem('glpi_login') ?? 'glpi'
    const newToken = await initSession(login, 'glpi')
    sessionStorage.setItem('glpi_token', newToken)

    // On réessaie avec le nouveau token
    response = await fetch(url, {
      ...options,
      headers: { ...headers, 'Session-Token': newToken }
    })
  }

  return response
}



export async function getMyProfile() {
  const sessionToken = sessionStorage.getItem('glpi_token')
  const response = await fetch(`${GLPI_URL}getMyProfiles`, {
    headers: { 'App-Token': APP_TOKEN, 'Session-Token': sessionToken }
  })
  if (!response.ok) throw new Error(`Erreur profil : ${response.status}`)
  return await response.json()
}

// ── Tickets ───────────────────────────────
export async function getMyTickets() {
  // 💡 On utilise fetchWithSession au lieu de fetch directement
  const response = await fetchWithSession(
    `${GLPI_URL}Ticket?range=0-49&sort=id&order=DESC`
  )
  if (!response.ok) throw new Error(`Erreur tickets : ${response.status}`)
  return await response.json()
}

export async function createTicket(data) {
  const response = await fetchWithSession(`${GLPI_URL}Ticket`, {
    method: 'POST',
    body: JSON.stringify({
      input: {
        name:    data.name,
        content: data.content,
        type:    parseInt(data.type),
        urgency: parseInt(data.urgency),
      }
    })
  })
  if (!response.ok) throw new Error(`Erreur création ticket : ${response.status}`)
  return await response.json()
}

export async function getUsers() {
  const response = await fetchWithSession(
    `${GLPI_URL}User?range=0-29&sort=name&order=ASC`
  )
  if (!response.ok) throw new Error(`Erreur users : ${response.status}`)
  return await response.json()
}

// ─────────────────────────────────────────────
// Supprimer UN ticket dans GLPI
// ─────────────────────────────────────────────
export async function deleteTicket(id) {
  return await callAPI(`Ticket/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' }
  })
}

// ─────────────────────────────────────────────
// Supprimer UN computer dans GLPI
// ─────────────────────────────────────────────
export async function deleteComputer(id) {
  return await callAPI(`Computer/${id}`, {
    method: 'DELETE',
  })
}

// ─────────────────────────────────────────────
// Supprimer UN monitor dans GLPI
// ─────────────────────────────────────────────
export async function deleteMonitor(id) {
  return await callAPI(`Monitor/${id}`, {
    method: 'DELETE',
  })
}

// ─────────────────────────────────────────────
// Réinitialisation complète GLPI
// Supprime tous les tickets + assets importés
// ─────────────────────────────────────────────
export async function resetGlpiData(onProgress) {
  const results = {
    tickets: { deleted: 0, errors: 0 },
    computers: { deleted: 0, errors: 0 },
    monitors: { deleted: 0, errors: 0 }
  }

  // 1. Récupérer et supprimer tous les tickets
  try {
    if (onProgress) onProgress('tickets', 'running', 'Récupération des tickets...')
    
    // 💡 CORRECTION : Utilisation de fetchWithSession à la place de callAPI
    const response = await fetchWithSession(`${GLPI_URL}Ticket?range=0-9999`)
    if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`)
    const tickets = await response.json()
    
    const arr = Array.isArray(tickets) ? tickets : []
    console.log(`🗑️ ${arr.length} tickets à supprimer...`)

    let current = 0
    for (const ticket of arr) {
      current++
      try {
        if (onProgress) onProgress('tickets', 'running', `Suppression ${current}/${arr.length}`)
        await deleteTicket(ticket.id)
        results.tickets.deleted++
      } catch (e) {
        results.tickets.errors++
        console.warn(`Ticket ${ticket.id} non supprimé:`, e.message)
      }
    }
    if (onProgress) onProgress('tickets', 'done', `${results.tickets.deleted} supprimés`)
  } catch (e) {
    if (onProgress) onProgress('tickets', 'error', e.message)
    console.error('Erreur récupération tickets:', e)
  }

  // 2. Récupérer et supprimer tous les computers
  try {
    if (onProgress) onProgress('computers', 'running', 'Récupération des ordinateurs...')
    
    // 💡 CORRECTION : Utilisation de fetchWithSession
    const response = await fetchWithSession(`${GLPI_URL}Computer?range=0-9999`)
    if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`)
    const computers = await response.json()
    
    const arr = Array.isArray(computers) ? computers : []
    console.log(`🗑️ ${arr.length} computers à supprimer...`)

    let current = 0
    for (const computer of arr) {
      current++
      try {
        if (onProgress) onProgress('computers', 'running', `Suppression ${current}/${arr.length}`)
        await deleteComputer(computer.id)
        results.computers.deleted++
      } catch (e) {
        results.computers.errors++
        console.warn(`Computer ${computer.id} non supprimé:`, e.message)
      }
    }
    if (onProgress) onProgress('computers', 'done', `${results.computers.deleted} supprimés`)
  } catch (e) {
    if (onProgress) onProgress('computers', 'error', e.message)
    console.error('Erreur récupération computers:', e)
  }

  // 3. Récupérer et supprimer tous les monitors
  try {
    if (onProgress) onProgress('monitors', 'running', 'Récupération des moniteurs...')
    
    // 💡 CORRECTION : Utilisation de fetchWithSession
    const response = await fetchWithSession(`${GLPI_URL}Monitor?range=0-9999`)
    if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`)
    const monitors = await response.json()
    
    const arr = Array.isArray(monitors) ? monitors : []
    console.log(`🗑️ ${arr.length} monitors à supprimer...`)

    let current = 0
    for (const monitor of arr) {
      current++
      try {
        if (onProgress) onProgress('monitors', 'running', `Suppression ${current}/${arr.length}`)
        await deleteMonitor(monitor.id)
        results.monitors.deleted++
      } catch (e) {
        results.monitors.errors++
        console.warn(`Monitor ${monitor.id} non supprimé:`, e.message)
      }
    }
    if (onProgress) onProgress('monitors', 'done', `${results.monitors.deleted} supprimés`)
  } catch (e) {
    if (onProgress) onProgress('monitors', 'error', e.message)
    console.error('Erreur récupération monitors:', e)
  }

  return results
}
export async function createComputer(data) {
  const response = await fetchWithSession(`${GLPI_URL}Computer`, {
    method: 'POST',
    body: JSON.stringify({
      input: {
        name: data.name
      }
    })
  })

  if (!response.ok)
    throw new Error(`Erreur création computer : ${response.status}`)

  return await response.json()
}

export async function createMonitor(data) {
  const response = await fetchWithSession(`${GLPI_URL}Monitor`, {
    method: 'POST',
    body: JSON.stringify({
      input: {
        name: data.name
      }
    })
  })

  if (!response.ok)
    throw new Error(`Erreur création monitor : ${response.status}`)

  return await response.json()
}