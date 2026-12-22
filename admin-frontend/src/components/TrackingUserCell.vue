<template>
  <div class="ucell" :title="`用户 ID：${user.id}`">
    <div class="u-line1"><span class="uphone">{{ user.phone }}</span><span class="unick">{{ user.nick }}</span></div>
    <div class="u-line2">
      <span class="uplan">{{ user.plan }}</span><span class="uexp" :class="user.tone">{{ user.exp }}</span><span class="ucred">{{ user.cred }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TrackUser } from '@/constants/reportTracking'
defineProps<{ user: TrackUser }>()
</script>
