<script>
import { getTicketTypes, cleanType } from '@/utils/ticketTypes'
import { api } from '@/services/api'
import { authState } from '@/services/auth'
import PageHeader from '@/components/PageHeader.vue'
import TicketStub from '@/components/TicketStub.vue'
import ConfirmationDialog from '@/components/ConfirmationDialog.vue'

const MAX_QTY = 20

export default {
  name: 'TicketsPage',

  components: { PageHeader, TicketStub, ConfirmationDialog },

  data() {
    const tickets = []

    const qty = {}
    tickets.forEach(t => { qty[t.id] = 0 })

    return {
      tickets,
      qty,
      date: new Date().toISOString().slice(0, 10),
      today: new Date().toISOString().slice(0, 10),
      booked: false,
      reference: '',
      purchases: [],
      loadingHistory: true,
      bookingError: '',
      bookingInProgress: false,
      bookingConfirmOpen: false,
      ticketLoading: true,
      confirmedLines: [],
      confirmedDate: '',
      confirmedTotal: 0
    }
  },

  created() { this.loadPageData() },

  computed: {
    currentUser() { return authState.user },
    lines() {
      return this.tickets
        .filter(t => this.qty[t.id] > 0)
        .map(t => ({ id: t.id, type: t.type, label: t.name, qty: this.qty[t.id], total: this.qty[t.id] * t.price }))
    },

    ticketCount() {
      return Object.values(this.qty).reduce((a, b) => a + b, 0)
    },

    total() {
      const sum = this.lines.reduce((acc, l) => acc + l.total, 0)
      return Math.round(sum * 100) / 100
    },

    canBook() {
      return this.ticketCount > 0 && !!this.date
    },

    history() {
      return [...this.purchases].sort((a, b) => String(b.payement_date).localeCompare(String(a.payement_date)))
    }
  },

  watch: {
    qty: { deep: true, handler() { this.saveCart() } },
    date() { this.saveCart() }
  },

  methods: {
    cleanType,

    async loadPageData() {
      this.ticketLoading = true
      const savedCart = this.readCart()
      try {
        const catalog = await api.getTicketPrices()
        this.tickets = getTicketTypes(catalog)
        const quantities = {}
        this.tickets.forEach(ticket => { quantities[ticket.id] = 0 })
        this.qty = quantities
        this.restoreCart(savedCart)
        await this.loadHistory()
      } catch (error) {
        this.bookingError = error.message
      } finally {
        this.ticketLoading = false
      }
    },

    readCart() {
      try {
        return JSON.parse(localStorage.getItem('happyzoo_ticket_cart') || '{}')
      } catch (error) {
        localStorage.removeItem('happyzoo_ticket_cart')
        return {}
      }
    },

    restoreCart(saved = {}) {
      const savedQty = saved.qty || {}
      const restored = {}
      this.tickets.forEach(ticket => {
        restored[ticket.id] = Math.min(MAX_QTY, Math.max(0, Number(savedQty[ticket.id]) || 0))
      })
      this.qty = restored
      if (typeof saved.date === 'string' && saved.date >= this.today) this.date = saved.date
    },

    saveCart() {
      if (typeof localStorage === 'undefined' || this.booked) return
      localStorage.setItem('happyzoo_ticket_cart', JSON.stringify({ date: this.date, qty: this.qty }))
    },

    clearCart() {
      localStorage.removeItem('happyzoo_ticket_cart')
      const empty = {}
      this.tickets.forEach(ticket => { empty[ticket.id] = 0 })
      this.qty = empty
    },

    async loadHistory() {
      if (!authState.user || authState.user.function_user !== 'Client') {
        this.purchases = []
        this.loadingHistory = false
        return
      }
      try { this.purchases = await api.getMyPurchases() }
      catch (error) { this.bookingError = error.message }
      finally {
        this.loadingHistory = false
      }
    },

    change(id, delta) {
      this.qty[id] = Math.min(MAX_QTY, Math.max(0, this.qty[id] + delta))
    },

    askToBook() {
      if (!authState.user) {
        this.$router.push({ name: 'Login', query: { redirect: '/tickets' } })
        return
      }
      if (this.canBook) this.bookingConfirmOpen = true
    },

    async book() {
      if (!this.canBook || this.bookingInProgress) return
      if (!authState.user) {
        this.$router.push({ name: 'Login', query: { redirect: '/tickets' } })
        return
      }
      const purchasedLines = this.lines.map(line => ({ ...line }))
      const visitDate = this.date
      this.bookingInProgress = true
      this.bookingError = ''
      try {
        const result = await api.book({
          date: visitDate,
          lines: purchasedLines.map(line => ({ ticket_type: line.type, quantity_ticket: line.qty }))
        })
        this.reference = result.reference
        this.confirmedLines = result.lines.map(line => {
          const ticket = this.tickets.find(item => item.type === line.ticket_type)
          return {
            id: ticket ? ticket.id : line.ticket_type,
            label: ticket ? ticket.name : cleanType(line.ticket_type),
            qty: line.quantity_ticket,
            total: Number(line.total_amount)
          }
        })
        this.confirmedDate = result.visit_date
        this.confirmedTotal = Number(result.total_amount)
        this.booked = true
        this.bookingConfirmOpen = false
        this.clearCart()
        await this.loadHistory()
      } catch (error) {
        this.bookingConfirmOpen = false
        this.bookingError = error.message
      }
      finally { this.bookingInProgress = false }
    },

    reset() {
      this.clearCart()
      this.booked = false
    },

    formatDate(value) {
      return new Date(value + 'T12:00:00').toLocaleDateString('en-GB', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      })
    },

    formatPurchaseDate(value) {
      return new Date(value.replace(' ', 'T')).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric'
      })
    }
  }
}
</script>

