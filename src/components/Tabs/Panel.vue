<script setup lang="ts">
import {computed, inject, onMounted, onUnmounted, watchEffect} from "vue";
import {type Panel, providerKey} from "@/components/Tabs/keys";

defineOptions({options: {virtualHost: true}})

const props = defineProps<{
    label: string
    defaultActive?: boolean
}>()
const emit = defineEmits<{
    show: []
    hide: []
}>()

const {register, unregister, isActivePanel} = inject(providerKey) || {}
const panel: Panel = {...props, panelId: Symbol('panel id')}
const active = computed(() => isActivePanel?.(panel))

watchEffect(() => isActivePanel?.(panel) ? emit('show') : emit('hide'))
onMounted(() => register?.(panel))
onUnmounted(() => unregister?.(panel))
</script>

<template>
    <view class="panel" :hidden="!active">
        <slot />
    </view>
</template>

<style scoped>
.panel {
    height: 100%;
}
</style>