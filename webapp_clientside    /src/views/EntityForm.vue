<template>
  <div class="form-page">
    <PageHeader
      :title="isEdit ? 'Edit ' + config.label : 'New ' + config.label"
      lead="Complete the details, then save them to the zoo database."
    />

    <div class="container content">
      <p v-if="loading" class="missing">Loading…</p>
      <p v-else-if="error" class="missing">{{ error }}</p>
      <p v-else-if="isEdit && !item" class="missing">This {{ config.label }} does not exist.</p>

      <form v-else class="form-card" @submit.prevent="askToSave">
        <div
          v-for="field in config.fields"
          :key="field.key"
          class="field"
          :class="{ full: field.full }"
        >
          <label :for="'f-' + field.key">
            {{ field.label }}<span v-if="field.required" class="req"> *</span>
          </label>

          <template v-if="field.type === 'select'">
            <select :id="'f-' + field.key" v-model="form[field.key]" :required="field.required">
              <option value="" disabled>Choose…</option>
              <option v-for="o in options(field)" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
          </template>
          <template v-else-if="field.type === 'textarea'">
            <textarea :id="'f-' + field.key" v-model="form[field.key]" rows="4" :required="field.required"></textarea>
          </template>
          <template v-else>
            <input
              :id="'f-' + field.key"
              v-model="form[field.key]"
              :type="field.type"
              :step="field.step"
              :required="field.required"
            >
          </template>
          <small v-if="field.key === 'id_zone' && !loading && !choices.zones.length" class="field-help">
            No zones exist yet. Create a zone first, then add the animal.
          </small>
        </div>

        <div class="buttons">
          <button type="submit" class="btn btn-orange" :disabled="saving">{{ saving ? 'Saving…' : 'Save' }}</button>
          <router-link :to="isEdit ? '/' + entity + '/' + $route.params.id : '/' + entity" class="btn btn-outline">Cancel</router-link>
        </div>
      </form>
    </div>
    <ConfirmationDialog
      :open="saveConfirmOpen"
      :title="isEdit ? 'Save these changes?' : 'Create this ' + config.label + '?'"
      :message="isEdit ? 'The updated information will be saved to the zoo database.' : 'This new ' + config.label + ' will be added to the zoo database.'"
      :confirm-text="isEdit ? 'Save changes' : 'Create'"
      busy-text="Saving…"
      :busy="saving"
      @confirm="saveForm"
      @cancel="saveConfirmOpen = false"
    />
  </div>
</template>

<script>
import { entities } from '@/utils/entities'
import { api } from '@/services/api'
import PageHeader from '@/components/PageHeader.vue'
import ConfirmationDialog from '@/components/ConfirmationDialog.vue'

export default {
  name: 'EntityForm',
  components: { PageHeader, ConfirmationDialog },
  props: { entity: { type: String, required: true } },

  data() {
    return { form: {}, item: null, choices: { zones: [], users: [] }, loading: false, saving: false, error: '', saveConfirmOpen: false }
  },

  computed: {
    config() { return entities[this.entity] },
    isEdit() { return !!this.$route.params.id },
    // change quand on passe d'un formulaire à un autre (même composant réutilisé)
    sourceKey() { return this.entity + ':' + (this.$route.params.id || 'new') }
  },

  watch: {
    sourceKey: {
      immediate: true,
      async handler() { await this.loadItem() }
    }
  },

  methods: {
    async loadItem() {
      this.error = ''
      this.loading = true
      this.item = null
      try {
        const tasks = []
        if (this.isEdit) tasks.push(api.getOne(this.entity, this.$route.params.id).then(item => { this.item = item }))
        if (this.entity === 'animals') tasks.push(api.getAll('zones').then(zones => { this.choices.zones = zones }))
        if (this.entity === 'purchases') tasks.push(api.getAll('users').then(users => { this.choices.users = users }))
        await Promise.all(tasks)
      } catch (error) {
        this.error = error.message
      }
      this.form = this.buildForm()
      this.loading = false
    },
    buildForm() {
      const form = {}
      this.config.fields.forEach(f => {
        let value = this.item ? this.item[f.key] : ''
        if (this.item && f.read) value = f.read(value)
        form[f.key] = value
      })
      return form
    },

    options(field) {
      if (field.key === 'id_zone') return this.choices.zones.map(zone => ({ value: zone.id_zone, label: zone.name_zone }))
      if (field.key === 'id_user') return this.choices.users.map(user => ({ value: user.id_user, label: user.name_user }))
      return field.options.map(o => (typeof o === 'object' ? o : { value: o, label: o }))
    },

    askToSave() {
      this.error = ''
      this.saveConfirmOpen = true
    },
    async saveForm() {
      this.saving = true
      this.error = ''
      const payload = {}
      this.config.fields.forEach(field => {
        const value = this.form[field.key]
        payload[field.key] = field.type === 'number' && value !== '' ? Number(value) : value
      })
      if (this.entity === 'purchases' && payload.payement_date) payload.payement_date = payload.payement_date.replace('T', ' ') + ':00'
      try {
        const saved = this.isEdit
          ? await api.update(this.entity, this.$route.params.id, payload)
          : await api.create(this.entity, payload)
        this.saveConfirmOpen = false
        await this.$router.push('/' + this.entity + '/' + saved[this.config.idField])
      } catch (error) {
        this.saveConfirmOpen = false
        this.error = error.message
      } finally {
        this.saving = false
      }
    }
  }
}
</script>

<style scoped>
.form-page { min-height: 100vh; padding-bottom: 60px; background: var(--meadow); }
.content { padding-top: 40px; }
.missing { color: var(--muted); font-size: 1.1rem; }

.form-card {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px 24px;
  max-width: 820px;
  padding: 34px;
  background: #fff;
  border-radius: var(--leaf-radius);
  box-shadow: var(--shadow);
}

.field { display: flex; flex-direction: column; gap: 6px; }
.field.full { grid-column: 1 / -1; }
label { color: var(--forest); font-size: 0.9rem; font-weight: 700; }
.req { color: var(--orange); }
.field-help { color: #b4372c; font-size: 0.85rem; }

input, select, textarea {
  padding: 12px 16px;
  border: 2px solid var(--line);
  border-radius: 14px 4px 14px 4px;
  background: var(--cream);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 1rem;
}

input:focus, select:focus, textarea:focus { border-color: var(--green); outline: none; }

.buttons { grid-column: 1 / -1; display: flex; gap: 12px; margin-top: 8px; }

@media (max-width: 640px) {
  .form-card { grid-template-columns: 1fr; padding: 22px; }
}
</style>
