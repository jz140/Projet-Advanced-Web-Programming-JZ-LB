const db = require('../db')
const nullable = value => value === '' || value === undefined ? null : value

async function getAll() {
  const [purchases] = await db.execute('SELECT * FROM `TICKET` ORDER BY `id_ticket`')
  return purchases
}

async function getById(id) {
  const [purchases] = await db.execute('SELECT * FROM `TICKET` WHERE `id_ticket` = ?', [id])
  return purchases[0] || null
}

async function add(data) {
  if (!data || !data.payement_date || !data.quantity_ticket || !data.total_amount || !data.id_user) {
    return null
  }
  const values = [
    nullable(data.payement_date),
    nullable(data.quantity_ticket),
    nullable(data.total_amount),
    nullable(data.payement_method),
    nullable(data.ticket_type),
    nullable(data.id_user)
  ]
  const [result] = await db.execute(
    `INSERT INTO TICKET
      (payement_date, quantity_ticket, total_amount, payement_method,
       ticket_type, id_user)
     VALUES (?, ?, ?, ?, ?, ?)`,
    values
  )
  return getById(result.insertId)
}

async function update(id, changes) {
  const allowedFields = ['payement_date', 'quantity_ticket', 'total_amount', 'payement_method', 'ticket_type', 'id_user']
  if (!changes || !allowedFields.some(field => Object.hasOwn(changes, field))) {
    return { invalid: true }
  }
  const currentPurchase = await getById(id)
  if (!currentPurchase) return null

  const purchase = { ...currentPurchase, ...changes }
  const values = [
    nullable(purchase.payement_date),
    nullable(purchase.quantity_ticket),
    nullable(purchase.total_amount),
    nullable(purchase.payement_method),
    nullable(purchase.ticket_type),
    nullable(purchase.id_user),
    id
  ]
  await db.execute(
    `UPDATE TICKET
     SET payement_date = ?, quantity_ticket = ?, total_amount = ?,
         payement_method = ?, ticket_type = ?, id_user = ?
     WHERE id_ticket = ?`,
    values
  )
  return getById(id)
}

async function remove(id) {
  const [result] = await db.execute('DELETE FROM `TICKET` WHERE `id_ticket` = ?', [id])
  return result.affectedRows > 0
}

async function createBooking(date, lines) {
  const connection = await db.getConnection()

  try {
    await connection.beginTransaction()

    const [visitors] = await connection.execute(
      'SELECT `id_user` FROM `USER` WHERE `function_user` = ? ORDER BY `id_user` LIMIT 1',
      ['Visitor']
    )
    if (!visitors.length) {
      const error = new Error('Add a visitor account before accepting bookings.')
      error.status = 400
      throw error
    }

    const ticketIds = []
    const allowedTypes = ['Child Pass', 'Adult Pass', 'Family Pass']

    for (const line of lines) {
      const quantity = Number(line.quantity_ticket)
      if (!allowedTypes.includes(line.ticket_type) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        const error = new Error('Invalid ticket selection.')
        error.status = 400
        throw error
      }

      const [prices] = await connection.execute(
        `SELECT total_amount / NULLIF(quantity_ticket, 0) AS unit_price
         FROM TICKET
         WHERE ticket_type = ? AND quantity_ticket > 0
         ORDER BY payement_date DESC, id_ticket DESC
         LIMIT 1`,
        [line.ticket_type]
      )
      if (!prices.length) {
        const error = new Error('Ticket price is not configured.')
        error.status = 400
        throw error
      }

      const total = quantity * Number(prices[0].unit_price)
      const [result] = await connection.execute(
        `INSERT INTO TICKET
          (payement_date, visit_date, quantity_ticket, total_amount,
           payement_method, ticket_type, id_user)
         VALUES (NOW(), ?, ?, ?, ?, ?, ?)`,
        [date, quantity, total, 'Online', line.ticket_type, visitors[0].id_user]
      )
      ticketIds.push(result.insertId)
    }

    await connection.commit()
    return {
      reference: 'HZ-' + String(ticketIds[0]).padStart(6, '0'),
      ticketIds
    }
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

module.exports = { getAll, getById, add, update, remove, createBooking }
