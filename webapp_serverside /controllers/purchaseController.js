const purchaseRepository = require('../utils/purchaseRepository')

async function list(req, res, next) {
  try {
    const purchases = await purchaseRepository.getAll()
    res.json(purchases)
  } catch (error) {
    next(error)
  }
}

async function listMine(req, res, next) {
  try {
    const purchases = await purchaseRepository.getAllByUserId(req.user.id_user)
    res.json(purchases)
  } catch (error) {
    next(error)
  }
}

async function ticketPrices(req, res, next) {
  try {
    res.json(await purchaseRepository.getTicketPrices())
  } catch (error) {
    next(error)
  }
}

async function getOne(req, res, next) {
  try {
    const purchase = await purchaseRepository.getById(req.params.id)
    if (!purchase) return res.status(404).json({ error: 'Record not found' })
    res.json(purchase)
  } catch (error) {
    next(error)
  }
}

async function create(req, res, next) {
  try {
    const purchase = await purchaseRepository.add(req.body)
    if (!purchase) return res.status(400).json({ error: 'No valid fields provided' })
    res.status(201).json(purchase)
  } catch (error) {
    next(error)
  }
}

async function update(req, res, next) {
  try {
    const purchase = await purchaseRepository.update(req.params.id, req.body)
    if (purchase && purchase.invalid) return res.status(400).json({ error: 'No valid fields provided' })
    if (!purchase) return res.status(404).json({ error: 'Record not found' })
    res.json(purchase)
  } catch (error) {
    next(error)
  }
}

async function remove(req, res, next) {
  try {
    const deleted = await purchaseRepository.remove(req.params.id)
    if (!deleted) return res.status(404).json({ error: 'Record not found' })
    res.json({ deleted: true })
  } catch (error) {
    next(error)
  }
}

async function createBooking(req, res, next) {
  const { date, lines } = req.body || {}
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '')
  const validDate = match && new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).toISOString().slice(0, 10) === date
  const allowedTypes = ['Child Pass', 'Adult Pass', 'Family Pass']
  const validLines = Array.isArray(lines) && lines.length > 0 && lines.length <= allowedTypes.length &&
    lines.every(line => line && allowedTypes.includes(line.ticket_type) && Number.isInteger(Number(line.quantity_ticket)) && Number(line.quantity_ticket) >= 1 && Number(line.quantity_ticket) <= 20) &&
    new Set(lines.map(line => line.ticket_type)).size === lines.length
  if (!validDate || !validLines) {
    return res.status(400).json({ error: 'Choose a visit date and at least one ticket.' })
  }
  if (date < new Date().toISOString().slice(0, 10)) {
    return res.status(400).json({ error: 'The visit date must be today or later.' })
  }

  try {
    const booking = await purchaseRepository.createBooking(req.user.id_user, date, lines)
    res.status(201).json(booking)
  } catch (error) {
    next(error)
  }
}

module.exports = { list, listMine, ticketPrices, getOne, create, update, remove, createBooking }
