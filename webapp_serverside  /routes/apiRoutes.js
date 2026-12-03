const express = require('express')
const entityController = require('../controllers/entityController')
const { createBooking } = require('../controllers/bookingController')
const { checkDatabase } = require('../controllers/healthController')

const router = express.Router()

// Une route associe une URL + une méthode HTTP au contrôleur correspondant.
router.get('/health', checkDatabase)

// Les quatre ressources modifiables partagent les mêmes routes CRUD.
Object.keys(entityController.entities).forEach(entity => {
  router.get(`/${entity}`, entityController.list(entity))
  router.get(`/${entity}/:id`, entityController.getOne(entity))
  router.post(`/${entity}`, entityController.create(entity))
  router.put(`/${entity}/:id`, entityController.update(entity))
  router.delete(`/${entity}/:id`, entityController.remove(entity))
})

// Données liées en lecture seule et réservation de billets.
router.get('/users', entityController.listUsers)
router.get('/eats', entityController.listEats)
router.post('/bookings', createBooking)

router.use((req, res) => res.status(404).json({ error: 'API route not found' }))

module.exports = router
