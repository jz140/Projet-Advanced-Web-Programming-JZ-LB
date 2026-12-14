<template>
  <div class="statistics-page">
    <PageHeader
      title="Animal Statistics"
      lead="Explore the animals in our care, their measurements, and how they are distributed across habitats."
    />

    <main class="container statistics-content">
      <div class="toolbar-row">
        <p class="updated-label">Statistics are calculated from the current zoo records.</p>
        <button class="btn btn-outline btn-sm" type="button" :disabled="loading" @click="loadStatistics">
          {{ loading ? 'Refreshing…' : 'Refresh statistics' }}
        </button>
      </div>

      <p v-if="loading && !statistics" class="state-message">Loading animal statistics…</p>
      <p v-else-if="error" class="state-message error" role="alert">{{ error }}</p>

      <template v-else-if="statistics">
        <section class="summary-grid" aria-label="Zoo animal summary">
          <article class="summary-card">
            <span class="card-label">Animals in the zoo</span>
            <strong>{{ number(statistics.summary.total_animals, 0) }}</strong>
            <small>individual animal records</small>
          </article>
          <article class="summary-card">
            <span class="card-label">Average weight</span>
            <strong>{{ measurement(statistics.summary.average_weight, 'kg') }}</strong>
            <small>animals with a recorded weight</small>
          </article>
          <article class="summary-card">
            <span class="card-label">Average height</span>
            <strong>{{ measurement(statistics.summary.average_height, 'm') }}</strong>
            <small>animals with a recorded height</small>
          </article>
          <article class="summary-card">
            <span class="card-label">Occupied zones</span>
            <strong>{{ number(statistics.summary.occupied_zones, 0) }}<span class="of-total"> / {{ statistics.zones.length }}</span></strong>
            <small>zones with at least one animal</small>
          </article>
        </section>

        <section class="panel zone-panel">
          <div class="panel-heading">
            <div>
              <span class="eyebrow">HABITAT OVERVIEW</span>
              <h2>Animals by zone</h2>
            </div>
            <span class="panel-total">{{ number(statistics.summary.total_animals, 0) }} total</span>
          </div>

          <div v-if="statistics.zones.length" class="zone-chart">
            <div v-for="zone in statistics.zones" :key="zone.id_zone" class="zone-row">
              <div class="zone-label">
                <strong>{{ zone.name_zone }}</strong>
                <span>{{ number(zone.animal_count, 0) }} {{ Number(zone.animal_count) === 1 ? 'animal' : 'animals' }}</span>
              </div>
              <div class="bar-track" role="img" :aria-label="`${zone.name_zone}: ${zone.animal_count} animals`">
                <div class="bar-fill" :style="{ width: zoneBarWidth(zone.animal_count) }"></div>
              </div>
              <span class="zone-average">Avg. {{ measurement(zone.average_weight, 'kg') }}</span>
            </div>
          </div>
          <p v-else class="empty-state">There are no zones in the database yet.</p>
          <p class="footnote">Average weight is calculated from animals in each zone with a weight recorded.</p>
        </section>

        <section class="panel species-panel">
          <div class="panel-heading">
            <div>
              <span class="eyebrow">SPECIES BREAKDOWN</span>
              <h2>Statistics by species</h2>
            </div>
            <span class="panel-total">{{ statistics.species.length }} species</span>
          </div>

          <div v-if="statistics.species.length" class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Species</th>
                  <th scope="col">Animals</th>
                  <th scope="col">Average weight</th>
                  <th scope="col">Average height</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="species in statistics.species" :key="species.species_animal || 'unspecified'">
                  <th scope="row">{{ species.species_animal || 'Unspecified' }}</th>
                  <td>{{ number(species.animal_count, 0) }}</td>
                  <td>{{ measurement(species.average_weight, 'kg') }}</td>
                  <td>{{ measurement(species.average_height, 'm') }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="empty-state">There are no animal records yet.</p>
          <p class="footnote">
            {{ number(statistics.summary.animals_without_weight, 0) }} animals have no weight recorded;
            {{ number(statistics.summary.animals_without_height, 0) }} have no height recorded.
          </p>
        </section>
      </template>
    </main>
  </div>
</template>

<script>
import PageHeader from '@/components/PageHeader.vue'
import { api } from '@/services/api'

export default {
  name: 'AnimalStatistics',
  components: { PageHeader },
  data() {
    return { statistics: null, loading: true, error: '' }
  },
  created() {
    this.loadStatistics()
  },
  methods: {
    async loadStatistics() {
      this.loading = true
      this.error = ''
      try {
        this.statistics = await api.getAnimalStatistics()
      } catch (error) {
        this.error = `Could not load animal statistics. ${error.message}`
      } finally {
        this.loading = false
      }
    },
    number(value, digits = 1) {
      if (value === null || value === undefined || value === '') return '—'
      const parsed = Number(value)
      return Number.isFinite(parsed) ? parsed.toLocaleString('en-GB', { maximumFractionDigits: digits }) : '—'
    },
    measurement(value, unit) {
      const formatted = this.number(value, 2)
      return formatted === '—' ? formatted : `${formatted} ${unit}`
    },
    zoneBarWidth(count) {
      const maximum = Math.max(0, ...this.statistics.zones.map(zone => Number(zone.animal_count) || 0))
      if (!maximum || !Number(count)) return '0%'
      return `${Math.max(4, Number(count) / maximum * 100)}%`
    }
  }
}
</script>

<style scoped>
.statistics-page { min-height: 100vh; padding-bottom: 64px; background: var(--meadow); }
.statistics-content { display: grid; gap: 24px; padding-top: 30px; }
.toolbar-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.updated-label, .footnote { color: var(--muted); font-size: .9rem; }
.summary-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.summary-card, .panel { background: #fff; border: 1px solid var(--line); border-radius: var(--leaf-radius); box-shadow: var(--shadow); }
.summary-card { display: grid; gap: 8px; padding: 22px; }
.card-label, .eyebrow { color: var(--muted); font-size: .76rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
.summary-card > strong { color: var(--forest); font-family: var(--font-display); font-size: clamp(1.7rem, 3vw, 2.25rem); line-height: 1.15; }
.summary-card small { color: var(--muted); }
.of-total { color: var(--muted); font-family: var(--font-body); font-size: 1rem; }
.panel { padding: 26px; }
.panel-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
.panel-heading h2 { margin-top: 5px; color: var(--forest); font-size: 1.45rem; }
.panel-total { padding: 7px 12px; border-radius: 999px; background: var(--mint); color: var(--forest); font-size: .85rem; font-weight: 800; white-space: nowrap; }
.zone-chart { display: grid; gap: 17px; }
.zone-row { display: grid; grid-template-columns: minmax(125px, 1.1fr) minmax(100px, 3fr) minmax(120px, .9fr); align-items: center; gap: 16px; }
.zone-label strong { display: block; color: var(--ink); font-size: .96rem; }
.zone-label span { color: var(--muted); font-size: .82rem; }
.bar-track { height: 13px; overflow: hidden; border-radius: 999px; background: #edf2eb; }
.bar-fill { height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--green), #8aba72); transition: width .3s ease; }
.zone-average { color: var(--muted); font-size: .83rem; text-align: right; }
.table-scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; text-align: left; }
th, td { padding: 13px 15px; border-bottom: 1px solid var(--line); }
thead th { color: var(--muted); font-size: .76rem; letter-spacing: .06em; text-transform: uppercase; }
tbody th { color: var(--forest); font-weight: 800; }
tbody td { color: var(--ink); }
tbody tr:last-child th, tbody tr:last-child td { border-bottom: 0; }
.footnote { margin-top: 20px; }
.state-message, .empty-state { padding: 24px; color: var(--muted); text-align: center; }
.error { color: #922b22; }
@media (max-width: 760px) {
  .summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .zone-row { grid-template-columns: 1fr auto; gap: 8px 14px; }
  .bar-track { grid-column: 1 / 2; grid-row: 2; }
  .zone-average { grid-column: 2; grid-row: 2; }
}
@media (max-width: 500px) {
  .toolbar-row { align-items: flex-start; flex-direction: column; }
  .summary-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
  .summary-card { padding: 16px; }
  .summary-card small { font-size: .78rem; }
  .panel { padding: 19px; }
  .panel-heading { align-items: flex-start; }
  th, td { padding: 11px 9px; font-size: .84rem; }
}
</style>
