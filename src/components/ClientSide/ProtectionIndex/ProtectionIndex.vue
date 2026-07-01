<script setup lang="ts">
import {onMounted, reactive, ref} from "vue";
import {fetchProtection} from "@/services/client";
import RadarChart from "@/components/ClientSide/RadarChart/RadarChart.vue";

const radarChart = ref<InstanceType<typeof RadarChart>>()
const radarChartImage = ref('')
const protection = reactive<Pick<Awaited<ReturnType<typeof fetchProtection>>, 'protectionIndexGroup' | 'radarChartDatasets' | 'isCompleteTestProtectionIndex'>>({
    protectionIndexGroup: [],
    radarChartDatasets: [],
    isCompleteTestProtectionIndex: false
})

onMounted(async () => {
    Object.assign(protection, await fetchProtection())
    radarChartImage.value = await radarChart.value?.generateRadarChart() || ''
})
</script>

<template>
    <view class="protectionIndex">
        <view class="main" v-if="protection.isCompleteTestProtectionIndex">
            <view class="protectionIndexAndIncreaseProtectionIndex">
                <view class="tip">您的保障指数为</view>
                <view class="protectionIndexGroup">
                    <view class="protectionIndexItem" v-for="(protectionIndexItem, index) in protection.protectionIndexGroup" :key="index">{{protectionIndexItem}}</view>
                </view>
                <navigator class="increaseProtectionIndex" url="/packages/client-side/order/protection-index-detail/index" hover-class="none">提升保障指数</navigator>
            </view>
            <image class="radarChart" :src="radarChartImage" />
        </view>
        <view class="incompleteTestProtectionIndex" v-else>
            <text class="title">获取保障指数</text>
            <text class="content">为自己的未来提供保障</text>
            <navigator url="/packages/client-side/account/supplementary-info/index" class="getProtectionIndex">前往获取</navigator>
        </view>
    </view>
    <RadarChart ref="radarChart" :datasets="protection.radarChartDatasets" :width="280" :height="267" />
</template>

<style scoped>
.protectionIndex {
    height: 330rpx;
    border-radius: 20rpx;
    overflow: hidden;
    margin: 0 32rpx;
}

.main {
    width: 100%;
    height: 100%;
    background: radial-gradient(58.75% 100% at 41.25% 0%, #0BD8E9 0%, #0BBCE2 51.34%, #0A96E4 100%);
    padding: 0 42rpx;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    position: relative;
    z-index: 1;
}

.protectionIndexAndIncreaseProtectionIndex {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}

.tip,
.protectionIndexGroup {
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}

.protectionIndexGroup {
    margin-left: 10rpx;
}

.protectionIndexItem {
    width: 50rpx;
    height: 64rpx;
    line-height: 64rpx;
    text-align: center;
    border-radius: 6rpx;
    background: linear-gradient(180deg, rgba(0, 0, 0, 0.00) 0%, rgba(0, 0, 0, 0.00) 44.09%, rgba(5, 36, 65, 0.09) 44.55%, rgba(5, 36, 65, 0.00) 100%), linear-gradient(180deg, rgba(11, 71, 104, 0.20) 0.5%, rgba(11, 71, 104, 0.20) 100%);
    color: white;
    font-weight: bold;
    font-size: 52rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.tip {
    color: white;
    font-weight: bold;
    font-size: 32rpx;
    line-height: 48rpx;
}

.tip::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("protection.svg") no-repeat center / contain;
}

.increaseProtectionIndex {
    width: 272rpx;
    height: 72rpx;
    border-radius: 200rpx;
    display: flex;
    justify-content: center;
    align-items: center;
    color: rgb(5, 134, 215);
    font-weight: bold;
    font-size: 28rpx;
    column-gap: 4rpx;
    background-color: #fff;
}

.increaseProtectionIndex::before {
    content: '';
    display: inline-block;
    width: 40rpx;
    height: 40rpx;
    background: url("promoteProtectionIndex.svg") no-repeat center / contain;
}

.radarChart {
    position: absolute;
    right: 14rpx;
    bottom: 0;
    width: 420rpx;
    height: 308rpx;
}

.incompleteTestProtectionIndex {
    width: 100%;
    height: 100%;
    background: url("./incompleteTestProtectionIndexBackground.png") no-repeat center / cover;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}

.incompleteTestProtectionIndex .title,
.incompleteTestProtectionIndex .content{
    font-size: 32rpx;
    color: #fff;
    font-weight: bold;
    line-height: 48rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}

.incompleteTestProtectionIndex .title::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./protection.svg") no-repeat center / contain;
}

.incompleteTestProtectionIndex .content {
    margin: 10rpx 0 23rpx 0;
}

.getProtectionIndex {
    display: flex;
    align-items: center;
    column-gap: 4rpx;
    padding: 12rpx 28rpx 12rpx 32rpx;
    color: #0586D7;
    font-size: 28rpx;
    font-weight: bold;
    line-height: 44rpx;
    border-radius: 200rpx;
    background-color: #fff;
}

.getProtectionIndex::after {
    content: '';
    display: inline-block;
    width: 40rpx;
    height: 40rpx;
    background: url("./getProtectionIndex.svg") no-repeat center / contain;
}
</style>