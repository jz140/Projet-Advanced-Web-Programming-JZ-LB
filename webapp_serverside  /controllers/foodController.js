const foodRepository = require('../utils/foodRepository')

async function list(req, res, next) {
  try {
    const foods = await foodRepository.getAll()
    res.json(foods)
  } catch (error) {
    next(error)
  }
}

async function getOne(req, res, next) {
  try {
    const food = await foodRepository.getById(req.params.id)
    if (!food) return res.status(404).json({ error: 'Record not found' })
    res.json(food)
  } catch (error) {
    next(error)
  }
}

async function create(req, res, next) {
  try {
    const food = await foodRepository.add(req.body)
    if (!food) return res.status(400).json({ error: 'No valid fields provided' })
    res.status(201).json(food)
  } catch (error) {
    next(error)
  }
}

async function update(req, res, next) {
  try {
    const food = await foodRepository.update(req.params.id, req.body)
    if (food && food.invalid) return res.status(400).json({ error: 'No valid fields provided' })
    if (!food) return res.status(404).json({ error: 'Record not found' })
    res.json(food)
  } catch (error) {
    next(error)
  }
}

async function remove(req, res, next) {
  try {
    const deleted = await foodRepository.remove(req.params.id)
    if (!deleted) return res.status(404).json({ error: 'Record not found' })
    res.json({ deleted: true })
  } catch (error) {
    next(error)
  }
}

async function listUsers(req, res, next) {
  try {
    const users = await foodRepository.getUsers()
    res.json(users)
  } catch (error) {
    next(error)
  }
}

module.exports = { list, getOne, create, update, remove, listUsers }
