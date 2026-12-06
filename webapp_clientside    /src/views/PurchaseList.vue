<template>
  <div class="purchase-page">
    <PageHeader
      title="HappyZoo Purchases"
      :lead="purchases.length + ' orders, ' + money(revenue) + ' collected.'"
    >
      <div class="toolbar">
        <select v-model="type" class="field" aria-label="Filter by ticket type">
          <option value="">All ticket types</option>
          <option v-for="t in types" :key="t" :value="t">{{ t }}</option>
        </select>
        <router-link to="/purchases/new" class="btn btn-orange">+ New purchase</router-link>
      </div>
    </PageHeader>

    <div class="container content">
      <!-- Présentation en BILLETS horizontaux -->
      <p v-if="loading || error" class="empty">{{ error || 'Loading purchases…' }}</p>
      <ul v-else class="stubs">
        <li v-for="p in filtered" :key="p.id_ticket" class="stub">
          <div class="stub-main">
            <h2>{{ p.quantity_ticket }} × {{ cleanType(p.ticket_type) }}</h2>
            <p>{{ formatDate(p.payement_date) }} · {{ p.payement_method }}</p>
            <p class="who">Customer: {{ userName(p.id_user) }}</p>
            <ActionButtons base="/purchases" :id="p.id_ticket" @deleted="removePurchase" />
          </div>

          <div class="stub-price">
            <small>#{{ p.id_ticket }}</small>
            <strong>{{ money(p.total_amount) }}</strong>
          </div>
        </li>
      </ul>
      <p v-if="!filtered.length" class="empty">No purchase for this ticket type.</p>
    </div>
  </div>
</template>

<script>
import { api } from '@/services/api'
import { cleanType } from '@/utils/ticketTypes'
import { money, formatDate, TICKET_TYPES } from '@/utils/entities'
import PageHeader from '@/components/PageHeader.vue'
import ActionButtons from '@/components/ActionButtons.vue'

export default {
  name: 'PurchaseList',
  components: { PageHeader, ActionButtons },
  data() { return { type: '', types: TICKET_TYPES, records: [], users: [], loading: true, error: '' } },
  created() { this.loadData() },
  computed: {
    purchases() {
      return [...this.records].sort((a, b) => String(b.payement_date).localeCompare(String(a.payement_date)))
    },
    filtered() {
      return this.purchases.filter(p => !this.type || cleanType(p.ticket_type) === this.type)
    },
    revenue() { return this.records.reduce((sum, p) => sum + Number(p.total_amount || 0), 0) }
  },
  methods: {
    cleanType, money, formatDate,
    async loadData() {
      try { [this.records, this.users] = await Promise.all([api.getAll('purchases'), api.getAll('users')]) }
      catch (error) { this.error = error.message }
      finally { this.loading = false }
    },
    removePurchase(id) {
      this.records = this.records.filter(purchase => Number(purchase.id_ticket) !== Number(id))
    },
    userName(id) { const user = this.users.find(u => Number(u.id_user) === Number(id)); return user ? user.name_user : '—' }
  }
}
</script>

<style scoped>
.purchase-page { min-height: 100vh; padding-bottom: 60px; background: var(--meadow); }
.toolbar { display: flex; flex-wrap: wrap; gap: 12px; }
.field { min-width: 210px; padding: 12px 18px; border: none; border-radius: 999px; background: #fff; color: var(--forest); font-family: var(--font-body); font-size: 0.98rem; cursor: pointer; }
.content { padding-top: 36px; }

.stubs { display: flex; flex-direction: column; gap: 22px; margin: 0; padding: 0; list-style: none; }

.stub { display: grid; grid-template-columns: 1fr 190px; background: #fff; border-radius: var(--leaf-radius); box-shadow: var(--shadow); }
.stub-main { padding: 22px 26px; }
.stub-main h2 { color: var(--forest); font-size: 1.4rem; }
.stub-main p { margin-top: 4px; color: var(--muted); font-size: 0.93rem; }
.stub-main .who { margin-bottom: 14px; }

/* ligne de découpe */
.stub-price { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; border-left: 2px dashed var(--line); }
.stub-price small { color: var(--muted); font-weight: 700; }
.stub-price strong { color: var(--orange); font-family: var(--font-display); font-size: 2rem; }

.empty { padding: 30px; color: var(--muted); text-align: center; }

@media (max-width: 700px) {
  .stub { grid-template-columns: 1fr; }
  .stub-price { padding: 16px; border-left: none; border-top: 2px dashed var(--line); }
}
</style>
