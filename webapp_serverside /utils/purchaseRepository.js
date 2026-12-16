const db = require('../db')
const nullable = value => value === '' || value === undefined ? null : value

async function getAll() {
  const [purchases] = await db.execute('SELECT * FROM `TICKET` ORDER BY `id_ticket`')
  return purchases
}

async function getAllByUserId(idUser) {
  const [purchases] = await db.execute(
    'SELECT * FROM `TICKET` WHERE `id_user` = ? ORDER BY `payement_date` DESC, `id_ticket` DESC',
    [idUser]
  )
  return purchases
}

async function getTicketPrices() {
  const [prices] = await db.execute(
    `SELECT ticket_type, total_amount, quantity_ticket, payement_date
     FROM TICKET AS current_ticket
     WHERE quantity_ticket > 0
       AND ticket_type IN ('Child Pass', 'Adult Pass', 'Family Pass')
       AND id_ticket = (
         SELECT candidate.id_ticket
         FROM TICKET AS candidate
         WHERE candidate.ticket_type = current_ticket.ticket_type
           AND candidate.quantity_ticket > 0
         ORDER BY candidate.payement_date DESC, candidate.id_ticket DESC
         LIMIT 1
       )
     ORDER BY ticket_type`
  )
  return prices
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

async function createBooking(idUser, date, lines) {
  const connection = await db.getConnection()

  try {
    await connection.beginTransaction()

    const [accounts] = await connection.execute(
      'SELECT `id_user` FROM `USER` WHERE `id_user` = ? AND `function_user` IN (?, ?)',
      [idUser, 'Client', 'Visitor']
    )
    if (!accounts.length) {
      const error = new Error('A signed-in account is required to book tickets.')
      error.status = 401
      throw error
    }

    const ticketIds = []
    const bookedLines = []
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
          (payement_date, visit_date, booking_reference, quantity_ticket, total_amount,
           payement_method, ticket_type, id_user)
         VALUES (NOW(), ?, NULL, ?, ?, ?, ?, ?)`,
        [date, quantity, total, 'Online', line.ticket_type, accounts[0].id_user]
      )
      ticketIds.push(result.insertId)
      bookedLines.push({ ticket_type: line.ticket_type, quantity_ticket: quantity, total_amount: total })
    }

    const reference = 'HZ-' + String(ticketIds[0]).padStart(6, '0')
    await connection.execute(
      `UPDATE TICKET SET booking_reference = ? WHERE id_ticket IN (${ticketIds.map(() => '?').join(', ')})`,
      [reference, ...ticketIds]
    )
    await connection.commit()
    return {
      reference,
      ticketIds,
      visit_date: date,
      lines: bookedLines,
      total_amount: bookedLines.reduce((sum, line) => sum + line.total_amount, 0)
    }
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

module.exports = { getAll, getAllByUserId, getTicketPrices, getById, add, update, remove, createBooking }
