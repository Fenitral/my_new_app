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
      custom_cost REAL DEFAULT NULL, -- 💡 NULL par défaut pour repérer les tickets jamais déplacés
      reopen_cost REAL DEFAULT 0,
      last_added_cost  REAL DEFAULT 0,
      mode_number      REAL DEFAULT 1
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

  // 🛠️ RECTIFICATION : Table historique alignée avec les colonnes de l'insertion
  db.run(`
    CREATE TABLE IF NOT EXISTS ticket_history (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      num_ticket   INTEGER,
      user_action  TEXT,
      old_status   TEXT,
      new_status   TEXT,
      date_action  TEXT,
      time_action  TEXT,
      comment      TEXT
    );
  `)

  // Sécurité si custom_cost n'existe pas sur une vieille session
  try { db.run('ALTER TABLE tickets ADD COLUMN custom_cost REAL DEFAULT 0') } catch(e){}
  try {db.run('ALTER TABLE tickets ADD COLUMN reopen_cost REAL DEFAULT 0')} catch (e) {}
  try { db.run('ALTER TABLE tickets ADD COLUMN last_added_cost REAL DEFAULT 0') } catch(e){}
  try { db.run('ALTER TABLE tickets ADD COLUMN mode_number REAL DEFAULT 1') } catch(e){}
  saveDb()
  console.log('✅ Toutes les tables (y compris ticket_history) ont été initialisées.')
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
export async function updateTicketStatus(id, newStatus, comment = '', price = 0) {
  const database = await getDb()
  const kanbanStatus = mapGlpiStatusToKanban(newStatus)

  let oldStatus = 'Unknown'
  const currentTicketResult = database.exec('SELECT status FROM tickets WHERE id = ?', [id])
  if (currentTicketResult.length && currentTicketResult[0].values.length) {
    oldStatus = currentTicketResult[0].values[0][0] || 'Unknown'
  }
  
  const montantSaisi = parseFloat(price) || 0

  if (kanbanStatus === 'Closed') {
    // 💡 Cumul sur le custom_cost et enregistrement du montant dans la mémoire tampon (last_added_cost)
    database.run(`
      UPDATE tickets 
      SET status = ?, 
          custom_cost = COALESCE(custom_cost, 0) + ?, 
          last_added_cost = ? 
      WHERE id = ?
    `, [kanbanStatus, montantSaisi, montantSaisi, id])
  } else {
    database.run('UPDATE tickets SET status = ? WHERE id = ?', [kanbanStatus, id])
  }
  
    const maintenant = new Date()
    const dateAction = maintenant.toLocaleDateString('fr-FR') // Format : "JJ/MM/AAAA"
    const timeAction = maintenant.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

    // const user_action = 'Utilisateur kanban' // Action par défaut pour le moment
// let oldStatus = 'Unknown'
    database.run(`
      INSERT INTO ticket_history
        (num_ticket, user_action, old_status, new_status, date_action, time_action, comment)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [id, oldStatus, kanbanStatus, dateAction, timeAction, comment])

  console.log(`✅ Ticket ${id} → ${kanbanStatus} | Coût saisi: ${price} | Commentaire: ${comment}`)
  saveDb()
}

// calcul derriere : % * last_cost
export async function CostPourcentageReopen(id, newStatus, comment = '', pourcentage = 0, actionType = 'reouverture',mode_number) {
  const database = await getDb()
  const kanbanStatus = mapGlpiStatusToKanban(newStatus)

  // 1. Récupérer les coûts cumulés actuels et la mémoire du dernier super_cost
  let oldStatus = 'Unknown'
  let customCostActuel = 0
  let reopenCostActuel = 0
  let derniereActionMontant = 0 // Représente le last_added_cost (le dernier super-cost saisi)
  let mode = 1
  const currentTicketResult = database.exec('SELECT status, custom_cost, reopen_cost, last_added_cost FROM tickets WHERE id = ?', [id])
  if (currentTicketResult.length && currentTicketResult[0].values.length) {
    oldStatus = currentTicketResult[0].values[0][0] || 'Unknown'
    customCostActuel = parseFloat(currentTicketResult[0].values[0][1]) || 0
    reopenCostActuel = parseFloat(currentTicketResult[0].values[0][2]) || 0
    derniereActionMontant = parseFloat(currentTicketResult[0].values[0][3]) || 0
  }

  let commentaireAction = comment

  if (actionType === 'annulation') {
    // ❌ ANNULATION : On annule UNIQUEMENT la dernière entrée du super-cost
    // Exemple : 145 Ar - 45 Ar = 100 Ar
    const nouveauCustomCost = Math.max(0, customCostActuel - derniereActionMontant)
    
    // On met à jour le custom_cost diminué. Le reopen_cost reste INTACT (reopenCostActuel)
    database.run(`
      UPDATE tickets 
      SET status = ?, 
          custom_cost = ?, 
          last_added_cost = 0 
      WHERE id = ?
    `, [kanbanStatus, nouveauCustomCost, id])
    
    commentaireAction = `[Annulation] Retrait du dernier coût de fermeture (${derniereActionMontant} Ar). Coût de réouverture préservé.`
  } 
  else {
    let partReopenCalculee = 1;
    // 📈 RE-OUVERTURE AU %AGE :
    // On applique le % sur la DERNIÈRE FERMETURE (derniereActionMontant = 100), ce qui donne 10.
    if(mode === 1){
      partReopenCalculee = (derniereActionMontant * parseFloat(pourcentage)) / 100
    }

    else if(mode === 2){
      let premier_cout = database.exec(
         `SELECT last_added_cost FROM tickets WHERE and id = ? LIMIT 1 `, [id],
      )
      partReopenCalculee = ((premier_cout * parseFloat(pourcentage)) / 100)
    }
    else if(mode === 3){
      let sum_cost = database.exec(
         `SELECT SUM(last_added_cost) FROM tickets where id = ?`, [id],
      )
      let nb_super_cost = database.exec(
         `SELECT SUM(last_added_cost) FROM tickets where id=? `, [id]
      )
      let cost_base = sum_cost / nb_super_cost;

      partReopenCalculee = ((cost_base * parseFloat(pourcentage)) / 100)
    }
    else{
      let cost_base = database.exec(
        `SELECT SUM(last_added_cost) FROM tickets where id = ?`, [id],
      )
      partReopenCalculee = ((cost_base * parseFloat(pourcentage)) / 100)
    }
    // On ADDITIONNE cette part au reopen_cost global existant (Ex: 0 + 10 = 10)
    const nouveauReopenCostTotal = reopenCostActuel + partReopenCalculee
    
    // On met à jour reopen_cost. Le custom_cost et le last_added_cost restent intacts !
    database.run(`
      UPDATE tickets 
      SET status = ?, 
          reopen_cost = ? 
      WHERE id = ?
    `, [kanbanStatus, nouveauReopenCostTotal, id])
    
    commentaireAction = `[Réouverture ${pourcentage}%] Ajout de +${partReopenCalculee} Ar au coût de réouverture`
  }

  // Historisation dans ticket_history
  const maintenant = new Date()
  const dateAction = maintenant.toLocaleDateString('fr-FR')
  const timeAction = maintenant.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  database.run(`
    INSERT INTO ticket_history (num_ticket, user_action, old_status, new_status, date_action, time_action, comment)
    VALUES (?, 'Utilisateur kanban', ?, ?, ?, ?, ?)
  `, [id, oldStatus, kanbanStatus, dateAction, timeAction, commentaireAction])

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
        (() => {
            let raw = String(row['Items'] ?? '[]').trim()
            // CSV encode les guillemets doubles en ""
            if (raw.startsWith('"') && raw.endsWith('"')) raw = raw.slice(1, -1)
            raw = raw.replace(/""/g, '"')
            try { JSON.parse(raw); return raw } catch { return '[]' }
          })(),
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

// ─────────────────────────────────────────────────────────────────
// 🛠️ Nouvelle fonction : Calcul et répartition des coûts par équipement
// ─────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────
// 🛠️ CORRECTION : Calcul et ventilation ligne par ligne par Ticket
// ─────────────────────────────────────────────────────────────────
export async function getEquipmentCostsReport() {
  const database = await getDb()
  
  // 1. Récupérer tous les tickets et faire la SOMME de leurs lignes de coûts importées
  const query = `
    SELECT 
      t.id as internal_id,
      t.ref_ticket,
      t.titre,
      t.items,
      t.custom_cost,
      t.reopen_cost, 
      t.status,   
      COALESCE(SUM(tc.time_cost + tc.fixed_cost), 0) as total_csv_cost
    FROM tickets t
    LEFT JOIN ticket_costs tc ON t.ref_ticket = tc.num_ticket
    GROUP BY t.id, t.ref_ticket
  `
  
  const result = database.exec(query)
  if (!result.length) return []
  
  const { columns, values } = result[0]
  const rawTickets = values.map(row =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  )

  const finalReportRows = []

  // 2. Parcourir chaque ticket pour calculer la répartition
  for (const ticket of rawTickets) {
    let equipmentList = []
    try {
      const cleanItems = (ticket.items || '[]').replace(/""/g, '"')
      equipmentList = JSON.parse(cleanItems)
    } catch (e) {
      if (ticket.items && ticket.items !== '[]') {
        equipmentList = String(ticket.items).split(',').map(s => s.trim())
      }
    }

    if (!Array.isArray(equipmentList)) equipmentList = []
    
    const nbEquipements = equipmentList.length > 0 ? equipmentList.length : 1

    // Division équitable par équipement
    const partCout1 = ticket.total_csv_cost / nbEquipements
    const partSuperCout = (ticket.custom_cost || 0) / nbEquipements
    const partReopenCout = (ticket.reopen_cost || 0) / nbEquipements 

    if (equipmentList.length === 0) {
      finalReportRows.push({
        id_unique: `${ticket.ref_ticket}-none`,
        ref_ticket: ticket.ref_ticket,
        item_name: 'Aucun équipement',
        cout1: partCout1 > 0 ? partCout1 : 0,
        super_cost: partSuperCout > 0 ? partSuperCout : 0,
        reopen_cost: partReopenCout,
        total: partCout1 + partSuperCout + partReopenCout // ✅ Réparé ici
      })
    } else {
      for (const assetName of equipmentList) {
        const cleanAssetName = String(assetName).replace(/["\[\]]/g, '').trim()
        finalReportRows.push({
          id_unique: `${ticket.ref_ticket}-${cleanAssetName}`, 
          ref_ticket: ticket.ref_ticket,
          item_name: cleanAssetName,
          cout1: partCout1 > 0 ? partCout1 : 0,
          super_cost: partSuperCout > 0 ? partSuperCout : 0,
          reopen_cost: partReopenCout,
          total: partCout1 + partSuperCout + partReopenCout // ✅ FIXÉ : On additionne bien la part de réouverture au total !
        })
      }
    }
  }

  return finalReportRows
}

export async function getAssetsCostsReport() {
  const database = await getDb()
  
  // 1. Calcul des coûts CSV bruts en appliquant la formule du taux horaire : (Durée en sec / 3600 * Taux) + Fixe
  const costQuery = `SELECT num_ticket, duration_second, time_cost, fixed_cost FROM ticket_costs`
  const costResult = database.exec(costQuery)
  const csvCostsMap = {}
  
  if (costResult.length && costResult[0].values.length) {
    const cols = costResult[0].columns
    const numIdx = cols.indexOf('num_ticket')
    const durationIdx = cols.indexOf('duration_second')
    const timeIdx = cols.indexOf('time_cost')
    const fixedIdx = cols.indexOf('fixed_cost')
    
  costResult[0].values.forEach(row => {
      const ticketNum = row[numIdx]
      
      // 1. Force le nettoyage de TOUS les caractères parasites (guillemets, espaces)
      let rawDuration = String(row[durationIdx] || '0').replace(/[\[\]"']/g, '').trim()
      let rawTime     = String(row[timeIdx] || '0').replace(/[\[\]"']/g, '').trim()
      let rawFixed    = String(row[fixedIdx] || '0').replace(/[\[\]"']/g, '').trim()
      
      // 2. Remplacement de la virgule par un point (au cas où il reste une virgule)
      rawDuration = rawDuration.replace(',', '.')
      rawTime     = rawTime.replace(',', '.')
      rawFixed    = rawFixed.replace(',', '.')
      
      // 3. Conversion explicite en Float (nombre décimal)
      const durationSec = parseFloat(rawDuration) || 0.0
      const tauxHoraire = parseFloat(rawTime) || 0.0
      const coutFixe    = parseFloat(rawFixed) || 0.0
      
      // 4. CALCUL STRICT EN COUPLANT LES OPÉRATIONS FLOAT
      // Diviser d'abord la durée, puis multiplier par le taux
      const coutDuree = (durationSec / 3600.0) * tauxHoraire
      const coutCalculE = coutDuree + coutFixe
      
      // Optionnel : un petit console.log pour voir ce qui se passe dans ton terminal
      console.log(`Ticket #${ticketNum} -> Durée: ${durationSec}s, Taux: ${tauxHoraire}, Fixe: ${coutFixe} -> Total Ligne = ${coutCalculE}`)

      if (!csvCostsMap[ticketNum]) csvCostsMap[ticketNum] = 0.0
      csvCostsMap[ticketNum] += coutCalculE
    })
  }
  
  // 2. Récupération des tickets avec leurs colonnes de gestion d'état (custom_cost, reopen_cost)
  const ticketQuery = `SELECT ref_ticket, items, custom_cost, reopen_cost FROM tickets`
  const ticketResult = database.exec(ticketQuery)
  if (!ticketResult.length) return []
  
  const columns = ticketResult[0].columns
  const rawTickets = ticketResult[0].values.map(row =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  )

  const assetsMap = {}

  // 3. Ventilation et regroupement strict par préfixe d'équipement (PC, MN...)
  for (const ticket of rawTickets) {
    
    // Nettoyage de la chaîne de caractères issue du CSV 2
    let cleanText = String(ticket.items || '')
      .replace(/[\[\]"']/g, '') // Supprime [, ], " et '
      .trim()

    // Découpage pour obtenir chaque appareil individuel
    let equipmentList = cleanText ? cleanText.split(',') : []
    equipmentList = equipmentList.map(name => name.trim()).filter(name => name.length > 0)

    if (equipmentList.length === 0) {
      equipmentList = ['AUTRE']
    }
    
    const nbEquipements = equipmentList.length

    // Récupération du coût total calculé via la formule pour ce ticket
    const totalCsvCost = csvCostsMap[ticket.ref_ticket] || 0

    // Division équitable des parts du ticket
    const partCout1 = totalCsvCost / nbEquipements
    const partSuperCout = (parseFloat(ticket.custom_cost) || 0) / nbEquipements
    const partReopenCout = (parseFloat(ticket.reopen_cost) || 0) / nbEquipements

    // Répartition sur le type (PC ou MN)
    for (const fullName of equipmentList) {
      
      // On prend tout ce qui est avant le premier tiret (Ex: "PC-ADM-001" -> "PC")
      let typeEquipement = fullName.split('-')[0].toUpperCase().trim()
      
      if (!typeEquipement || typeEquipement === 'TRUE' || typeEquipement === 'FALSE') {
        typeEquipement = 'AUTRE'
      }

      if (!assetsMap[typeEquipement]) {
        assetsMap[typeEquipement] = {
          asset_name: typeEquipement, // "PC", "MN"...
          equipments: [],             // Pour afficher "PC-ADM-001" dans la colonne Équipements
          tickets: [],
          cout1: 0,
          super_cost: 0,
          reopen_cost: 0,
          total: 0
        }
      }

      // Stockage pour la colonne Équipements du tableau
      if (!assetsMap[typeEquipement].equipments.includes(fullName)) {
        assetsMap[typeEquipement].equipments.push(fullName)
      }

      // Stockage de la référence du ticket
      if (!assetsMap[typeEquipement].tickets.includes(ticket.ref_ticket)) {
        assetsMap[typeEquipement].tickets.push(ticket.ref_ticket)
      }

      // Cumul final
      assetsMap[typeEquipement].cout1 += partCout1
      assetsMap[typeEquipement].super_cost += partSuperCout
      assetsMap[typeEquipement].reopen_cost += partReopenCout
      assetsMap[typeEquipement].total += (partCout1 + partSuperCout + partReopenCout)
    }
  }

  return Object.values(assetsMap)
}

// ─────────────────────────────────────────────
// Sauvegarder les mouvements de tickets
// ─────────────────────────────────────────────
export async function saveTicketMouvements(mouvements) {
  const database = await getDb()

  // Créer la table si elle n'existe pas
  database.run(`
    CREATE TABLE IF NOT EXISTS ticket_mouvements (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      id_ticket  INTEGER,
      mouvement  TEXT,
      valeur     REAL,
      created_at TEXT
    )
  `)

  for (const mvt of mouvements) {
    database.run(
      `INSERT INTO ticket_mouvements (id_ticket, mouvement, valeur, created_at)
       VALUES (?, ?, ?, ?)`,
      [
        mvt.idTicket,
        mvt.mouvement,
        mvt.valeur ?? null,
        new Date().toISOString(),
      ]
    )

    // Mettre à jour le ticket selon le mouvement
    if (mvt.mouvement === 'close') {
      database.run(
        `UPDATE tickets SET custom_cost = ?, status = 'Closed' WHERE ref_ticket = ?`,
        [mvt.valeur ?? 0, mvt.idTicket]
      )
    } else if (mvt.mouvement === 'open') {
      database.run(
        `UPDATE tickets SET reopen_cost = ?, status = 'New' WHERE ref_ticket = ?`,
        [mvt.valeur ?? 0, mvt.idTicket]
      )
    } else if (mvt.mouvement === 'cancel') {
      database.run(
        `UPDATE tickets SET status = 'Closed' WHERE ref_ticket = ?`,
        [mvt.idTicket]
      )
    }
  }

  saveDb()
  console.log(`✅ ${mouvements.length} mouvements sauvegardés`)
}

// ─────────────────────────────────────────────
// Récupérer le détail des mouvements par catégorie d'asset
// Exemple : getCategoryDetails('PC') 
//   → tous les tickets avec un PC, avec leurs mouvements
// ─────────────────────────────────────────────
// 💡 1. CRÉATION DE LA FONCTION MANQUANTE PARSEITEMS
function parseItems(itemsRaw) {
  if (!itemsRaw) return []
  // Nettoie les crochets et les guillemets du CSV2
  const cleanText = String(itemsRaw).replace(/[\[\]"']/g, '').trim()
  if (!cleanText) return []
  // Sépare par les virgules et nettoie les espaces
  return cleanText.split(',').map(name => name.trim()).filter(name => name.length > 0)
}

// 💡 2. FONCTION PRINCIPALE CORRIGÉE
export async function getCategoryDetails(typeEquipement) {
  const database = await getDb()

  // 1. Trouver tous les tickets qui ont cet équipement
  const allTickets = database.exec(
    'SELECT id, ref_ticket, items, custom_cost, reopen_cost, last_added_cost FROM tickets'
  )
  if (!allTickets.length) return []

  const ticketsConcernes = []
  for (const row of allTickets[0].values) {
    const [id, ref_ticket, items, custom_cost, reopen_cost, last_added_cost] = row

    // Utilisation de la fonction qu'on vient de créer !
    const equipements = parseItems(items)
    const nbEquip     = equipements.length

    if (nbEquip === 0) continue

    // Vérifier si ce ticket contient le type demandé (ex: "PC" ou "MN")
    const matchingEquip = equipements.filter(eq => {
      const parts = eq.split('-')
      return parts[0] && parts[0].toUpperCase().trim() === typeEquipement.toUpperCase().trim()
    })
    
    // Si aucun équipement de ce type n'est présent dans ce ticket, on passe au suivant
    if (matchingEquip.length === 0) continue

    // 2. Récupérer l'historique des mouvements pour ce ticket
    const history = database.exec(
      `SELECT user_action, old_status, new_status, date_action, time_action, comment
       FROM ticket_history
       WHERE num_ticket = ?
       ORDER BY rowid ASC`,
      [id]
    )

    const mouvements = []
    if (history.length && history[0].values.length) {
      for (const h of history[0].values) {
        const [user_action, old_status, new_status, date_action, time_action, comment] = h

        let typeMvt   = 'inconnu'
        let valeur    = null
        let valeurStr = '—'

        if (comment?.includes('[Réouverture')) {
          typeMvt = 'open'
          const match = comment.match(/\[Réouverture\s+([\d,\.]+)%\]/)
          if (match) {
            valeur    = parseFloat(match[1])
            valeurStr = `${valeur}%`
          }
        } else if (comment?.includes('[Annulation]')) {
          typeMvt   = 'cancel'
          valeurStr = '—'
        } else if (new_status === 'Closed' || new_status === 'Solved') {
          typeMvt = 'close'
          const match = comment?.match(/montant\s+([\d,\.]+)\s*Ar/i)
          if (match) {
            valeur    = parseFloat(match[1].replace(',', '.'))
            valeurStr = `${valeur} Ar`
          }
        } else if (new_status === 'New') {
          typeMvt   = 'open'
          valeurStr = '→ New'
        }

        mouvements.push({
          typeMvt,
          old_status,
          new_status,
          date:     date_action,
          heure:    time_action,
          valeur,
          valeurStr,
          comment,
        })
      }
    }

    // 3. Récupérer les coûts CSV3 pour ce ticket avec la LOGIQUE HORAIRE EXACTE
    const costs = database.exec(
      `SELECT duration_second, time_cost, fixed_cost FROM ticket_costs WHERE num_ticket = ?`,
      [ref_ticket]
    )
    
    let totalCsvCost = 0
    if (costs.length && costs[0].values.length) {
      for (const c of costs[0].values) {
        const rawDuration = String(c[0] || '0').replace(/[\[\]"']/g, '').replace(',', '.').trim()
        const rawTime     = String(c[1] || '0').replace(/[\[\]"']/g, '').replace(',', '.').trim()
        const rawFixed    = String(c[2] || '0').replace(/[\[\]"']/g, '').replace(',', '.').trim()
        
        const sec   = parseFloat(rawDuration) || 0
        const taux  = parseFloat(rawTime) || 0
        const fixe  = parseFloat(rawFixed) || 0

        // 🔥 Application de la formule exacte validée : (secondes / 3600 * taux) + coût fixe
        totalCsvCost += ((sec / 3600.0) * taux) + fixe
      }
    }

    // 4. Répartir les coûts selon le nombre d'équipements du ticket
    const part = 1 / nbEquip

    ticketsConcernes.push({
      ref_ticket,
      equipements_du_ticket: equipements,     
      equipements_categorie: matchingEquip,   
      part_cout:             part,            
      cout_csv:              totalCsvCost * part,
      super_cost:            (parseFloat(custom_cost)  || 0) * part,
      reopen_cost:           (parseFloat(reopen_cost)  || 0) * part,
      last_added_cost:       (parseFloat(last_added_cost) || 0),
      mouvements,
    })
  }

  return ticketsConcernes
}