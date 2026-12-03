import { cleanType } from './ticketTypes'
import { zoneBackground } from './zoneStyle'
import { getAnimalImage } from './animalImage'
import { zoneImage, foodImage } from './entityImage'

// Small display helpers shared by lists, forms, and detail pages.
export const money = value => Number(value || 0).toFixed(2) + '€'

export function formatWeight(kg) {
  const weight = Number(kg || 0)
  return weight < 1 ? Math.round(weight * 1000) + ' g' : weight.toLocaleString('en-US') + ' kg'
}

export function formatDate(value) {
  if (!value) return '—'
  return new Date(String(value).replace(' ', 'T')).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

export const TICKET_TYPES = ['Child Pass', 'Adult Pass', 'Family Pass']

// This file describes form fields and display labels only.
// Actual records always come from the API.
export const entities = {
  animals: {
    label: 'animal',
    idField: 'id_animal',
    title: animal => animal.species_animal,
    subtitle: animal => animal.habitat_animal,
    art: animal => ({ image: getAnimalImage(animal.species_animal) }),
    fields: [
      { key: 'species_animal', label: 'Species', type: 'text', required: true },
      { key: 'gender_animal', label: 'Gender', type: 'select', options: ['Male', 'Female'] },
      { key: 'habitat_animal', label: 'Habitat', type: 'text' },
      { key: 'id_zone', label: 'Zone', type: 'select', required: true },
      { key: 'length_animal', label: 'Length (m)', type: 'number', step: '0.01' },
      { key: 'height_animal', label: 'Height (m)', type: 'number', step: '0.01' },
      { key: 'weight_animal', label: 'Weight (kg)', type: 'number', step: '0.01' },
      { key: 'description_animal', label: 'Description', type: 'textarea', full: true }
    ],
    rows: animal => [
      { label: 'Species', value: animal.species_animal },
      { label: 'Gender', value: animal.gender_animal },
      { label: 'Habitat', value: animal.habitat_animal },
      { label: 'Length', value: animal.length_animal + ' m' },
      { label: 'Height', value: animal.height_animal + ' m' },
      { label: 'Weight', value: formatWeight(animal.weight_animal) },
      { label: 'Description', value: animal.description_animal, full: true }
    ]
  },

  zones: {
    label: 'zone',
    idField: 'id_zone',
    title: zone => zone.name_zone || 'Unnamed zone',
    subtitle: zone => [zone.theme_zone, zone.place_zone].filter(Boolean).join(' · ') || 'Zoo habitat',
    art: zone => ({ image: zoneImage(zone.name_zone), background: zoneBackground(zone.id_zone) }),
    fields: [
      { key: 'name_zone', label: 'Name', type: 'text', required: true },
      { key: 'theme_zone', label: 'Theme', type: 'text' },
      { key: 'place_zone', label: 'Location', type: 'text' },
      { key: 'height_zone', label: 'Height (m)', type: 'number', step: '0.01' },
      { key: 'description_zone', label: 'Description', type: 'textarea', full: true }
    ],
    rows: zone => [
      { label: 'Name', value: zone.name_zone || 'Unnamed zone' },
      { label: 'Theme', value: zone.theme_zone },
      { label: 'Location', value: zone.place_zone },
      { label: 'Height', value: zone.height_zone + ' m' },
      { label: 'Description', value: zone.description_zone, full: true }
    ]
  },

  foods: {
    label: 'food',
    idField: 'id_food',
    title: food => food.name_food,
    subtitle: food => money(food.price_food) + ' per unit',
    art: food => ({ image: foodImage(food.name_food), background: 'linear-gradient(135deg, #5f7a2e, #a7c957)' }),
    fields: [
      { key: 'name_food', label: 'Name', type: 'text', required: true },
      { key: 'price_food', label: 'Price (€)', type: 'number', step: '0.01' },
      { key: 'quantity_food', label: 'Quantity in stock', type: 'number', step: '1' },
      { key: 'weight_food', label: 'Weight per unit (kg)', type: 'number', step: '0.01' },
      { key: 'description_food', label: 'Description', type: 'textarea', full: true }
    ],
    rows: food => [
      { label: 'Name', value: food.name_food },
      { label: 'Price', value: money(food.price_food) },
      { label: 'In stock', value: food.quantity_food + ' units' },
      { label: 'Weight per unit', value: food.weight_food + ' kg' },
      { label: 'Description', value: food.description_food, full: true }
    ]
  },

  purchases: {
    label: 'purchase',
    idField: 'id_ticket',
    title: purchase => 'Purchase #' + purchase.id_ticket,
    subtitle: purchase => purchase.quantity_ticket + ' × ' + cleanType(purchase.ticket_type) + ' · ' + formatDate(purchase.payement_date),
    fields: [
      { key: 'ticket_type', label: 'Ticket type', type: 'select', options: TICKET_TYPES, read: cleanType },
      { key: 'quantity_ticket', label: 'Quantity', type: 'number', step: '1' },
      { key: 'total_amount', label: 'Total amount (€)', type: 'number', step: '0.01' },
      { key: 'payement_method', label: 'Payment method', type: 'select', options: ['Credit Card', 'Cash'] },
      { key: 'payement_date', label: 'Payment date', type: 'datetime-local', read: value => String(value).replace(' ', 'T').slice(0, 16) },
      { key: 'id_user', label: 'Customer', type: 'select' }
    ],
    rows: purchase => [
      { label: 'Ticket type', value: cleanType(purchase.ticket_type) },
      { label: 'Quantity', value: purchase.quantity_ticket },
      { label: 'Unit price', value: money(purchase.total_amount / purchase.quantity_ticket) },
      { label: 'Total amount', value: money(purchase.total_amount) },
      { label: 'Payment method', value: purchase.payement_method },
      { label: 'Payment date', value: formatDate(purchase.payement_date) }
    ]
  }
}
