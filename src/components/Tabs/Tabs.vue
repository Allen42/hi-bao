<script setup lang="ts">
import {ref, provide} from "vue";
import type {UnwrapInjectionKey} from "@/types/common";
import {type Panel, providerKey} from "@/components/Tabs/keys";

defineOptions({options: {virtualHost: true}})
withDefaults(defineProps<{
    border?: boolean
    scrollable?: boolean
    columnGap?: number
    height?: number
    theme?: "white"
}>(), {
    columnGap: 40,
    height: 84
})

const panels = ref<Panel[]>([])
const activePanelId = ref<Panel['panelId']>()

const register: UnwrapInjectionKey<typeof providerKey>['register'] = (panel) => {
    panels.value = panels.value.concat(panel)
    if (panel.defaultActive) activePanelId.value = panel.panelId
}

const unregister: UnwrapInjectionKey<typeof providerKey>['unregister'] = (panel) => {
    panels.value = panels.value.filter((item) => item.panelId !== panel.panelId)
}

const isActivePanel: UnwrapInjectionKey<typeof providerKey>['isActivePanel'] = (panel) => {
    return activePanelId.value === panel.panelId
}

provide(providerKey, {register, unregister, isActivePanel})
</script>

<template>
    <scroll-view :class="['bar', theme, {scrollable, border}]" :scroll-x="scrollable">
        <view class="wrapper">
            <view class="tabs" :style="{columnGap: `${columnGap}rpx`, height: `${height}rpx`}">
                <view :class="['tab', {active: isActivePanel(panel)}]" v-for="(panel, index) in panels" :key="index" @click="activePanelId = panel.panelId">{{panel.label}}</view>
            </view>
        </view>
    </scroll-view>
    <view class="panels">
        <slot />
    </view>
</template>

<style scoped>
.bar {
    width: auto;
    overflow: hidden;
}

.bar.scrollable {
    margin: 0 32rpx;
}

.wrapper {
    padding-bottom: 4rpx;
}

.tabs {
    display: flex;
    min-width: 100%;
    width: max-content;
    margin-bottom: 3rpx;
    position: relative;
    justify-content: space-evenly;
}

.bar.scrollable .tabs {
    justify-content: flex-start;
}

.bar.border .tabs:after {
    content: '';
    display: block;
    width: 100%;
    height: 1rpx;
    position: absolute;
    bottom: 0;
    left: 0;
    z-index: 1;
    background: rgba(6, 26, 37, 0.10);
}

.tab {
    height: 100%;
    display: flex;
    align-items: center;
    font-size: 28rpx;
    line-height: 44rpx;
    color: rgba(6, 20, 37, 0.80);
    position: relative;
    z-index: 3;
}

.bar.white .tab {
    color: #fff;
}

.tab.active {
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
}

.tab.active::before {
    content: '';
    display: inline-block;
    width: 42rpx;
    height: 6rpx;
    background: #06C6D6;
    border-radius: 3rpx;
    position: absolute;
    bottom: -3rpx;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1;
}

.bar.white .tab.active::before {
    background: #fff;
}

.panels {
    flex: 1;
    overflow: hidden;
}
</style>