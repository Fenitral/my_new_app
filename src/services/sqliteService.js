// 💡 CONCEPT : sql.js = SQLite qui tourne dans le navigateur
import initSqlJs from 'sql.js'
import JSZip from 'jszip'

let db = null  // instance de la base SQLite

// ─────────────────────────────────────────
// Initialiser ou charger la base SQLite
// ─────────────────────────────────────────
export async function getDb() {
  if (db) return db  // déjà initialisée

  const SQL = await initSqlJs({
    locateFile: file => `/${file}`
  })

  const saved = localStorage.getItem('glpi_sqlite')
  if (saved) {
    const arr = Uint8Array.from(JSON.parse(saved))
    db = new SQL.Database(arr)
    console.log('✅ SQLite chargée depuis localStorage')
  } else {
    db = new SQL.Database()
    console.log('✅ SQLite nouvelle base créée')
    createTables()
  }
  return db
}

// ─────────────────────────────────────────
// Créer les 3 tables
// ─────────────────────────────────────────
function createTables() {
  db.run(`
    CREATE TABLE IF NOT EXISTS assets (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      name             TEXT,
      status           TEXT,
      location         TEXT,
      manufacturer     TEXT,
      item_type        TEXT,
      model            TEXT,
      inventory_number TEXT UNIQUE,
      user_assigned    TEXT,
      image_base64     TEXT,   
      image_type       TEXT    
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS tickets (
      id          INTEGER PRIMARY KEY,
      ref_ticket  INTEGER,
      date        TEXT,
      heure       TEXT,
      type        TEXT,
      titre       TEXT,
      description TEXT,
      status      TEXT,
      priority    TEXT,
      items       TEXT,
      custom_cost REAL DEFAULT 0
    );
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS ticket_costs (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      num_ticket       INTEGER,
      duration_second  INTEGER,
      time_cost        REAL,
      fixed_cost       REAL
    );
  `)

  saveDb()
  console.log('✅ Tables créées')
}

// ─────────────────────────────────────────
// Sauvegarder dans localStorage
// ─────────────────────────────────────────
export function saveDb() {
  if (!db) return
  const data = db.export()
  localStorage.setItem('glpi_sqlite', JSON.stringify(Array.from(data)))
}

// ─────────────────────────────────────────
// Réinitialiser toute la base
// ─────────────────────────────────────────
export async function resetDb() {
  localStorage.removeItem('glpi_sqlite')
  db = null
  await getDb()
  console.log('🗑️ Base réinitialisée')
}

