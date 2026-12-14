const db = require('../db')
const nullable = value => value === '' || value === undefined ? null : value

async function getAll() {
  const [zones] = await db.execute('SELECT * FROM `ZONE` ORDER BY `id_zone`')
  return zones
}

async function getById(id) {
  const [zones] = await db.execute('SELECT * FROM `ZONE` WHERE `id_zone` = ?', [id])
  return zones[0] || null
}

async function add(data) {
  if (!data || !data.name_zone) return null
  const values = [
    data.name_zone,
    nullable(data.description_zone),
    nullable(data.theme_zone),
    nullable(data.place_zone),
    nullable(data.height_zone)
  ]
  const [result] = await db.execute(
    `INSERT INTO ZONE
      (name_zone, description_zone, theme_zone, place_zone, height_zone)
     VALUES (?, ?, ?, ?, ?)`,
    values
  )
  return getById(result.insertId)
}

async function update(id, changes) {
  const allowedFields = ['name_zone', 'description_zone', 'theme_zone', 'place_zone', 'height_zone']
  if (!changes || !allowedFields.some(field => Object.hasOwn(changes, field))) {
    return { invalid: true }
  }
  const currentZone = await getById(id)
  if (!currentZone) return null

  const zone = { ...currentZone, ...changes }
  const values = [
    nullable(zone.name_zone),
    nullable(zone.description_zone),
    nullable(zone.theme_zone),
    nullable(zone.place_zone),
    nullable(zone.height_zone),
    id
  ]
  await db.execute(
    `UPDATE ZONE
     SET name_zone = ?, description_zone = ?, theme_zone = ?,
         place_zone = ?, height_zone = ?
     WHERE id_zone = ?`,
    values
  )
  return getById(id)
}

async function remove(id) {
  const [result] = await db.execute('DELETE FROM `ZONE` WHERE `id_zone` = ?', [id])
  return result.affectedRows > 0
}

module.exports = { getAll, getById, add, update, remove }
