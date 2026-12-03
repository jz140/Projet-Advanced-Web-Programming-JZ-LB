const db = require('../db')

async function createBooking(req, res, next) {
  const { date, lines } = req.body
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !Array.isArray(lines) || !lines.length) {
    return res.status(400).json({ error: 'Choose a visit date and at least one ticket.' })
  }

  const connection = await db.getConnection()
  try {
    // Transaction = toutes les lignes sont enregistrées ensemble ou aucune ne l'est.
    await connection.beginTransaction()
    const ids = []
    const [visitors] = await connection.execute(
      'SELECT id_user FROM `USER` WHERE function_user = ? ORDER BY id_user LIMIT 1',
      ['Visitor']
    )
    if (!visitors.length) throw Object.assign(new Error('Add a visitor account before accepting bookings.'), { status: 400 })

    // Les deux schémas sont acceptés : celui avec ou sans la colonne visit_date.
    const [visitDateColumn] = await connection.query('SHOW COLUMNS FROM `TICKET` LIKE \'visit_date\'')
    for (const line of lines) {
      const quantity = Number(line.quantity_ticket)
      const types = ['Child Pass', 'Adult Pass', 'Family Pass']
      if (!types.includes(line.ticket_type) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        throw Object.assign(new Error('Invalid ticket selection.'), { status: 400 })
      }

      // Reprendre le dernier prix enregistré dans MySQL, pas celui du navigateur.
      const [prices] = await connection.execute(
        'SELECT total_amount / NULLIF(quantity_ticket, 0) AS unit_price FROM `TICKET` WHERE ticket_type = ? AND quantity_ticket > 0 ORDER BY payement_date DESC, id_ticket DESC LIMIT 1',
        [line.ticket_type]
      )
      if (!prices.length) throw Object.assign(new Error('Ticket price is not configured.'), { status: 400 })
      const total = quantity * Number(prices[0].unit_price)

      const [result] = visitDateColumn.length
        ? await connection.execute(
          'INSERT INTO `TICKET` (payement_date, visit_date, quantity_ticket, total_amount, payement_method, ticket_type, id_user) VALUES (NOW(), ?, ?, ?, ?, ?, ?)',
          [date, quantity, total, 'Online', line.ticket_type, visitors[0].id_user]
        )
        : await connection.execute(
          'INSERT INTO `TICKET` (payement_date, quantity_ticket, total_amount, payement_method, ticket_type, id_user) VALUES (NOW(), ?, ?, ?, ?, ?)',
          [quantity, total, 'Online', line.ticket_type, visitors[0].id_user]
        )
      ids.push(result.insertId)
    }

    await connection.commit()
    res.status(201).json({ reference: 'HZ-' + String(ids[0]).padStart(6, '0'), ticketIds: ids })
  } catch (error) {
    await connection.rollback()
    next(error)
  } finally {
    connection.release()
  }
}

module.exports = { createBooking }