<template>
  <div class="tickets-page">

    <PageHeader
      title="Tickets"
      lead="Choose your date and your tickets. Buying in advance means no waiting at the entrance."
    />

    <div class="container layout">

      <!-- Colonne de gauche : choix -->
      <div class="choices">

        <section class="block">
          <h2>1. Pick a date</h2>
          <label class="date-field">
            <span>Day of your visit</span>
            <input v-model="date" type="date" :min="today">
          </label>
        </section>

        <section class="block">
          <h2>2. Add tickets to your cart</h2>
          <p v-if="ticketLoading" class="hint">Loading ticket prices…</p>
          <div v-else class="stubs">
            <TicketStub v-for="ticket in tickets" :key="ticket.id" :ticket="ticket">
              <div class="stepper">
                <button
                  type="button"
                  :aria-label="'Remove one ' + ticket.name"
                  :disabled="qty[ticket.id] === 0"
                  @click="change(ticket.id, -1)"
                >−</button>
                <output>{{ qty[ticket.id] }}</output>
                <button
                  type="button"
                  :aria-label="'Add one ' + ticket.name"
                  @click="change(ticket.id, 1)"
                >+</button>
              </div>
            </TicketStub>
          </div>
        </section>

        <!-- Historique : chargé depuis l'API -->
        <section class="block">
          <h2>Recent purchases</h2>
          <p v-if="!currentUser" class="hint">Sign in to see your purchase history. <router-link to="/login">Sign in</router-link></p>
          <p v-else-if="loadingHistory || bookingError" class="hint">{{ bookingError || 'Loading purchases…' }}</p>
          <ul class="history">
            <li v-for="p in history" :key="p.id_ticket" class="history-row">
              <div class="history-main">
                <strong>{{ p.quantity_ticket }} × {{ cleanType(p.ticket_type) }}</strong>
                <small>{{ formatPurchaseDate(p.payement_date) }} · Visit {{ p.visit_date || '—' }} · {{ p.payement_method }}</small>
              </div>
              <span class="history-amount">{{ p.total_amount }}€</span>
            </li>
          </ul>
        </section>

      </div>

      <!-- Colonne de droite : récapitulatif -->
      <aside class="summary">

        <template v-if="!booked">
          <h2>Your cart</h2>

          <p v-if="ticketLoading" class="hint">Loading ticket prices…</p>
          <p v-if="!lines.length" class="hint">
            Add at least one ticket to your cart to continue.
          </p>

          <ul v-else class="lines">
            <li v-for="line in lines" :key="line.id">
              <span>{{ line.qty }} × {{ line.label }}</span>
              <strong>{{ line.total }}€</strong>
            </li>
          </ul>

          <p v-if="lines.length && date" class="when">{{ formatDate(date) }}</p>

          <div class="total">
            <span>Total</span>
            <strong>{{ total }}€</strong>
          </div>

          <p v-if="bookingError" class="hint error">{{ bookingError }}</p>
          <button type="button" class="btn btn-orange full" :disabled="!canBook || bookingInProgress" @click="askToBook">
            {{ bookingInProgress ? 'Booking…' : (currentUser ? 'Continue to confirmation' : 'Sign in to checkout') }}
          </button>
        </template>

        <!-- Confirmation -->
        <template v-else>
          <h2>Purchase confirmed</h2>
          <p class="when">Reference <strong>{{ reference }}</strong></p>
          <p class="when">{{ formatDate(confirmedDate) }}</p>

          <ul class="lines">
            <li v-for="line in confirmedLines" :key="line.id">
              <span>{{ line.qty }} × {{ line.label }}</span>
              <strong>{{ line.total }}€</strong>
            </li>
          </ul>

          <div class="total">
            <span>Total</span>
            <strong>{{ confirmedTotal }}€</strong>
          </div>

          <button type="button" class="btn btn-outline full" @click="reset">New booking</button>
          <router-link to="/" class="btn btn-green full">Back to home</router-link>
        </template>

        <div class="open-hours">
          <strong>Open every day</strong>
          <span>09:30 to 18:30, last entry at 17:00</span>
        </div>

      </aside>

    </div>
    <ConfirmationDialog
      :open="bookingConfirmOpen"
      title="Confirm your booking?"
      :message="'Book ' + ticketCount + ' ticket(s) for ' + formatDate(date) + ' for a total of ' + total.toFixed(2) + '€?'"
      confirm-text="Confirm booking"
      busy-text="Booking…"
      :busy="bookingInProgress"
      @confirm="book"
      @cancel="bookingConfirmOpen = false"
    />
  </div>
