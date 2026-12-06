const db = require('../db')
const nullable = value => value === '' || value === undefined ? null : value

async function getAll() {
  const [foods] = await db.execute('SELECT * FROM `FOOD` ORDER BY `id_food`')
  return foods
}

async function getById(id) {
  const [foods] = await db.execute('SELECT * FROM `FOOD` WHERE `id_food` = ?', [id])
  return foods[0] || null
}

async function add(data) {
  if (!data || !data.name_food) return null
  const values = [
    data.name_food,
    nullable(data.description_food),
    nullable(data.price_food),
    nullable(data.quantity_food),
    nullable(data.weight_food)
  ]
  const [result] = await db.execute(
    `INSERT INTO FOOD
      (name_food, description_food, price_food, quantity_food, weight_food)
     VALUES (?, ?, ?, ?, ?)`,
    values
  )
  return getById(result.insertId)
}

async function update(id, changes) {
  const allowedFields = ['name_food', 'description_food', 'price_food', 'quantity_food', 'weight_food']
  if (!changes || !allowedFields.some(field => Object.hasOwn(changes, field))) {
    return { invalid: true }
  }
  const currentFood = await getById(id)
  if (!currentFood) return null

  const food = { ...currentFood, ...changes }
  const values = [
    nullable(food.name_food),
    nullable(food.description_food),
    nullable(food.price_food),
    nullable(food.quantity_food),
    nullable(food.weight_food),
    id
  ]
  await db.execute(
    `UPDATE FOOD
     SET name_food = ?, description_food = ?, price_food = ?,
         quantity_food = ?, weight_food = ?
     WHERE id_food = ?`,
    values
  )
  return getById(id)
}

async function remove(id) {
  const [result] = await db.execute('DELETE FROM `FOOD` WHERE `id_food` = ?', [id])
  return result.affectedRows > 0
}

async function getUsers() {
  const [users] = await db.execute(
    'SELECT `id_user`, `function_user`, `name_user`, `gender_user`, `email_user` FROM `USER` ORDER BY `id_user`'
  )
  return users
}

module.exports = { getAll, getById, add, update, remove, getUsers }
