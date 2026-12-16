<template>
  <div class="auth-page">
    <PageHeader
      :title="isRegister ? 'Create your account' : 'Sign in'"
      :lead="isRegister ? 'Choose an employee account to manage zoo data, or a client account to explore the zoo and buy tickets.' : 'Sign in to access the features available to your account.'"
    />

    <main class="container auth-content">
      <form class="auth-card" @submit.prevent="submit">
        <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

        <label v-if="isRegister" for="account-name">Full name</label>
        <input
          v-if="isRegister"
          id="account-name"
          v-model.trim="name"
          name="name_user"
          type="text"
          maxlength="100"
          autocomplete="name"
          required
        >

        <label v-if="isRegister" for="account-type">Account type</label>
        <select v-if="isRegister" id="account-type" v-model="functionUser" name="function_user" required>
          <option value="Client">Client</option>
          <option value="Employee">Employee</option>
        </select>

        <label for="account-email">Email</label>
        <input
          id="account-email"
          v-model.trim="email"
          name="email_user"
          type="email"
          maxlength="150"
          autocomplete="email"
          required
        >

        <label for="account-password">Password</label>
        <input
          id="account-password"
          v-model="password"
          name="password_user"
          type="password"
          minlength="8"
          maxlength="128"
          :autocomplete="isRegister ? 'new-password' : 'current-password'"
          required
        >

        <template v-if="isRegister">
          <label for="account-password-confirm">Confirm password</label>
          <input
            id="account-password-confirm"
            v-model="passwordConfirm"
            type="password"
            minlength="8"
            maxlength="128"
            autocomplete="new-password"
            required
          >
        </template>

        <button class="btn btn-orange full" type="submit" :disabled="busy">
          {{ busy ? 'Please wait…' : (isRegister ? 'Create account' : 'Sign in') }}
        </button>

        <p class="auth-switch">
          <template v-if="isRegister">
            Already have an account? <router-link :to="{ name: 'Login', query: $route.query }">Sign in</router-link>
          </template>
          <template v-else>
            New to HappyZoo? <router-link :to="{ name: 'Register', query: $route.query }">Create an account</router-link>
          </template>
        </p>
      </form>
    </main>
  </div>
</template>

<script>
import PageHeader from '@/components/PageHeader.vue'
import { login as signIn, register as createAccount } from '@/services/auth'

export default {
  name: 'AuthView',
  components: { PageHeader },
  props: { mode: { type: String, required: true } },
  data() {
    return { name: '', email: '', password: '', passwordConfirm: '', functionUser: 'Client', busy: false, error: '' }
  },
  computed: {
    isRegister() { return this.mode === 'register' }
  },
  methods: {
    async submit() {
      this.error = ''
      if (this.isRegister && this.password !== this.passwordConfirm) {
        this.error = 'The passwords do not match.'
        return
      }

      this.busy = true
      try {
        if (this.isRegister) {
          await createAccount({ name_user: this.name, email_user: this.email, password_user: this.password, function_user: this.functionUser })
        } else {
          await signIn({ email_user: this.email, password_user: this.password })
        }

        const requestedPath = typeof this.$route.query.redirect === 'string' ? this.$route.query.redirect : ''
        const safePath = requestedPath.startsWith('/') && !requestedPath.startsWith('//') ? requestedPath : '/account'
        await this.$router.replace(safePath)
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
.auth-page { min-height: 70vh; padding-bottom: 60px; background: var(--meadow); }
.auth-content { display: grid; place-items: start center; padding-top: 40px; }
.auth-card { display: grid; gap: 12px; width: min(100%, 520px); padding: 32px; border-radius: var(--leaf-radius); background: #fff; box-shadow: var(--shadow); }
.auth-card label { color: var(--forest); font-weight: 700; }
.auth-card input, .auth-card select { width: 100%; padding: 12px 14px; border: 1px solid var(--line); border-radius: 12px; font: inherit; }
.auth-card input:focus, .auth-card select:focus { border-color: var(--green); outline: 2px solid rgba(45, 106, 79, .18); }
.auth-card button { margin-top: 10px; }
.auth-error { padding: 12px 14px; border-radius: 10px; background: #fff0ed; color: #922b22; }
.auth-switch { margin-top: 8px; color: var(--muted); text-align: center; }
.auth-switch a { color: var(--green); font-weight: 700; text-decoration: underline; }
</style>
