<template>
  <div v-if="authState.user" class="account-page">
    <PageHeader title="My account" :lead="'Welcome, ' + authState.user.name_user + '.'" />

    <main class="container account-content">
      <section class="account-card">
        <h2>Account details</h2>
        <p><strong>Name:</strong> {{ authState.user.name_user }}</p>
        <p><strong>Email:</strong> {{ authState.user.email_user }}</p>
        <p><strong>Account type:</strong> {{ authState.user.function_user }}</p>
      </section>

      <section v-if="isClient" id="purchase-history" class="account-card">
        <div class="section-heading">
          <h2>Purchase history</h2>
          <router-link to="/tickets" class="btn btn-orange btn-sm">Book tickets</router-link>
        </div>

        <p v-if="loading" class="muted">Loading your purchases…</p>
        <p v-else-if="error" class="account-error" role="alert">{{ error }}</p>
        <p v-else-if="!orders.length" class="muted">You do not have any purchases yet.</p>

        <ul v-else class="orders">
          <li v-for="order in orders" :key="order.key" class="order">
            <div class="order-heading">
              <div>
                <strong>{{ order.booking_reference || ('Purchase #' + order.id_ticket) }}</strong>
                <small>Purchased {{ formatPurchaseDate(order.payement_date) }}</small>
                <small>Visit date: {{ formatVisitDate(order.visit_date) }}</small>
              </div>
              <strong class="order-total">{{ money(order.total_amount) }}€</strong>
            </div>
            <ul class="order-lines">
              <li v-for="line in order.lines" :key="line.id_ticket">
                {{ line.quantity_ticket }} × {{ cleanType(line.ticket_type) }} — {{ money(line.total_amount) }}€
              </li>
            </ul>
          </li>
        </ul>
      </section>
    </main>
  </div>
  <div v-else class="account-page">
    <main class="container account-content">
      <p class="muted">Loading your account…</p>
    </main>
  </div>
</template>

<script>
import PageHeader from '@/components/PageHeader.vue'
import { api } from '@/services/api'
import { authState } from '@/services/auth'
import { cleanType } from '@/utils/ticketTypes'

export default {
  name: 'AccountView',
  components: { PageHeader },
  data() { return { authState, purchases: [], loading: true, error: '' } },
  computed: {
    isClient() {
      return Boolean(this.authState.user && this.authState.user.function_user === 'Client')
    },
    orders() {
      const grouped = new Map()
      for (const purchase of this.purchases) {
        const key = purchase.booking_reference || `ticket-${purchase.id_ticket}`
        if (!grouped.has(key)) {
          grouped.set(key, {
            key,
            booking_reference: purchase.booking_reference,
            id_ticket: purchase.id_ticket,
            payement_date: purchase.payement_date,
            visit_date: purchase.visit_date,
            total_amount: 0,
            lines: []
          })
        }
        const order = grouped.get(key)
        order.total_amount += Number(purchase.total_amount || 0)
        order.lines.push(purchase)
      }
      return [...grouped.values()].sort((a, b) => String(b.payement_date).localeCompare(String(a.payement_date)))
    }
  },
  created() {
    if (this.isClient) this.loadPurchases()
    else this.loading = false
  },
  methods: {
    cleanType,
    money(value) { return Number(value || 0).toFixed(2) },
    formatPurchaseDate(value) {
      if (!value) return '—'
      return new Date(String(value).replace(' ', 'T')).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    },
    formatVisitDate(value) {
      if (!value) return '—'
      return new Date(value + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    },
    async loadPurchases() {
      try { this.purchases = await api.getMyPurchases() }
      catch (error) { this.error = error.message }
      finally { this.loading = false }
    }
  }
}
</script>

<style scoped>
.account-page { min-height: 70vh; padding-bottom: 60px; background: var(--meadow); }
.account-content { display: grid; gap: 24px; padding-top: 32px; }
.account-card { padding: 26px; border-radius: var(--leaf-radius); background: #fff; box-shadow: var(--shadow); }
.account-card h2 { margin-bottom: 16px; color: var(--forest); }
.account-card > p + p { margin-top: 6px; }
.section-heading, .order-heading { display: flex; align-items: center; justify-content: space-between; gap: 18px; }
.orders, .order-lines { margin: 0; padding: 0; list-style: none; }
.orders { display: grid; gap: 16px; }
.order { padding: 18px; border: 1px solid var(--line); border-radius: 16px; }
.order-heading small { display: block; margin-top: 3px; color: var(--muted); }
.order-total { color: var(--orange-dark); font-size: 1.2rem; }
.order-lines { display: grid; gap: 4px; margin-top: 14px; color: var(--muted); }
.muted { color: var(--muted); }
.account-error { color: #922b22; }
@media (max-width: 520px) { .section-heading, .order-heading { align-items: flex-start; flex-direction: column; } }
</style>