// ─────────────────────────────────────────
// Import Feuille 1 — Assets
// ─────────────────────────────────────────
export async function importAssets(rows) {
  const database = await getDb()
  let count = 0

  for (const row of rows) {
    try {
      database.run(`
        INSERT OR REPLACE INTO assets
          (name, status, location, manufacturer, item_type, model, inventory_number, user_assigned)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        row['Name']             ?? row['Namle'] ?? '',
        row['Status']           ?? '',
        row['Location']         ?? '',
        row['Manufacturer']     ?? '',
        row['Item_Type']        ?? '',
        row['Model']            ?? '',
        row['Inventory_Number'] ?? '',
        row['User']             ?? '',
      ])
      count++
    } catch (e) {
      console.warn('Ligne ignorée :', row, e.message)
    }
  }

  saveDb()
  return count
}

// ─────────────────────────────────────────
// Import Feuille 3 — Coûts tickets
// ─────────────────────────────────────────
export async function importTicketCosts(rows) {
  const database = await getDb()
  let count = 0

  for (const row of rows) {
    try {
      database.run(`
        INSERT INTO ticket_costs
          (num_ticket, duration_second, time_cost, fixed_cost)
        VALUES (?, ?, ?, ?)
      `, [
        parseInt(row['Num_Ticket'])      ?? 0,
        parseInt(row['Duration_second']) ?? 0,
        parseFloat(row['Time_Cost'])     ?? 0,
        parseFloat(row['Fixed_Cost'])    ?? 0,
      ])
      count++
    } catch (e) {
      console.warn('Ligne ignorée :', row, e.message)
    }
  }

  saveDb()
  return count
}

// ─────────────────────────────────────────
// Lecture des données
// ─────────────────────────────────────────
export async function getAllAssets() {
  const database = await getDb()
  const result = database.exec('SELECT * FROM assets ORDER BY name')
  if (!result.length) return []
  const { columns, values } = result[0]
  return values.map(row =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  )
}

export async function getAllTickets() {
  const database = await getDb()
  const result = database.exec('SELECT * FROM tickets ORDER BY ref_ticket')
  if (!result.length) return []
  const { columns, values } = result[0]
  return values.map(row =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  )
}

// ─────────────────────────────────────────
// Statistiques (CORRIGÉES)
// ─────────────────────────────────────────
export async function getStats() {
  const database = await getDb()

  let assetTotal    = 0
  let assetByType   = {}
  let assetByStatus = {}

  try {
    const r1 = database.exec('SELECT COUNT(*) FROM assets')
    assetTotal = Number(r1[0]?.values[0][0] ?? 0)

    const r2 = database.exec('SELECT item_type, COUNT(*) FROM assets GROUP BY item_type')
    if (r2.length) {
      for (const [key, val] of r2[0].values) {
        if (key) assetByType[String(key)] = Number(val)
      }
    }

    const r3 = database.exec('SELECT status, COUNT(*) FROM assets GROUP BY status')
    if (r3.length) {
      for (const [key, val] of r3[0].values) {
        if (key) assetByStatus[String(key)] = Number(val)
      }
    }
  } catch (e) {
    console.warn('Assets stats:', e.message)
  }

  let ticketTotal  = 0
  let ticketByType = {}

  let countNew        = 0
  let countInProgress = 0
  let countClosed     = 0

  try {
    const r4 = database.exec('SELECT COUNT(*) FROM tickets')
    ticketTotal = Number(r4[0]?.values[0][0] ?? 0)

    const r5 = database.exec('SELECT type, COUNT(*) FROM tickets GROUP BY type')
    if (r5.length) {
      for (const [key, val] of r5[0].values) {
        if (key) ticketByType[String(key)] = Number(val)
      }
    }

    const r6 = database.exec('SELECT status FROM tickets')
    if (r6.length && r6[0].values.length) {
      for (const row of r6[0].values) {
        const mapped = mapGlpiStatusToKanban(String(row[0] ?? 'New'))
        if (mapped === 'New')        countNew++
        if (mapped === 'InProgress') countInProgress++
        if (mapped === 'Closed')     countClosed++
      }
    }
  } catch (e) {
    console.warn('Tickets stats:', e.message)
  }

  return {
    assets: {
      total:    assetTotal,
      byType:   assetByType,
      byStatus: assetByStatus,
    },
    tickets: {
      total:    ticketTotal,
      byType:   ticketByType,
      // 🛠️ CORRECTION : Utilisation uniforme de 'InProgress' sans espace pour correspondre aux fonctions de mapping
      byStatus: {
        'New':        countNew,
        'InProgress': countInProgress,
        'Closed':     countClosed,
      },
      new:        countNew,
      inProgress: countInProgress,
      closed:     countClosed,
    }
  }
}

// ─────────────────────────────────────────
// Créer un nouveau ticket
// ─────────────────────────────────────────
export async function createTicket(ticketData) {
  const database = await getDb()
  
  const maxRef = database.exec('SELECT MAX(ref_ticket) as max_ref FROM tickets')
  const nextRef = (maxRef[0]?.values[0][0] ?? 0) + 1

  const date = new Date().toISOString().split('T')[0]
  const heure = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

  // Sécuriser le statut à la création pour qu'il passe bien par le mapper
  const verifiedStatus = mapGlpiStatusToKanban(ticketData.status || 'New')

  database.run(`
    INSERT INTO tickets
      (ref_ticket, date, heure, type, titre, description, status, priority, items)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    nextRef,
    date,
    heure,
    ticketData.type || '',
    ticketData.titre || '',
    ticketData.description || '',
    verifiedStatus,
    ticketData.priority || '',
    ticketData.items || '[]'
  ])

  saveDb()
  return { id: nextRef, ...ticketData, status: verifiedStatus, date, heure }
}

// ─────────────────────────────────────────────
// Config Kanban — couleurs et noms des colonnes
// ─────────────────────────────────────────────
export async function getKanbanConfig() {
  const database = await getDb()

  database.run(`
    CREATE TABLE IF NOT EXISTS kanban_config (
      key   TEXT PRIMARY KEY,
      value TEXT
    )
  `)

  const result = database.exec('SELECT key, value FROM kanban_config')

  const defaults = {
    col1_name:  'Nouveau',
    col2_name:  'In Progress',
    col3_name:  'Terminé',
    col1_color: '#3b82f6',
    col2_color: '#f59e0b',
    col3_color: '#10b981',
  }

  if (!result.length) return defaults

  const saved = Object.fromEntries(result[0].values)
  return { ...defaults, ...saved }
}

export async function saveKanbanConfig(config) {
  const database = await getDb()
  database.run(`CREATE TABLE IF NOT EXISTS kanban_config (key TEXT PRIMARY KEY, value TEXT)`)

  for (const [key, value] of Object.entries(config)) {
    database.run(
      'INSERT OR REPLACE INTO kanban_config (key, value) VALUES (?, ?)',
      [key, value]
    )
  }
  saveDb()
}

// ─────────────────────────────────────────────
// 2. MODIFICATION DE LA FONCTION DE MISE À JOUR (DRAG & DROP)
// On ajoute le paramètre optionnel customCost
export async function updateTicketStatus(id, newStatus, comment = '', customCost = 0) {
  const database = await getDb()
  const kanbanStatus = mapGlpiStatusToKanban(newStatus)

  if (kanbanStatus === 'Closed') {
    database.run(
      'UPDATE tickets SET status = ?, custom_cost = ? WHERE id = ?',
      [kanbanStatus, parseFloat(customCost) || 0, id]
    )
  } else {
    database.run(
      'UPDATE tickets SET status = ? WHERE id = ?',
      [kanbanStatus, id]
    )
  }

  console.log(`✅ Ticket ${id} → ${kanbanStatus} | Coût saisi: ${customCost} | Commentaire: ${comment}`)
  saveDb()
}
// ─────────────────────────────────────────────
// Exporter la base en fichier .db
// ─────────────────────────────────────────────
export async function exportDb() {
  const database = await getDb()
  const data     = database.export()
  const blob     = new Blob([data], { type: 'application/octet-stream' })
  const url      = URL.createObjectURL(blob)
  const a        = document.createElement('a')
  a.href         = url
  a.download     = 'glpi_local.db'
  a.click()
  URL.revokeObjectURL(url)
  console.log('✅ Base exportée : glpi_local.db')
}

// ─────────────────────────────────────────────
// Import ZIP Images Assets
// ─────────────────────────────────────────────
export async function importImages(zipFile) {
  const database = await getDb()
  const results  = { linked: 0, skipped: 0, files: [] }

  try {
    database.run('ALTER TABLE assets ADD COLUMN image_base64 TEXT')
  } catch (e) {}
  try {
    database.run('ALTER TABLE assets ADD COLUMN image_type TEXT')
  } catch (e) {}

  const zip = await JSZip.loadAsync(zipFile)

  for (const [filename, fileObj] of Object.entries(zip.files)) {
    if (fileObj.dir || filename.includes('__MACOSX') || filename.startsWith('.')) {
      continue
    }

    const baseName  = filename.split('/').pop()
    const nameNoExt = baseName.replace(/\.[^.]+$/, '')
    const extension = baseName.split('.').pop().toLowerCase()

    if (!['png','jpg','jpeg','gif','webp','bmp'].includes(extension)) continue

    const check = database.exec(
      `SELECT id FROM assets WHERE name = ? LIMIT 1`,
      [nameNoExt]
    )

    if (!check.length || !check[0].values.length) {
      results.skipped++
      results.files.push({ name: baseName, status: 'ignored' })
      continue
    }

    const base64 = await fileObj.async('base64')

    database.run(
      `UPDATE assets SET image_base64 = ?, image_type = ? WHERE name = ?`,
      [base64, extension, nameNoExt]
    )

    results.linked++
    results.files.push({ name: baseName, status: 'linked', asset: nameNoExt })
  }

  saveDb()
  return results
}

export function getAssetImageSrc(asset) {
  if (!asset?.image_base64) return null
  const type = asset.image_type ?? 'png'
  return `data:image/${type};base64,${asset.image_base64}`
}

// ─────────────────────────────────────────────
// Mapper de statut (Uniformisé)
// ─────────────────────────────────────────────
export function mapGlpiStatusToKanban(status) {
  const s = String(status ?? 'New').toLowerCase().trim()

  // 1. Gestion des statuts numériques GLPI
  if (s === '1') return 'New'
  if (s === '2' || s === '3' || s === '4') return 'InProgress'
  if (s === '5' || s === '6') return 'Closed'

  // 2. Gestion des statuts texte (en vérifiant ce que la chaîne CONTIENT)
  if (s.includes('new') || s.includes('nouveau') || s.includes('vaovao')) {
    return 'New'
  }
  
  // 💡 ICI : Cela va attraper "in progress", "in progress (assigned)", "en cours", etc.
  if (
    s.includes('progress') || 
    s.includes('assigned') || 
    s.includes('planned') || 
    s.includes('waiting') || 
    s.includes('en cours') || 
    s.includes('efa manao')
  ) {
    return 'InProgress'
  }

  if (
    s.includes('solved') || 
    s.includes('closed') || 
    s.includes('résolu') || 
    s.includes('clos') || 
    s.includes('fermé') || 
    s.includes('terminé') || 
    s.includes('vita')
  ) {
    return 'Closed'
  }

  // Statut par défaut si rien ne correspond
  return 'New'
}
// ─────────────────────────────────────────────
// Import Feuille 2 — Tickets
// ─────────────────────────────────────────────
export async function importTickets(rows) {
  const database = await getDb()
  let count = 0

  for (const row of rows) {
    try {
      const rawStatus    = row['Status'] ?? row['status'] ?? 'New'
      const kanbanStatus = mapGlpiStatusToKanban(rawStatus)

      database.run(`
        INSERT OR REPLACE INTO tickets
          (ref_ticket, date, heure, type, titre, description, status, priority, items)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        parseInt(row['Ref_Ticket']) || 0,
        row['Date']        ?? '',
        row['Heure']       ?? '',
        row['Type']        ?? '',
        row['Titre']       ?? '',
        row['Description'] ?? '',
        kanbanStatus,                        
        row['Priority']    ?? '',
        row['Items']       ?? '[]',
      ])
      count++
    } catch (e) {
      console.warn('Ligne ignorée :', row, e.message)
    }
  }

  saveDb()
  return count
}

// ─────────────────────────────────────────────
// DEBUG CONSOLE
// ─────────────────────────────────────────────
export async function debugDb() {
  const database = await getDb()
  console.group('🗄️ SQLite — contenu de la base')
  const tables = database.exec("SELECT name FROM sqlite_master WHERE type='table'")
  const tableNames = tables[0]?.values?.map(r => r[0]) ?? []
  
  for (const table of tableNames) {
    const result = database.exec(`SELECT * FROM ${table} LIMIT 10`)
    if (result.length) {
      console.group(`📊 Table : ${table}`)
      console.table(
        result[0].values.map(row =>
          Object.fromEntries(result[0].columns.map((col, i) => [col, row[i]]))
        )
      )
      console.groupEnd()
    }
  }
  console.groupEnd()
}

// 3. NOUVELLE FONCTION DE CALCUL POUR LA PAGE "affiche_costs"
export async function getEquipmentCostsReport() {
  const database = await getDb()

  // 1. Récupérer tous les tickets avec leurs coûts d'importation associés
  // Un ticket peut avoir plusieurs lignes de coûts dans ticket_costs, on fait la somme
  const ticketsResult = database.exec(`
    SELECT 
      t.ref_ticket, 
      t.items, 
      t.custom_cost,
      COALESCE(SUM(tc.time_cost + tc.fixed_cost), 0) as imported_cost
    FROM tickets t
    LEFT JOIN ticket_costs tc ON t.ref_ticket = tc.num_ticket
    GROUP BY t.ref_ticket
  `)

  // 2. Récupérer le dictionnaire de correspondance des assets pour avoir leur Item_Type
  const assetsResult = database.exec("SELECT name, item_type FROM assets")
  const assetTypeMap = {} // Exemple: { "EQP-001": "Computer", "EQP-002": "Monitor" }
  
  if (assetsResult.length) {
    for (const [name, item_type] of assetsResult[0].values) {
      if (name) assetTypeMap[String(name).trim()] = item_type || 'Unknown'
    }
  }

  // Initialisation de notre tableau de regroupement par Item_Type
  // Structure ciblée : { "Computer": { cout1: 0, super_cost: 0 }, ... }
  const reportGrouped = {}

  if (ticketsResult.length && ticketsResult[0].values.length) {
    for (const row of ticketsResult[0].values) {
      const refTicket   = row[0]
      const itemsRaw    = row[1] || '[]'
      const customCost  = parseFloat(row[2] || 0)     // coût boîte de dialogue
      const importedCost= parseFloat(row[3] || 0)     // cout1 (somme time_cost + fixed_cost)

      // parser les équipements du ticket
      let itemsList = []
      try {
        // Nettoyage au cas où les guillemets du CSV soient doublés
        const cleanJson = itemsRaw.replace(/""/g, '"')
        itemsList = JSON.parse(cleanJson)
      } catch (e) {
        itemsList = []
      }

      if (!Array.isArray(itemsList)) itemsList = []
      
      const nbAssets = itemsList.length

      // S'il y a des équipements dans le ticket, on divise et on distribue le coût
      if (nbAssets > 0) {
        const shareImported = importedCost / nbAssets
        const shareCustom   = customCost / nbAssets

        for (const assetName of itemsList) {
          const type = assetTypeMap[String(assetName).trim()] || 'Unknown'

          if (!reportGrouped[type]) {
            reportGrouped[type] = { cout1: 0, super_cost: 0 }
          }

          reportGrouped[type].cout1 += shareImported
          reportGrouped[type].super_cost += shareCustom
        }
      }
    }
  }

  // Convertir l'objet en tableau pour un affichage facile sous forme de liste/tableau
  return Object.entries(reportGrouped).map(([item, values]) => ({
    item,
    cout1: Math.round(values.cout1 * 100) / 100,            // Arrondi à 2 décimales
    super_cost: Math.round(values.super_cost * 100) / 100,  // Arrondi à 2 décimales
    total: Math.round((values.cout1 + values.super_cost) * 100) / 100
  }))
}