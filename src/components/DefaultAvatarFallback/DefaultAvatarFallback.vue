<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import type {ImageProps, ImageOnLoadEvent} from '@uni-helper/uni-app-types'
import defaultAvatar from './defaultAvatar.svg'

const props = defineProps<Partial<{
    src: ImageProps['src']
    mode: ImageProps['mode']
    lazyLoad: ImageProps['lazyLoad']
}>>()
const emit = defineEmits<{
    load: [event: ImageOnLoadEvent]
}>()

const avatar = computed(() => props.src || defaultAvatar)
const fallback = ref(false)

watch(() => props.src, () => fallback.value = false)
</script>

<template>
    <image class="defaultAvatarFallback" v-if="fallback" :src="defaultAvatar" />
    <image class="defaultAvatarFallback" v-else :src="avatar" :mode="mode" :lazy-load="lazyLoad" @load="$emit('load', $event)" @error="fallback = true" />
</template>

<style scoped>
.defaultAvatarFallback {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
}
</style>