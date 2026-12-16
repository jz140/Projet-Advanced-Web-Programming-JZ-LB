<template>
  <div class="row-actions">
    <router-link v-if="!hideShow" :to="base + '/' + id" class="act act-show">Show</router-link>
    <template v-if="isEmployee">
      <router-link :to="base + '/' + id + '/edit'" class="act act-edit">Edit</router-link>
      <button type="button" class="act act-delete" :disabled="busy" @click="onDelete">{{ busy ? 'Deleting…' : 'Delete' }}</button>
      <p v-if="error" class="action-error" role="alert">{{ error }}</p>
      <ConfirmationDialog
        :open="confirmOpen"
        :title="'Delete this ' + itemLabel + '?'"
        message="This action cannot be undone. Are you sure you want to continue?"
        confirm-text="Delete"
        busy-text="Deleting…"
        :busy="busy"
        danger
        @confirm="deleteItem"
        @cancel="confirmOpen = false"
      />
    </template>
  </div>
</template>

<script>
import { api } from '@/services/api'
import { authState } from '@/services/auth'
import ConfirmationDialog from '@/components/ConfirmationDialog.vue'
export default {
  name: 'ActionButtons',
  components: { ConfirmationDialog },
  props: {
    base: { type: String, required: true },   // ex. '/animals'
    id: { type: [Number, String], required: true },
    hideShow: { type: Boolean, default: false }
  },
  emits: ['deleted'],
  data() { return { authState, busy: false, error: '', confirmOpen: false } },
  computed: {
    isEmployee() {
      return Boolean(this.authState.user && this.authState.user.function_user === 'Employee')
    },
    itemLabel() {
      return { '/animals': 'animal', '/zones': 'zone', '/foods': 'food item', '/purchases': 'purchase' }[this.base] || 'record'
    }
  },
  methods: {
    onDelete() {
      this.error = ''
      this.confirmOpen = true
    },
    async deleteItem() {
      this.busy = true
      this.error = ''
      try {
        const entity = this.base.replace(/^\//, '')
        await api.remove(entity, this.id)
        this.confirmOpen = false
        this.$emit('deleted', this.id)
      } catch (error) {
        this.error = error.message
      } finally {
        this.busy = false
      }
    }
  }
}
</script>

<style scoped>
.row-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.act {
  padding: 6px 15px;
  border: 2px solid transparent;
  border-radius: 999px;
  background: none;
  font-family: var(--font-body);
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.act-show { border-color: var(--green); color: var(--green); }
.act-show:hover { background: var(--green); color: #fff; }

.act-edit { background: var(--mint); color: var(--forest); }
.act-edit:hover { background: var(--leaf); }

.act-delete { border-color: #b4372c; color: #b4372c; }
.act-delete:hover { background: #b4372c; color: #fff; }
.action-error { flex-basis: 100%; color: #b4372c; font-size: 0.85rem; }
</style>
