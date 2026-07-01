<script setup lang="ts">
import {getCurrentInstance, ref, watch} from "vue";
import type {ScrollViewOnScrollEvent} from '@uni-helper/uni-app-types'

defineOptions({options: {virtualHost: true}})

const props = defineProps<{
    membershipFunctions: {
        /** 图标*/
        icon: string
        /** 文本*/
        label: string
    }[]
    isActive: boolean
}>()

const scrollViewId = `scrollViewId_${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`
const membershipFunctionsId = `membershipFunctionsId_${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`
const instance = getCurrentInstance()
const scrollViewWidth = ref(0)
const isShowScrollBar = ref(false)
const scrollingBlockWidth = ref('0%')
const scrollLeft = ref('0')

const onScroll = (event: ScrollViewOnScrollEvent) => {
    scrollLeft.value = (Math.ceil(event.detail.scrollLeft) / event.detail.scrollWidth) * 100 + '%'
}

const initScrollBar = async () => {
    if(Boolean(scrollViewWidth.value)) return
    const query = uni.createSelectorQuery().in(instance?.proxy)
    const scrollViewResult = await new Promise(resolve => query.select(`#${scrollViewId}`).fields({size: true}, resolve).exec())
    const {width} = scrollViewResult as Required<Pick<UniNamespace.NodeInfo, 'width'>>
    scrollViewWidth.value = width
    const membershipFunctionsResult = await new Promise(resolve => query.select(`#${membershipFunctionsId}`).fields({size: true}, resolve).exec())
    const {width: membershipFunctionsWidth} = membershipFunctionsResult as Required<Pick<UniNamespace.NodeInfo, 'width'>>
    if(membershipFunctionsWidth > scrollViewWidth.value) isShowScrollBar.value = true
    scrollingBlockWidth.value = (scrollViewWidth.value / membershipFunctionsWidth) * 100 + '%'
}

watch(() => props.isActive, async () => {
    if(!props.isActive) return
    await initScrollBar()
}, {immediate: true})
</script>

<template>
    <view class="membershipFunctionsForMembershipActivation" :hidden="!isActive">
        <scroll-view class="scrollView" :id="scrollViewId" @scroll="onScroll" scroll-x :throttle="false">
            <view class="main" :id="membershipFunctionsId">
                <view class="membershipFunctionItem" v-for="({label, icon}, index) in membershipFunctions" :key="index">
                    <view class="icon" :style="{backgroundImage: `url('${icon}')`}" />
                    <text class="label">{{label}}</text>
                </view>
            </view>
        </scroll-view>
        <view class="scrollBar" v-if="isShowScrollBar">
            <view class="scrollingBlock" :style="{width: scrollingBlockWidth, left: scrollLeft}"/>
        </view>
    </view>
</template>

<style scoped>
.membershipFunctionsForMembershipActivation {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 30rpx;
}

.membershipFunctionsForMembershipActivation[hidden] {
    display: none;
}

.scrollView:deep(::-webkit-scrollbar) {
    display: none;
}

.main {
    padding: 0 32rpx;
    width: fit-content;
    display: flex;
    align-items: center;
    column-gap: 32rpx;
}

.membershipFunctionItem {
    flex-shrink: 0;
    width: 112rpx;
    white-space: nowrap;
    overflow: visible;
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 16rpx;
}

.icon {
    width: 84rpx;
    height: 84rpx;
    background: no-repeat center / contain;
}

.label {
    color: rgba(6, 20, 37, 0.80);
    font-size: 22rpx;
    line-height: 36rpx;
}

.scrollBar {
    display: flex;
    justify-content: center;
    width: 64rpx;
    height: 6rpx;
    border-radius: 200rpx;
    background-color: rgba(6, 26, 37, 0.2);
    position: relative;
}

.scrollingBlock {
    position: absolute;
    height: 100%;
    top: 0;
    background-color: rgba(243, 163, 89, 1);
    border-radius: 200rpx;
}
</style>