const zoneRepository = require('../utils/zoneRepository')

async function list(req, res, next) {
  try {
    const zones = await zoneRepository.getAll()
    res.json(zones)
  } catch (error) {
    next(error)
  }
}

async function getOne(req, res, next) {
  try {
    const zone = await zoneRepository.getById(req.params.id)
    if (!zone) return res.status(404).json({ error: 'Record not found' })
    res.json(zone)
  } catch (error) {
    next(error)
  }
}

async function create(req, res, next) {
  try {
    const zone = await zoneRepository.add(req.body)
    if (!zone) return res.status(400).json({ error: 'No valid fields provided' })
    res.status(201).json(zone)
  } catch (error) {
    next(error)
  }
}

async function update(req, res, next) {
  try {
    const zone = await zoneRepository.update(req.params.id, req.body)
    if (zone && zone.invalid) return res.status(400).json({ error: 'No valid fields provided' })
    if (!zone) return res.status(404).json({ error: 'Record not found' })
    res.json(zone)
  } catch (error) {
    next(error)
  }
}

async function remove(req, res, next) {
  try {
    const deleted = await zoneRepository.remove(req.params.id)
    if (!deleted) return res.status(404).json({ error: 'Record not found' })
    res.json({ deleted: true })
  } catch (error) {
    next(error)
  }
}

module.exports = { list, getOne, create, update, remove }