</template>

<style scoped>
.tickets-page {
  min-height: 100vh;
  padding-bottom: 60px;
  background: var(--meadow);
  --notch: var(--meadow);
}

.layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 36px;
  align-items: start;
  padding-top: 44px;
}

.block {
  margin-bottom: 42px;
}

.block h2 {
  margin-bottom: 18px;
  color: var(--forest);
  font-size: 1.5rem;
}

/* Date */

.date-field {
  display: inline-flex;
  flex-direction: column;
  gap: 6px;
  color: var(--muted);
  font-weight: 700;
  font-size: 0.9rem;
}

.date-field input {
  padding: 12px 18px;
  border: 2px solid var(--line);
  border-radius: 999px;
  background: #fff;
  color: var(--forest);
  font-family: var(--font-body);
  font-size: 1rem;
}

/* Billets */

.stubs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 26px;
}

/* Boutons + / - */

.stepper {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.stepper button {
  width: 34px;
  height: 34px;
  border: 2px solid var(--green);
  border-radius: 50%;
  background: #fff;
  color: var(--green);
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.stepper button:hover:not(:disabled) {
  background: var(--green);
  color: #fff;
}

.stepper button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.stepper output {
  min-width: 22px;
  text-align: center;
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--forest);
}

/* Historique */

.history {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.history-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  background: #fff;
  border-radius: 20px 5px 20px 5px;
  box-shadow: var(--shadow);
}

.history-main strong {
  display: block;
  color: var(--forest);
}

.history-main small {
  color: var(--muted);
}

.history-amount {
  color: var(--orange);
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 700;
}

/* Récapitulatif */

.summary {
  position: sticky;
  top: 90px;
  padding: 28px;
  background: #fff;
  border-radius: var(--leaf-radius);
  box-shadow: var(--shadow);
}

.summary h2 {
  margin-bottom: 16px;
  color: var(--forest);
  font-size: 1.5rem;
}

.hint {
  color: var(--muted);
  font-size: 0.93rem;
}

.lines {
  margin: 0;
  padding: 0;
  list-style: none;
}

.lines li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 0;
  border-bottom: 1px solid var(--line);
  font-size: 0.93rem;
}

.when {
  margin-top: 12px;
  color: var(--muted);
  font-size: 0.93rem;
}

.total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: 18px 0;
  font-weight: 700;
}

.total strong {
  color: var(--orange);
  font-family: var(--font-display);
  font-size: 2.2rem;
}

.full {
  width: 100%;
  margin-top: 10px;
}

.open-hours {
  margin-top: 22px;
  padding-top: 16px;
  border-top: 2px dashed var(--line);
  color: var(--muted);
  font-size: 0.88rem;
}

.open-hours strong {
  display: block;
  color: var(--forest);
}

@media (max-width: 960px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .summary {
    position: static;
  }
}
</style>
