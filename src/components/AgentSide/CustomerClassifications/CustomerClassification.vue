<script setup lang="ts">
import {inject, watchEffect} from "vue";
import {type CustomerClassification, providerKey} from "@/components/AgentSide/CustomerClassifications/keys";

const props = defineProps<Omit<CustomerClassification, 'identifier'>>()
const emit = defineEmits<{
    show: []
    hide: []
}>()

const identifier = Symbol('identifier')

const {register, isActiveClassification} = inject(providerKey) || {}

register?.({...props, identifier})

watchEffect(() => isActiveClassification?.(identifier) ? emit('show') : emit('hide'))
defineOptions({options: {virtualHost: true}})
</script>

<template>
    <view class="panel" v-show="isActiveClassification?.(identifier)">
        <slot />
    </view>
</template>

<style scoped>
.panel {
    height: 100%;
}
</style>