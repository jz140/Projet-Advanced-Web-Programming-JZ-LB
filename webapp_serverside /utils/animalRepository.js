const db = require('../db')
const nullable = value => value === '' || value === undefined ? null : value

// Renvoie tous les animaux dans l'ordre de leur identifiant.
async function getAll() {
  const [animals] = await db.execute(
    'SELECT * FROM `ANIMAL` ORDER BY `id_animal`'
  )
  return animals
}

// Renvoie un animal, ou null si son identifiant n'existe pas.
async function getById(id) {
  const [animals] = await db.execute(
    'SELECT * FROM `ANIMAL` WHERE `id_animal` = ?',
    [id]
  )
  return animals[0] || null
}

// Ajoute un animal et renvoie la nouvelle ligne.
async function add(data) {
  if (!data || !data.species_animal || !data.id_zone) return null
  const values = [
    data.species_animal,
    nullable(data.gender_animal),
    nullable(data.habitat_animal),
    nullable(data.description_animal),
    nullable(data.length_animal),
    nullable(data.height_animal),
    nullable(data.weight_animal),
    data.id_zone
  ]
  const [result] = await db.execute(
    `INSERT INTO ANIMAL
      (species_animal, gender_animal, habitat_animal, description_animal,
       length_animal, height_animal, weight_animal, id_zone)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    values
  )
  return getById(result.insertId)
}

// Modifie les champs envoyés et garde les autres valeurs existantes.
async function update(id, changes) {
  const allowedFields = ['species_animal', 'gender_animal', 'habitat_animal', 'description_animal', 'length_animal', 'height_animal', 'weight_animal', 'id_zone']
  if (!changes || !allowedFields.some(field => Object.hasOwn(changes, field))) {
    return { invalid: true }
  }
  const currentAnimal = await getById(id)
  if (!currentAnimal) return null

  const animal = { ...currentAnimal, ...changes }
  const values = [
    nullable(animal.species_animal),
    nullable(animal.gender_animal),
    nullable(animal.habitat_animal),
    nullable(animal.description_animal),
    nullable(animal.length_animal),
    nullable(animal.height_animal),
    nullable(animal.weight_animal),
    nullable(animal.id_zone),
    id
  ]
  await db.execute(
    `UPDATE ANIMAL
     SET species_animal = ?, gender_animal = ?, habitat_animal = ?,
         description_animal = ?, length_animal = ?, height_animal = ?,
         weight_animal = ?, id_zone = ?
     WHERE id_animal = ?`,
    values
  )
  return getById(id)
}

async function remove(id) {
  const [result] = await db.execute(
    'DELETE FROM `ANIMAL` WHERE `id_animal` = ?',
    [id]
  )
  return result.affectedRows > 0
}

async function zoneExists(id) {
  const [zones] = await db.execute(
    'SELECT `id_zone` FROM `ZONE` WHERE `id_zone` = ?',
    [id]
  )
  return zones.length > 0
}

async function getEats() {
  const [relations] = await db.execute(
    'SELECT `id_animal`, `id_food` FROM `EAT` ORDER BY `id_animal`, `id_food`'
  )
  return relations
}

async function getStatistics() {
  const [summaryResult, zoneResult, speciesResult] = await Promise.all([
    db.execute(
      `SELECT COUNT(*) AS total_animals,
              COUNT(DISTINCT id_zone) AS occupied_zones,
              ROUND(AVG(weight_animal), 2) AS average_weight,
              ROUND(AVG(height_animal), 2) AS average_height,
              COALESCE(SUM(weight_animal IS NULL), 0) AS animals_without_weight,
              COALESCE(SUM(height_animal IS NULL), 0) AS animals_without_height
       FROM ANIMAL`
    ),
    db.execute(
      `SELECT z.id_zone, z.name_zone,
              COUNT(a.id_animal) AS animal_count,
              ROUND(AVG(a.weight_animal), 2) AS average_weight,
              ROUND(AVG(a.height_animal), 2) AS average_height
       FROM ZONE AS z
       LEFT JOIN ANIMAL AS a ON a.id_zone = z.id_zone
       GROUP BY z.id_zone, z.name_zone
       ORDER BY z.name_zone`
    ),
    db.execute(
      `SELECT species_animal,
              COUNT(*) AS animal_count,
              ROUND(AVG(weight_animal), 2) AS average_weight,
              ROUND(AVG(height_animal), 2) AS average_height
       FROM ANIMAL
       GROUP BY species_animal
       ORDER BY animal_count DESC, species_animal`
    )
  ])

  return {
    summary: summaryResult[0][0],
    zones: zoneResult[0],
    species: speciesResult[0]
  }
}

module.exports = { getAll, getById, add, update, remove, zoneExists, getEats, getStatistics }
