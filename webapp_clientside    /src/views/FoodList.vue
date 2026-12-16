<template>
  <div class="food-page">
    <PageHeader title="HappyZoo Food" :lead="foods.length + ' products in the kitchen stock.'">
      <div class="toolbar">
        <input v-model="search" type="search" class="field" placeholder="Search a food..." aria-label="Search a food">
        <router-link v-if="isEmployee" to="/foods/new" class="btn btn-orange">+ New food</router-link>
      </div>
    </PageHeader>

    <div class="container content">
      <!-- Présentation en TABLEAU -->
      <p v-if="loading || error" class="empty">{{ error || 'Loading food…' }}</p>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Food</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Unit weight</th>
              <th>Fed to</th>
              <th><span class="sr">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="food in filtered" :key="food.id_food">
              <td>
                <div class="name">
                  <img v-if="foodImage(food.name_food)" :src="foodImage(food.name_food)" :alt="food.name_food" class="thumb">
                  <span v-else class="thumb thumb-placeholder" aria-hidden="true"></span>
                  <div>
                    <strong>{{ food.name_food }}</strong>
                    <small>{{ food.description_food }}</small>
                  </div>
                </div>
              </td>
              <td class="price">{{ money(food.price_food) }}</td>
              <td class="stock">
                <span class="bar"><span :style="{ width: stockPercent(food) + '%' }"></span></span>
                {{ food.quantity_food }}
              </td>
              <td>{{ food.weight_food }} kg</td>
              <td>{{ eatersOf(food.id_food).length }} animals</td>
              <td><ActionButtons base="/foods" :id="food.id_food" @deleted="removeFood" /></td>
            </tr>
          </tbody>
        </table>
        <p v-if="!filtered.length" class="empty">No food matches your search.</p>
      </div>
    </div>
  </div>
</template>

<script>
import { money } from '@/utils/entities'
import { api } from '@/services/api'
import { foodImage } from '@/utils/entityImage'
import PageHeader from '@/components/PageHeader.vue'
import ActionButtons from '@/components/ActionButtons.vue'
import { authState } from '@/services/auth'

export default {
  name: 'FoodList',
  components: { PageHeader, ActionButtons },
  data() { return { foods: [], eats: [], search: '', loading: true, error: '', authState } },
  created() { this.loadData() },
  computed: {
    isEmployee() { return Boolean(this.authState.user && this.authState.user.function_user === 'Employee') },
    maxStock() { return Math.max(1, ...this.foods.map(f => Number(f.quantity_food) || 0)) },
    filtered() {
      const text = this.search.trim().toLowerCase()
      return this.foods.filter(f =>
        !text || String(f.name_food || '').toLowerCase().includes(text) || String(f.description_food || '').toLowerCase().includes(text)
      )
    }
  },
  methods: {
    money,
    async loadData() {
      try { [this.foods, this.eats] = await Promise.all([api.getAll('foods'), api.getAll('eats')]) }
      catch (error) { this.error = error.message }
      finally { this.loading = false }
    },
    removeFood(id) {
      this.foods = this.foods.filter(food => Number(food.id_food) !== Number(id))
    },
    eatersOf(id) { return this.eats.filter(e => Number(e.id_food) === Number(id)) },
    foodImage,
    stockPercent(food) { return Math.round((food.quantity_food / this.maxStock) * 100) }
  }
}
</script>

<style scoped>
.food-page { min-height: 100vh; padding-bottom: 60px; background: var(--meadow); }
.toolbar { display: flex; flex-wrap: wrap; gap: 12px; }
.field { width: 100%; max-width: 340px; padding: 12px 18px; border: none; border-radius: 999px; background: #fff; color: var(--forest); font-family: var(--font-body); font-size: 0.98rem; }
.content { padding-top: 36px; }

.table-wrap { overflow-x: auto; background: #fff; border-radius: var(--leaf-radius); box-shadow: var(--shadow); }
table { width: 100%; border-collapse: collapse; min-width: 820px; }
th { padding: 16px 20px; background: var(--forest); color: #fff; font-size: 0.85rem; text-align: left; }
td { padding: 16px 20px; border-bottom: 1px solid var(--line); vertical-align: middle; }
tbody tr:hover { background: var(--meadow); }
tbody tr:last-child td { border-bottom: none; }

.name { display: flex; align-items: center; gap: 14px; }
.thumb { flex-shrink: 0; width: 56px; height: 56px; object-fit: cover; border-radius: 16px 4px 16px 4px; }
.thumb-placeholder { background: var(--mint); }
.name strong { display: block; color: var(--forest); font-family: var(--font-display); font-size: 1.1rem; }
.name small { color: var(--muted); }
.price { color: var(--orange); font-family: var(--font-display); font-weight: 700; }

.stock { white-space: nowrap; font-weight: 700; color: var(--forest); }
.bar { display: inline-block; width: 90px; height: 8px; margin-right: 10px; overflow: hidden; background: var(--mint); border-radius: 999px; vertical-align: middle; }
.bar span { display: block; height: 100%; background: var(--green); border-radius: 999px; }

.empty { padding: 30px; color: var(--muted); text-align: center; }
.sr { position: absolute; left: -9999px; }
</style>
