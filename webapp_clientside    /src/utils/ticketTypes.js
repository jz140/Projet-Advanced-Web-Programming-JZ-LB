// Text and benefits for each ticket type. Prices are read from the API data.
const details = {
  'Child Pass': {
    id: 'child',
    name: 'Child Ticket',
    ages: '3 to 12 years old included',
    perks: ['Full access to zones', 'Animations & animated snacks', 'Fun map included']
  },
  'Adult Pass': {
    id: 'adult',
    name: 'Adult Ticket',
    ages: 'From 13 years old',
    popular: true,
    perks: ['Unlimited access to all zones', 'Access to educational shows', 'Skip-the-line entry']
  },
  'Family Pass': {
    id: 'family',
    name: 'Family Pass',
    ages: 'For the whole family',
    perks: ['Advantageous combined ticket', 'Interactive mobile guide', '10% off in our restaurants']
  }
}

// Fix repeated words in older ticket records (for example, "Adult Pass Pass").
export function cleanType(type) {
  return (typeof type === 'string' ? type : '').replace(/\b(\w+)( \1)+\b/g, '$1')
}

// Get each ticket's current unit price from the latest purchase returned by the API.
export function getTicketTypes(purchasesData = []) {
  const latest = {}

  purchasesData.forEach(p => {
    const type = cleanType(p.ticket_type)
    if (!latest[type] || p.payement_date > latest[type].date) {
      latest[type] = {
        date: p.payement_date,
        unit: p.total_amount / p.quantity_ticket
      }
    }
  })

  return Object.keys(details)
    .filter(type => latest[type])
    .map(type => ({
      ...details[type],
      type,
      price: Math.round(latest[type].unit * 100) / 100,
      unit: 'per person'
    }))
}
