<template>
  <div class="show-page">
    <PageHeader
      :title="item ? detailTitle : 'Not found'"
      :lead="item ? detailSubtitle : 'This ' + config.label + ' does not exist.'"
    />

    <div class="container content">
      <p v-if="loading" class="missing">Loading…</p>
      <p v-else-if="error" class="missing">{{ error }}</p>
      <div class="top-row">
        <router-link :to="'/' + entity" class="btn btn-outline btn-sm">← Back to the list</router-link>
        <ActionButtons v-if="item" :base="'/' + entity" :id="itemId" hide-show @deleted="afterDelete" />
      </div>

      <article v-if="item" class="sheet" :class="{ 'no-art': !config.art }">
        <div v-if="config.art" class="sheet-art" :style="art.background ? { background: art.background } : {}">
          <img v-if="art.image" :src="art.image" :alt="detailTitle">
        </div>

        <dl class="sheet-rows">
          <div v-for="row in detailRows" :key="row.label" class="row" :class="{ full: row.full }">
            <dt>{{ row.label }}</dt>
            <dd>{{ row.value }}</dd>
          </div>
        </dl>
      </article>

      <section v-for="section in related" :key="section.title" class="related">
        <h2>{{ section.title }}</h2>
        <ul>
          <li v-for="it in section.items" :key="it.label">
            <router-link :to="it.to">
              <strong>{{ it.label }}</strong>
              <small>{{ it.note }}</small>
            </router-link>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script>
import { entities } from '@/utils/entities'
import { api } from '@/services/api'
import PageHeader from '@/components/PageHeader.vue'
import ActionButtons from '@/components/ActionButtons.vue'

export default {
  name: 'EntityShow',
  components: { PageHeader, ActionButtons },
  props: { entity: { type: String, required: true } },
  data() { return { item: null, loading: false, error: '', relatedData: { animals: [], zones: [], foods: [], eats: [], users: [] } } },
  computed: {
    config() { return entities[this.entity] },
    itemId() { return this.$route.params.id },
    detailTitle() { return this.config.title(this.item) },
    detailRows() {
      const rows = this.config.rows(this.item)
      if (this.entity === 'purchases') {
        const user = this.relatedData.users.find(row => Number(row.id_user) === Number(this.item.id_user))
        rows.push({ label: 'Customer', value: user ? user.name_user : '—' })
      }
      return rows
    },
    detailSubtitle() {
      if (this.entity === 'animals') {
        const zone = this.relatedData.zones.find(row => Number(row.id_zone) === Number(this.item.id_zone))
        return (zone ? zone.name_zone + ' · ' : '') + this.item.habitat_animal
      }
      return this.config.subtitle(this.item)
    },
    art() { return this.item && this.config.art ? this.config.art(this.item) : {} },
    related() {
      if (!this.item) return []
      const byId = (rows, key, id) => rows.find(row => Number(row[key]) === Number(id))
      let sections = []
      if (this.entity === 'animals') {
        const zone = byId(this.relatedData.zones, 'id_zone', this.item.id_zone)
        const diet = this.relatedData.eats.filter(e => Number(e.id_animal) === Number(this.item.id_animal)).map(e => {
          const food = byId(this.relatedData.foods, 'id_food', e.id_food)
          return food && { label: food.name_food, note: e.daily_quantity_kg == null ? '' : e.daily_quantity_kg + ' kg / day', to: '/foods/' + food.id_food }
        }).filter(Boolean)
        sections = [
          { title: 'Lives in', items: zone ? [{ label: zone.name_zone, note: zone.place_zone, to: '/zones/' + zone.id_zone }] : [] },
          { title: 'Diet', items: diet }
        ]
      } else if (this.entity === 'zones') {
        sections = [{ title: 'Animals living here', items: this.relatedData.animals.filter(a => Number(a.id_zone) === Number(this.item.id_zone)).map(a => ({ label: a.species_animal, note: a.gender_animal, to: '/animals/' + a.id_animal })) }]
      } else if (this.entity === 'foods') {
        const eaters = this.relatedData.eats.filter(e => Number(e.id_food) === Number(this.item.id_food)).map(e => {
          const animal = byId(this.relatedData.animals, 'id_animal', e.id_animal)
          return animal && { label: animal.species_animal, note: e.daily_quantity_kg == null ? '' : e.daily_quantity_kg + ' kg / day', to: '/animals/' + animal.id_animal }
        }).filter(Boolean)
        sections = [{ title: 'Eaten by', items: eaters }]
      }
      return sections.filter(section => section.items.length)
    }
  },
  watch: {
    entity: { immediate: true, handler() { this.loadItem() } },
    itemId() { this.loadItem() }
  },
  methods: {
    afterDelete() {
      this.$router.replace('/' + this.entity)
    },
    async loadItem() {
      this.loading = true
      this.error = ''
      try {
        this.item = await api.getOne(this.entity, this.itemId)
        if (this.entity === 'animals') {
          [this.relatedData.zones, this.relatedData.foods, this.relatedData.eats] = await Promise.all([api.getAll('zones'), api.getAll('foods'), api.getAll('eats')])
        } else if (this.entity === 'zones') this.relatedData.animals = await api.getAll('animals')
        else if (this.entity === 'foods') [this.relatedData.animals, this.relatedData.eats] = await Promise.all([api.getAll('animals'), api.getAll('eats')])
        else if (this.entity === 'purchases') this.relatedData.users = await api.getAll('users')
      }
      catch (error) { this.error = error.message; this.item = null }
      finally { this.loading = false }
    }
  }
}
</script>

<style scoped>
.show-page { min-height: 100vh; padding-bottom: 60px; background: var(--meadow); }
.content { padding-top: 32px; }

.top-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 26px;
}

.sheet {
  display: grid;
  grid-template-columns: 300px 1fr;
  overflow: hidden;
  background: #fff;
  border-radius: var(--leaf-radius);
  box-shadow: var(--shadow);
}

.sheet.no-art { grid-template-columns: 1fr; }
.sheet-art { display: grid; place-items: center; min-height: 260px; }
.sheet-art img { display: block; width: 100%; height: 100%; object-fit: cover; }

.sheet-rows {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  margin: 0;
  padding: 30px;
  align-content: start;
}

.row { padding: 12px 16px; background: var(--meadow); border-radius: 14px 4px 14px 4px; }
.row.full { grid-column: 1 / -1; }
dt { color: var(--muted); font-size: 0.78rem; font-weight: 700; }
dd { margin: 2px 0 0; color: var(--forest); font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; }

.related { margin-top: 38px; }
.related h2 { margin-bottom: 14px; color: var(--forest); font-size: 1.4rem; }
.related ul { display: flex; flex-wrap: wrap; gap: 12px; margin: 0; padding: 0; list-style: none; }
.related a {
  display: block;
  padding: 12px 20px;
  background: #fff;
  border-radius: 18px 5px 18px 5px;
  box-shadow: var(--shadow);
  transition: box-shadow 0.2s;
}
.related a:hover { box-shadow: 0 0 0 2px var(--green), var(--shadow); }
.related strong { display: block; color: var(--forest); }
.related small { color: var(--muted); }

@media (max-width: 760px) {
  .sheet { grid-template-columns: 1fr; }
  .sheet-art { min-height: 200px; }
  .sheet-rows { grid-template-columns: 1fr; }
}
</style>
