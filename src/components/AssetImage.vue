<template>
  <div class="asset-img-wrap">
    <img
      v-if="src"
      :src="src"
      :alt="name"
      class="asset-img"
      @error="onError"
    />
    <div v-else class="asset-img-placeholder">
      <span>{{ icon }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { getAssetImageSrc } from '@/services/sqliteService'

const props = defineProps({
  asset: { type: Object, required: true },
  size:  { type: String, default: 'md' }  // sm, md, lg
})

const hasError = ref(false)

const src = computed(() => {
  if (hasError.value) return null
  return getAssetImageSrc(props.asset)
})

const name = computed(() => props.asset?.name ?? '')

const icon = computed(() => {
  const type = props.asset?.item_type?.toLowerCase() ?? ''
  if (type === 'computer') return '💻'
  if (type === 'monitor')  return '🖥️'
  if (type === 'printer')  return '🖨️'
  return '📦'
})

function onError() {
  hasError.value = true
}
</script>

<style scoped>
.asset-img-wrap { display: flex; align-items: center; justify-content: center; }

.asset-img {
  object-fit: cover;
  border-radius: 8px;
  width: 100%;
  height: 100%;
}

.asset-img-placeholder {
  display: flex; align-items: center; justify-content: center;
  background: #f0f4f8; border-radius: 8px;
  width: 100%; height: 100%;
  font-size: 1.5em;
}
</style>