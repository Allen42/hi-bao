<script setup lang="ts">
import {ref} from "vue";
import BusinessCard from "@/components/BusinessCard/BusinessCard.vue";
import type {ScrollViewProps, ScrollViewOnRefresherrefreshEvent} from '@uni-helper/uni-app-types';

withDefaults(defineProps<Partial<{
    refresherBackground: string
    enableBackToTop: boolean
    refresherEnabled: boolean
    refresherTriggered: boolean
}>>(), {
    enableBackToTop: true,
    refresherEnabled: true
})

const emits = defineEmits<{
    refresherrefresh:  Parameters<NonNullable<ScrollViewProps['onRefresherrefresh']>>
    scroll: Parameters<NonNullable<ScrollViewProps['onScroll']>>
}>()

const isPullDown = ref(false)
const businessCard = ref<InstanceType<typeof BusinessCard>>()

const onPullDown = async (event: ScrollViewOnRefresherrefreshEvent) => {
    isPullDown.value = true
    await businessCard.value?.show()
    isPullDown.value = false
    emits('refresherrefresh', event)
}
</script>

<template>
    <scroll-view
        class="scrollView" scroll-y  :refresher-triggered="isPullDown"
        :refresher-background="refresherBackground" :enableBackToTop="enableBackToTop" :refresherEnabled="refresherEnabled"
        @scroll="$emit('scroll', $event)"
        @refresherrefresh="onPullDown"
    >
        <slot />
    </scroll-view>
    <BusinessCard ref="businessCard"/>
</template>

<style scoped>
.scrollView {
    position: relative;
    height: 100%;
    overflow: hidden;
}
</style>
