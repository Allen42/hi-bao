<script setup lang="ts">
import {getCurrentInstance, onMounted, reactive, ref} from "vue";
import type {ScrollViewOnScrollEvent} from '@uni-helper/uni-app-types'
import {fetchMembershipStatus} from "@/services/agent";

defineOptions({options: {virtualHost: true}})

defineProps<{
    membershipFunctions: {
        /** 图标*/
        icon: string
        /** 文本*/
        label: string
    }[]
}>()

const scrollViewId = `scrollViewId_${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`
const membershipFunctionsId = `membershipFunctionsId_${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`
const instance = getCurrentInstance()
const scrollViewWidth = ref(0)
const isShowScrollBar = ref(false)
const scrollingBlockWidth = ref('0%')
const scrollLeft = ref('0')
const membershipStatus = reactive<Pick<Awaited<ReturnType<typeof fetchMembershipStatus>>, 'isAdvancedMember' | 'isSuperMember'>>({
    isAdvancedMember: false,
    isSuperMember: false
})

const onScroll = (event: ScrollViewOnScrollEvent) => {
    scrollLeft.value = (Math.ceil(event.detail.scrollLeft) / event.detail.scrollWidth) * 100 + '%'
}

const initScrollBar = async () => {
    const query = uni.createSelectorQuery().in(instance?.proxy)
    const scrollViewResult = await new Promise(resolve => query.select(`#${scrollViewId}`).fields({size: true}, resolve).exec())
    const {width} = scrollViewResult as Required<Pick<UniNamespace.NodeInfo, 'width'>>
    scrollViewWidth.value = width
    const membershipFunctionsResult = await new Promise(resolve => query.select(`#${membershipFunctionsId}`).fields({size: true}, resolve).exec())
    const {width: membershipFunctionsWidth} = membershipFunctionsResult as Required<Pick<UniNamespace.NodeInfo, 'width'>>
    if(membershipFunctionsWidth > scrollViewWidth.value) isShowScrollBar.value = true
    scrollingBlockWidth.value = (scrollViewWidth.value / membershipFunctionsWidth) * 100 + '%'
}

onMounted(async () => {
    Object.assign(membershipStatus, await fetchMembershipStatus())
    await initScrollBar()
})
</script>

<template>
    <view :class="['membershipFunctionsForMembershipCenter', {
        advancedMember: membershipStatus.isAdvancedMember,
        superMember: membershipStatus.isSuperMember
    }]">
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
.membershipFunctionsForMembershipCenter {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 30rpx;
}

.membershipFunctionsForMembershipCenter[hidden] {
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
    color: #FFF;
    font-size: 22rpx;
    line-height: 36rpx;
}

.membershipFunctionsForMembershipCenter.advancedMember .label {
    color: #3D2802;
}

.membershipFunctionsForMembershipCenter.superMember .label {
    color: #F5D7B7;
}

.scrollBar {
    display: flex;
    justify-content: center;
    width: 64rpx;
    height: 6rpx;
    border-radius: 200rpx;
    background-color: rgba(6, 24, 37, 0.4);
    position: relative;
}

.membershipFunctionsForMembershipCenter.superMember .scrollBar {
    background-color: rgba(255, 255, 255, 0.2);
}

.scrollingBlock {
    position: absolute;
    height: 100%;
    top: 0;
    background-color: rgb(247,247,247);
    border-radius: 200rpx;
}

.membershipFunctionsForMembershipCenter.superMember .scrollingBlock {
    background-color: #F5D7B7;
}
</style>