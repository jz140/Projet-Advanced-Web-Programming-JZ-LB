<template>
  <header class="topbar">
    <div class="container bar-inner">
      <router-link to="/" class="logo">Happy<span>Zoo</span></router-link>

      <nav class="links" aria-label="Main navigation">
        <router-link to="/" class="nav-link">Home</router-link>
        <router-link to="/map" class="nav-link map-nav-link">Zoo Map <span aria-hidden="true">✦</span></router-link>
        <router-link to="/animal-statistics" class="nav-link">Animal Stats</router-link>

        <!-- Menu déroulant "Data" : s'ouvre au survol, un clic sur un choix change de page -->
        <div
          ref="dropdown"
          class="dropdown"
          @pointerenter="onEnter"
          @pointerleave="onLeave"
          @focusout="onFocusOut"
          @keydown.esc="open = false"
        >
          <button
            type="button"
            class="nav-link dropdown-toggle"
            :class="{ active: dataActive }"
            aria-haspopup="true"
            :aria-expanded="open"
            @click="onToggle"
          >
            Data <span class="chevron" :class="{ up: open }">▾</span>
          </button>

          <transition name="menu">
            <ul v-show="open" class="dropdown-menu">
              <li>
                <router-link to="/animals" class="dropdown-item">
                  <span class="item-text">
                    <strong>Animals</strong>
                    <small>{{ animalCount }} residents</small>
                  </span>
                </router-link>
              </li>
              <li>
                <router-link to="/zones" class="dropdown-item">
                  <span class="item-text">
                    <strong>Zones</strong>
                    <small>{{ zoneCount }} habitats</small>
                  </span>
                </router-link>
              </li>
              <li>
                <router-link to="/foods" class="dropdown-item">
                  <span class="item-text">
                    <strong>Food</strong>
                    <small>{{ foodCount }} products</small>
                  </span>
                </router-link>
              </li>
              <li v-if="isStaff">
                <router-link to="/purchases" class="dropdown-item">
                  <span class="item-text">
                    <strong>Purchases</strong>
                    <small>{{ purchaseCount }} orders</small>
                  </span>
                </router-link>
              </li>
            </ul>
          </transition>
        </div>

        <router-link to="/tickets" class="nav-link">Tickets</router-link>
      </nav>

      <div class="actions">
        <router-link v-if="authState.user" to="/account" class="btn btn-outline btn-sm">My Account</router-link>
        <router-link v-else to="/login" class="btn btn-outline btn-sm">Sign in</router-link>
        <button v-if="authState.user" type="button" class="btn btn-outline btn-sm" @click="signOut">Sign out</button>
        <router-link to="/tickets" class="btn btn-orange btn-sm">Book Now</router-link>
      </div>
    </div>
  </header>
</template>

<script>
import { api } from '@/services/api'
import { authState, logout, restoreSession } from '@/services/auth'

