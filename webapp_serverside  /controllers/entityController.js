const db = require('../db')

// Correspondance entre les noms de l'API et les tables SQL.
// N'ajoute ici que des noms connus : on ne prend pas de nom de table depuis l'utilisateur.
const entities = {
  animals: {
    table: 'ANIMAL', id: 'id_animal',
    fields: ['species_animal', 'gender_animal', 'habitat_animal', 'description_animal', 'length_animal', 'height_animal', 'weight_animal', 'id_zone']
  },
  zones: {
    table: 'ZONE', id: 'id_zone',
    fields: ['name_zone', 'description_zone', 'theme_zone', 'place_zone', 'height_zone']
  },
  foods: {
    table: 'FOOD', id: 'id_food',
    fields: ['name_food', 'description_food', 'price_food', 'quantity_food', 'weight_food']
  },
  purchases: {
    table: 'TICKET', id: 'id_ticket',
    fields: ['payement_date', 'quantity_ticket', 'total_amount', 'payement_method', 'ticket_type', 'id_user']
  }
}

// Every animal must belong to an existing zone in the database.
async function validateAnimal(req, res, creating) {
  const body = req.body || {}
  const hasSpecies = creating || Object.hasOwn(body, 'species_animal')
  if (hasSpecies && !String(body.species_animal || '').trim()) {
    res.status(400).json({ error: 'Please enter the animal species.' })
    return false
  }

  const hasZone = creating || Object.hasOwn(body, 'id_zone')
  if (!hasZone) return true

  const zoneId = Number(body.id_zone)
  if (!Number.isInteger(zoneId) || zoneId < 1) {
    res.status(400).json({ error: 'Please choose a zone for the animal.' })
    return false
  }

  const [zones] = await db.execute('SELECT id_zone FROM `ZONE` WHERE id_zone = ?', [zoneId])
  if (!zones.length) {
    res.status(400).json({ error: 'The selected zone does not exist. Reopen the form and choose an existing zone.' })
    return false
  }
  return true
}

// Les pages utilisent les fonctions ci-dessous pour les quatre ressources modifiables.
function list(entity) {
  return async (req, res, next) => {
    try {
      const table = entities[entity].table
      const id = entities[entity].id
      const [rows] = await db.query(`SELECT * FROM \`${table}\` ORDER BY \`${id}\``)
      res.json(rows)
    } catch (error) { next(error) }
  }
}

function getOne(entity) {
  return async (req, res, next) => {
    try {
      const config = entities[entity]
      const [rows] = await db.execute(`SELECT * FROM \`${config.table}\` WHERE \`${config.id}\` = ?`, [req.params.id])
      if (!rows.length) return res.status(404).json({ error: 'Record not found' })
      res.json(rows[0])
    } catch (error) { next(error) }
  }
}

function create(entity) {
  return async (req, res, next) => {
    try {
      const config = entities[entity]
      if (entity === 'animals' && !await validateAnimal(req, res, true)) return
      const fields = config.fields.filter(field => Object.hasOwn(req.body, field))
      if (!fields.length) return res.status(400).json({ error: 'No valid fields provided' })

      const values = fields.map(field => req.body[field] === '' ? null : req.body[field])
      const columns = fields.map(field => `\`${field}\``).join(', ')
      const placeholders = fields.map(() => '?').join(', ')
      const [result] = await db.execute(
        `INSERT INTO \`${config.table}\` (${columns}) VALUES (${placeholders})`, values
      )
      const [rows] = await db.execute(`SELECT * FROM \`${config.table}\` WHERE \`${config.id}\` = ?`, [result.insertId])
      res.status(201).json(rows[0])
    } catch (error) { next(error) }
  }
}

function update(entity) {
  return async (req, res, next) => {
    try {
      const config = entities[entity]
      if (entity === 'animals' && !await validateAnimal(req, res, false)) return
      const fields = config.fields.filter(field => Object.hasOwn(req.body, field))
      if (!fields.length) return res.status(400).json({ error: 'No valid fields provided' })

      const values = fields.map(field => req.body[field] === '' ? null : req.body[field])
      const assignments = fields.map(field => `\`${field}\` = ?`).join(', ')
      const [result] = await db.execute(
        `UPDATE \`${config.table}\` SET ${assignments} WHERE \`${config.id}\` = ?`,
        [...values, req.params.id]
      )
      if (!result.affectedRows) return res.status(404).json({ error: 'Record not found' })
      const [rows] = await db.execute(`SELECT * FROM \`${config.table}\` WHERE \`${config.id}\` = ?`, [req.params.id])
      res.json(rows[0])
    } catch (error) { next(error) }
  }
}

function remove(entity) {
  return async (req, res, next) => {
    try {
      const config = entities[entity]
      const [result] = await db.execute(`DELETE FROM \`${config.table}\` WHERE \`${config.id}\` = ?`, [req.params.id])
      if (!result.affectedRows) return res.status(404).json({ error: 'Record not found' })
      res.json({ deleted: true })
    } catch (error) { next(error) }
  }
}

async function listUsers(req, res, next) {
  try {
    // Ne jamais renvoyer password_user au navigateur.
    const [rows] = await db.query('SELECT id_user, function_user, name_user, gender_user, email_user FROM `USER` ORDER BY id_user')
    res.json(rows)
  } catch (error) { next(error) }
}

async function listEats(req, res, next) {
  try {
    const [rows] = await db.query('SELECT id_animal, id_food FROM `EAT` ORDER BY id_animal, id_food')
    res.json(rows)
  } catch (error) { next(error) }
}

module.exports = { entities, list, getOne, create, update, remove, listUsers, listEats }
