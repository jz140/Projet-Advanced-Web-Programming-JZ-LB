const express = require('express')
const animalController = require('../controllers/animalController')
const zoneController = require('../controllers/zoneController')
const foodController = require('../controllers/foodController')
const purchaseController = require('../controllers/purchaseController')
const authController = require('../controllers/authController')
const { requireAuth, requireStaff, requireVisitor } = require('../middlewares/auth')
const healthRepository = require('../utils/healthRepository')

const router = express.Router()

router.post('/auth/register', authController.register)
router.post('/auth/login', authController.login)
router.post('/auth/logout', authController.logout)
router.get('/auth/me', authController.me)

router.get('/ticket-prices', purchaseController.ticketPrices)
router.get('/account/purchases', requireAuth, purchaseController.listMine)
router.get('/animal-statistics', animalController.statistics)

// Une route associe une URL + une méthode HTTP au contrôleur correspondant.
router.get('/health', async (req, res, next) => {
  try { res.json(await healthRepository.checkConnection()) } catch (error) { next(error) }
})

// Every resource has its own controller, with the same CRUD endpoints.
const resources = [
  ['animals', animalController],
  ['zones', zoneController],
  ['foods', foodController],
  ['purchases', purchaseController]
]
resources.forEach(([path, controller]) => {
  if (path === 'purchases') {
    router.get(`/${path}`, requireAuth, requireStaff, controller.list)
    router.get(`/${path}/:id`, requireAuth, requireStaff, controller.getOne)
    router.post(`/${path}`, requireAuth, requireStaff, controller.create)
    router.put(`/${path}/:id`, requireAuth, requireStaff, controller.update)
    router.delete(`/${path}/:id`, requireAuth, requireStaff, controller.remove)
    return
  }
  router.get(`/${path}`, controller.list)
  router.get(`/${path}/:id`, controller.getOne)
  router.post(`/${path}`, requireAuth, requireStaff, controller.create)
  router.put(`/${path}/:id`, requireAuth, requireStaff, controller.update)
  router.delete(`/${path}/:id`, requireAuth, requireStaff, controller.remove)
})

// Données liées en lecture seule et réservation de billets.
router.get('/users', requireAuth, requireStaff, foodController.listUsers)
router.get('/eats', animalController.listEats)
router.post('/bookings', requireAuth, requireVisitor, purchaseController.createBooking)

router.use((req, res) => res.status(404).json({ error: 'API route not found' }))

module.exports = router