export default {
  name: 'NavBar',

  data() {
    return {
      authState,
      open: false,
      closeTimer: null,
      lastPointer: '',
      counts: { animals: 0, zones: 0, foods: 0, purchases: 0 }
    }
  },

  created() { this.initialize() },

  computed: {
    animalCount() {
      return this.counts.animals
    },
    zoneCount() {
      return this.counts.zones
    },
    foodCount() {
      return this.counts.foods
    },
    purchaseCount() {
      return this.counts.purchases
    },
    isStaff() {
      return Boolean(this.authState.user && this.authState.user.function_user !== 'Visitor')
    },
    // "Data" est surligné sur /animals, /zones, /foods, /purchases et leurs sous-pages
    dataActive() {
      return ['/animals', '/zones', '/foods', '/purchases', '/animal-statistics'].some(p => this.$route.path.startsWith(p))
    }
  },

  watch: {
    // On referme le menu à chaque changement de page
    '$route'() {
      this.open = false
    },
    isStaff() { this.loadCounts() }
  },

  mounted() {
    document.addEventListener('click', this.onDocumentClick)
    window.addEventListener('zoo-data-changed', this.loadCounts)
  },

  beforeUnmount() {
    document.removeEventListener('click', this.onDocumentClick)
    window.removeEventListener('zoo-data-changed', this.loadCounts)
    clearTimeout(this.closeTimer)
  },

  methods: {
    async initialize() {
      await restoreSession()
      await this.loadCounts()
    },
    async loadCounts() {
      try {
        const [animals, zones, foods] = await Promise.all([
          api.getAll('animals'), api.getAll('zones'), api.getAll('foods')
        ])
        const purchases = this.isStaff ? await api.getAll('purchases') : []
        this.counts = {
          animals: animals.length,
          zones: zones.length,
          foods: foods.length,
          purchases: purchases.length
        }
      } catch (error) {
        console.error('Could not load navigation counts:', error.message)
      }
    },

    async signOut() {
      try { await logout() }
      catch (error) { console.error('Could not sign out cleanly:', error.message) }
      await this.$router.push('/')
    },

    onEnter(event) {
      this.lastPointer = event.pointerType
      if (event.pointerType === 'mouse') {
        clearTimeout(this.closeTimer)
        this.open = true
      }
    },
    onLeave(event) {
      if (event.pointerType === 'mouse') {
        // petit délai pour ne pas fermer si le curseur dévie un instant
        this.closeTimer = setTimeout(() => {
          this.open = false
        }, 150)
      }
    },
    onToggle() {
      // Souris : le survol l'a déjà ouvert, un clic ne doit pas le refermer
      if (this.lastPointer === 'mouse') {
        this.open = true
      } else {
        this.open = !this.open
      }
    },
    onFocusOut(event) {
      const next = event.relatedTarget
      if (next && !this.$refs.dropdown.contains(next)) {
        this.open = false
      }
    },
    onDocumentClick(event) {
      if (this.$refs.dropdown && !this.$refs.dropdown.contains(event.target)) {
        this.open = false
      }
    }
  }
}
</script>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  padding: 14px 0;
  background: rgba(255, 255, 255, 0.96);
  border-bottom: 1px solid var(--line);
}

.bar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.logo {
  font-family: var(--font-display);
  font-size: 1.7rem;
  font-weight: 800;
  color: var(--forest);
}

.logo span {
  color: var(--orange);
}

.links {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-link {
  padding: 8px 14px;
  border: none;
  border-radius: 999px;
  background: none;
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 0.98rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.nav-link:hover {
  background: var(--meadow);
  color: var(--green);
}

.nav-link.router-link-exact-active,
.nav-link.active {
  background: var(--mint);
  color: var(--forest);
}

.map-nav-link span {
  margin-left: 2px;
  color: var(--orange);
  font-size: 0.75em;
}

.chevron {
  display: inline-block;
  font-size: 0.8rem;
  transition: transform 0.2s;
}

.chevron.up {
  transform: rotate(180deg);
}

/* ---------- Menu déroulant ---------- */

.dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  min-width: 230px;
  margin: 0;
  padding: 8px;
  list-style: none;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 20px 6px 20px 6px;
  box-shadow: 0 14px 34px rgba(30, 58, 43, 0.16);
}

/* zone invisible qui comble l'espace entre le bouton et le menu */
.dropdown-menu::before {
  content: '';
  position: absolute;
  top: -10px;
  left: 0;
  right: 0;
  height: 10px;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  transition: background-color 0.15s;
}

.dropdown-item:hover,
.dropdown-item:focus-visible {
  background: var(--meadow);
}

.dropdown-item.router-link-active {
  background: var(--mint);
}

.item-text strong {
  display: block;
  color: var(--forest);
}

.item-text small {
  color: var(--muted);
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.15s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}

.actions {
  display: flex;
  gap: 10px;
}

@media (max-width: 960px) {
  .bar-inner {
    flex-direction: column;
    gap: 12px;
  }

  .links {
    flex-wrap: wrap;
    justify-content: center;
  }

  .dropdown-menu {
    left: 50%;
    transform: translateX(-50%);
  }
}
</style>
