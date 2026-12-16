const express = require('express')
const animalController = require('../controllers/animalController')
const zoneController = require('../controllers/zoneController')
const foodController = require('../controllers/foodController')
const purchaseController = require('../controllers/purchaseController')
const authController = require('../controllers/authController')
const { requireAuth, requireEmployee, requireClient } = require('../middlewares/auth')
const healthRepository = require('../utils/healthRepository')

const router = express.Router()

router.post('/auth/register', authController.register)
router.post('/auth/login', authController.login)
router.post('/auth/logout', authController.logout)
router.get('/auth/me', authController.me)

router.get('/ticket-prices', purchaseController.ticketPrices)
router.get('/account/purchases', requireAuth, requireClient, purchaseController.listMine)
router.get('/animal-statistics', animalController.statistics)

// Une route associe une URL + une méthode HTTP au contrôleur correspondant.
router.get('/health', async (req, res, next) => {
  try { res.json(await healthRepository.checkConnection()) } catch (error) { next(error) }
})

// Every resource has its own controller, with the same CRUD endpoints.
const resources = [
  ['animals', animalController],
  ['zones', zoneController],
  ['foods', foodController]
]
resources.forEach(([path, controller]) => {
  router.get(`/${path}`, controller.list)
  router.get(`/${path}/:id`, controller.getOne)
  router.post(`/${path}`, requireAuth, requireEmployee, controller.create)
  router.put(`/${path}/:id`, requireAuth, requireEmployee, controller.update)
  router.delete(`/${path}/:id`, requireAuth, requireEmployee, controller.remove)
})

// Données liées en lecture seule et réservation de billets.
router.get('/users', requireAuth, requireEmployee, foodController.listUsers)
router.get('/eats', animalController.listEats)
router.post('/bookings', requireAuth, requireClient, purchaseController.createBooking)

router.use((req, res) => res.status(404).json({ error: 'API route not found' }))

module.exports = router
