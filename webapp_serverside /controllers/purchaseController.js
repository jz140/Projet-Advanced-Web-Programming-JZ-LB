const purchaseRepository = require('../utils/purchaseRepository')

async function list(req, res, next) {
  try {
    const purchases = await purchaseRepository.getAll()
    res.json(purchases)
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
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !Array.isArray(lines) || !lines.length) {
    return res.status(400).json({ error: 'Choose a visit date and at least one ticket.' })
  }

  try {
    const booking = await purchaseRepository.createBooking(date, lines)
    res.status(201).json(booking)
  } catch (error) {
    next(error)
  }
}

module.exports = { list, getOne, create, update, remove, createBooking }
