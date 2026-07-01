<script setup lang="ts">
import {ref, onMounted, onBeforeUnmount} from "vue";
import dayjs from "dayjs";
import PopupDailyBenefits from "@/components/ClientSide/PopupDailyBenefits/PopupDailyBenefits.vue";
import {fetchDailyBenefits} from "@/services/client";

const popupDailyBenefits = ref<InstanceType<typeof PopupDailyBenefits>>()
const remainingTime = ref('')
const timer = ref<ReturnType<typeof setInterval>>()
const dailyBenefitsInfo = ref()
const updateRemainingTime = () => {
    const todayEnd = dayjs().endOf('date')
    const hours = todayEnd.diff(dayjs(), 'hour')
    const minutes = todayEnd.diff(dayjs(), 'minute') % 60
    remainingTime.value = `${hours < 10 ? `0${hours}` : hours}小时${minutes < 10 ? `0${minutes}` : minutes}分钟`
    return updateRemainingTime
}
const openBenefitPacket = async () => {
    await popupDailyBenefits.value?.show()
}
onMounted(async () => {
    dailyBenefitsInfo.value = await fetchDailyBenefits()
    timer.value = setInterval(updateRemainingTime(), 60 * 1000)
})
onBeforeUnmount(() => {
    if(!timer.value) return
    clearInterval(timer.value)
})
</script>

<template>
    <view class="dailyBenefitsLayout" v-if="dailyBenefitsInfo">
        <view class="title">每日福利</view>
        <view class="container">
            <view class="selectItem">
                <image class="benefitPacket"  @click="openBenefitPacket" v-for="key in 3" :key="key"
                       src="./benefitPacket.png" mode="widthFix"  />
            </view>
        </view>
        <view class="footer">
            <view class="instructions">免费福利三选一，最高免费获得百万保障</view>
            <text class="dailyRewardsResetTimer">{{remainingTime}}重置</text>
        </view>
        <PopupDailyBenefits ref="popupDailyBenefits" />
    </view>
</template>


<style scoped>
.dailyBenefitsLayout{
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    padding: 20rpx 24rpx 32rpx 24rpx;
    border-radius: 20rpx;
    overflow: hidden;
    background: url("./background.svg") top center / 100% auto no-repeat;
    margin: 0 32rpx;
}
.title {
    color: #061225;
    font-size: 28rpx;
    line-height: 44rpx;
}
.selectItem {
    display: flex;
    justify-content: center;
    align-items: center;
    column-gap: 64rpx;
}
.benefitPacket{
    width: 110rpx;
    height: 143rpx;
}
.instructions {
    font-size: 28rpx;
    color: #B89149;
    text-align: center;
    margin-bottom: 12rpx;
}
.footer{
    display: flex;
    flex-direction: column;
    align-items: center;
    column-gap: 12rpx;
}
.dailyRewardsResetTimer {
    text-align: center;
    color: rgba(6, 26, 37, 0.20);
    font-size: 26rpx;
}
</style>
