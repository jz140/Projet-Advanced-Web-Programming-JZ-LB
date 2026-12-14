const animalRepository = require('../utils/animalRepository')

async function validateAnimal(data, res, creating) {
  const body = data || {}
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
  if (!await animalRepository.zoneExists(zoneId)) {
    res.status(400).json({ error: 'The selected zone does not exist. Reopen the form and choose an existing zone.' })
    return false
  }
  return true
}

async function list(req, res, next) {
  try {
    const animals = await animalRepository.getAll()
    res.json(animals)
  } catch (error) {
    next(error)
  }
}
async function getOne(req, res, next) {
  try {
    const animal = await animalRepository.getById(req.params.id)
    if (!animal) return res.status(404).json({ error: 'Record not found' })
    res.json(animal)
  } catch (error) {
    next(error)
  }
}
async function create(req, res, next) {
  try {
    if (!await validateAnimal(req.body, res, true)) return
    const animal = await animalRepository.add(req.body)
    if (!animal) return res.status(400).json({ error: 'No valid fields provided' })
    res.status(201).json(animal)
  } catch (error) {
    next(error)
  }
}
async function update(req, res, next) {
  try {
    if (!await validateAnimal(req.body, res, false)) return
    const animal = await animalRepository.update(req.params.id, req.body)
    if (animal && animal.invalid) return res.status(400).json({ error: 'No valid fields provided' })
    if (!animal) return res.status(404).json({ error: 'Record not found' })
    res.json(animal)
  } catch (error) {
    next(error)
  }
}
async function remove(req, res, next) {
  try {
    if (!await animalRepository.remove(req.params.id)) return res.status(404).json({ error: 'Record not found' })
    res.json({ deleted: true })
  } catch (error) {
    next(error)
  }
}
async function listEats(req, res, next) {
  try {
    const eats = await animalRepository.getEats()
    res.json(eats)
  } catch (error) {
    next(error)
  }
}

async function statistics(req, res, next) {
  try {
    res.json(await animalRepository.getStatistics())
  } catch (error) {
    next(error)
  }
}

module.exports = { list, getOne, create, update, remove, listEats, statistics }
