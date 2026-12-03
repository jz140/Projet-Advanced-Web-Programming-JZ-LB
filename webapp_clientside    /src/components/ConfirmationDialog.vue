<template>
  <teleport to="body">
    <transition name="dialog">
      <div
        v-if="open"
        class="dialog-backdrop"
        @click.self="close"
        @keydown.esc="close"
      >
        <section class="dialog-card" role="dialog" aria-modal="true" :aria-labelledby="titleId" tabindex="-1">
          <h2 :id="titleId">{{ title }}</h2>
          <p>{{ message }}</p>
          <div class="dialog-actions">
            <button type="button" class="btn btn-outline" :disabled="busy" @click="close">Cancel</button>
            <button
              type="button"
              class="btn"
              :class="danger ? 'btn-danger' : 'btn-orange'"
              :disabled="busy"
              @click="$emit('confirm')"
            >
              {{ busy ? busyText : confirmText }}
            </button>
          </div>
        </section>
      </div>
    </transition>
  </teleport>
</template>

<script>
export default {
  name: 'ConfirmationDialog',
  props: {
    open: { type: Boolean, default: false },
    title: { type: String, required: true },
    message: { type: String, required: true },
    confirmText: { type: String, default: 'Confirm' },
    busyText: { type: String, default: 'Please wait…' },
    busy: { type: Boolean, default: false },
    danger: { type: Boolean, default: false }
  },
  emits: ['confirm', 'cancel'],
  data() { return { titleId: 'confirmation-title-' + Math.random().toString(36).slice(2) } },
  methods: {
    close() {
      if (!this.busy) this.$emit('cancel')
    }
  }
}
</script>

<style scoped>
.dialog-backdrop {
  position: fixed;
  z-index: 2000;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(20, 42, 31, 0.62);
  backdrop-filter: blur(4px);
}

.dialog-card {
  width: min(100%, 440px);
  padding: 32px;
  border: 1px solid rgba(45, 106, 79, 0.12);
  border-radius: var(--leaf-radius);
  background: var(--cream);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.24);
  text-align: center;
}

.dialog-card h2 { color: var(--forest); font-size: 1.55rem; }
.dialog-card p { margin-top: 10px; color: var(--muted); }
.dialog-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
.btn-danger { background: #b4372c; color: #fff; }
.btn-danger:hover { background: #922b22; }
.dialog-actions button:disabled { opacity: 0.55; cursor: wait; }

.dialog-enter-active, .dialog-leave-active { transition: opacity 0.18s ease; }
.dialog-enter-active .dialog-card, .dialog-leave-active .dialog-card { transition: transform 0.18s ease; }
.dialog-enter-from, .dialog-leave-to { opacity: 0; }
.dialog-enter-from .dialog-card, .dialog-leave-to .dialog-card { transform: translateY(10px) scale(0.98); }

@media (max-width: 480px) {
  .dialog-card { padding: 26px 20px; }
  .dialog-actions { flex-direction: column-reverse; }
  .dialog-actions button { width: 100%; }
}
</style>
