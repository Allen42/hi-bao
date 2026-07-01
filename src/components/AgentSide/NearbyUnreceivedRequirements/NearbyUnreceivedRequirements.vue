<script setup lang="ts">
import {onMounted, onUnmounted, ref} from "vue";
import {accelerateCooldownOfReceiveOrder, fetchNearbyUnreceivedRequirements, updateAgentLocation} from "@/services/agent";
import RequirementItem from "@/components/AgentSide/RequirementItem/RequirementItem.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";
import {wrapWithErrorMessage, wrapWithLoadingPrompt, wrapWithPendingTime} from "@/components/ErrorMessage";
import {onShow, onHide} from "@dcloudio/uni-app"

const emit = defineEmits<{
    loadData: []
    switchRadar: [boolean]
}>()
defineProps<{
    nearbyUnreceivedRequirements: Awaited<ReturnType<typeof fetchNearbyUnreceivedRequirements>>,
    isVIP?: boolean,
}>()
const loadData = () => emit('loadData')
const address = ref('')
const isRefreshing = ref(false)
const isPolling = ref(false)
let stopPolling = false

const onClickAccelerateCoolDown = wrapWithErrorMessage(wrapWithLoadingPrompt(async () => {
    await wrapWithPendingTime(accelerateCooldownOfReceiveOrder, 1500)()
    loadData()
}, {title: '加速冷却中', timeoutInMilliseconds: 0, pendingTimeInMilliseconds: 0}))

const refresh = wrapWithErrorMessage(async () => {
    isRefreshing.value = true
    await wrapWithPendingTime(loadData, 1500)().finally(() => isRefreshing.value = false)
})

const startPolling = async () => {
    if (isPolling.value) return
    stopPolling = false
    isPolling.value = true

    while (!stopPolling) {
        try {
            loadData()
        } catch (error) {
            console.error('轮询获取数据失败:', error)
            stopPolling = true
        }
        await new Promise(resolve => {
            const timer = setTimeout(resolve, 4000)
            const checkStop = () => {
                if (stopPolling) {
                    clearTimeout(timer)
                    resolve(void 0)
                } else if (timer) {
                    setTimeout(checkStop, 100)
                }
            }
            checkStop()
        })
    }
    isPolling.value = false
}

const stopPollingFunction = () => {
    stopPolling = true
}

onMounted(wrapWithErrorMessage(async () => {
    address.value = await updateAgentLocation(await wrapWithAuthorizationPrompt(() => new Promise<any>((resolve, reject) => {
        uni.getLocation({type: 'gcj02', success: resolve, fail: reject})
    }))())

    await startPolling()
}))

onShow(() => {
    startPolling()
})


onHide(() => {
    stopPollingFunction()
})

onUnmounted(() => {
    stopPollingFunction()
})
</script>

<template>
    <view :class="['nearbyUnreceivedRequirements', {radarOn: nearbyUnreceivedRequirements.isRadarOn}]">
        <view class="nearbyUnreceivedRequirementsContent">
            <view class="header">
                <view class="addressAndFilter">
                    <view class="address">{{ address }}</view>
                </view>
                <view class="title">
                    <view class="titleText">
                        <text>附近待</text>
                        <image class="titleTextImage" src="./title.svg" />
                        <text>需求</text>
                    </view>
                    <button class="coolDownAccelerate" :disabled="!nearbyUnreceivedRequirements.hasRemainingTimesForAccelerateCooldown" @click="onClickAccelerateCoolDown" />
                </view>
            </view>
            <scroll-view class="scrollView" scroll-y enable-back-to-top refresher-enabled :refresher-triggered="isRefreshing" @refresherrefresh="refresh">
                <view class="main">
                    <view class="empty" v-show="nearbyUnreceivedRequirements.isEmpty">附近暂无待抢订单</view>
                    <view class="customersInformation">
                        <RequirementItem
                            v-for="order in nearbyUnreceivedRequirements.requirements"
                            :key="order.requirementId" :order="order" :isVIP="isVIP"
                            @receivedCustomerRequirement="loadData"
                        />
                    </view>
                </view>
            </scroll-view>
        </view>
        <view class="turnOnTheRadarTip">
            <view class="content">打开雷达，查看附近待抢单需求</view>
            <StyledButton class="openRadar" type="primary" @click="emit('switchRadar', true)">去开启</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.nearbyUnreceivedRequirements {
    height: 600rpx;
    margin-top: -32rpx;
    border-radius: 32rpx 32rpx 0 0;
    overflow: hidden;
    box-shadow: 0 0 24rpx 0 rgba(16, 75, 129, 0.19);
    position: relative;
}

.nearbyUnreceivedRequirements.radarOn .nearbyUnreceivedRequirementsContent {
    display: flex;
}

.nearbyUnreceivedRequirementsContent {
    z-index: 1;
    height: 100%;
    padding-top: 35rpx;
    background: url("./background.png") no-repeat top center / cover, #DBF9FB;
    overflow: hidden;
    display: none;
    flex-direction: column;
    box-sizing: border-box;
}

.header {
    display: flex;
    flex-direction: column;
    row-gap: 18rpx;
    padding: 0 32rpx;
}

.addressAndFilter {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.address {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    flex: 1;
}

.address::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
}

.address::before {
    background: url("./location.svg") no-repeat center / contain;
}

.title {
    display: flex;
    align-items: center;
    column-gap: 16rpx;
    z-index: 1;
    margin-bottom: 32rpx;
}

.titleText {
    display: flex;
    align-items: center;
    column-gap: 5rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 36rpx;
    font-weight: bold;
    line-height: 52rpx;
}

.titleTextImage {
    width: 73rpx;
    height: 34rpx;
    position: relative;
    overflow: visible;
}

.titleTextImage::after {
    content: '';
    display: inline-block;
    width: 130rpx;
    height: 50rpx;
    position: absolute;
    bottom: -60%;
    left: 50%;
    transform: translateX(-50%);
    background: url("./underline.svg") no-repeat center / contain;
    z-index: -1;
}

.coolDownAccelerate {
    width: 184rpx;
    height: 60rpx;
    background: url("./cooldown.png") no-repeat center / contain;
    border-radius: 62rpx;
}

.coolDownAccelerate[disabled] {
    filter: grayscale(1);
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.main {
    min-height: 100%;
    padding-bottom: 100rpx;
    box-sizing: border-box;
}

.empty {
    padding: 56rpx 0;
    text-align: center;
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
}

.customersInformation {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 0 16rpx;
    flex: 1;
    overflow: hidden;
}

.turnOnTheRadarTip {
    background: white;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    row-gap: 32rpx;
}

.nearbyUnreceivedRequirements.radarOn .turnOnTheRadarTip {
    display: none;
}

.turnOnTheRadarTip::before {
    content: '';
    display: inline-block;
    width: 211rpx;
    height: 132rpx;
    background: url("./turnOnTheRadarTip.svg") no-repeat center / contain;
}

.turnOnTheRadarTip .content {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}

.openRadar {
    display: flex;
}
</style>
