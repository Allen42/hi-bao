<script setup lang="ts">
import {reactive, ref} from "vue";
import {onShow} from "@dcloudio/uni-app";
import {fetchProtectionIndexSummary} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import RadarChart from "@/components/ClientSide/RadarChart/RadarChart.vue";

const radarChart = ref<InstanceType<typeof RadarChart>>()
const radarChartImage = ref('')
const protectionIndex = reactive<Awaited<ReturnType<typeof fetchProtectionIndexSummary>>>({
    nickname: '',
    protectionIndexGroup: [],
    radarChartDatasets: [],
    isCompleteTestProtectionIndex: false,
    isExcellent: false,
    isGood: false,
    isInsufficient: false,
})

onShow(wrapWithErrorMessage(async () => {
    Object.assign(protectionIndex, await fetchProtectionIndexSummary())
    radarChartImage.value = await radarChart.value?.generateRadarChart() || ''
}))
</script>

<template>
    <view :class="['protectionIndexSummary', {
        excellent: protectionIndex.isExcellent,
        good: protectionIndex.isGood,
        insufficient: protectionIndex.isInsufficient
    }]">
        <view class="header">
            <view class="title">
                <view class="name">你好 {{protectionIndex.nickname}}，根据您提供的保障数据，</view>
                <view class="content">
                    <view class="protectionIndex">
                        <view class="label">我们评估结果为：</view>
                        <view class="value">
                            <view class="protectionIndexItem" v-for="protectionIndexItem in protectionIndex.protectionIndexGroup">{{protectionIndexItem}}</view>
                        </view>
                    </view>
                </view>
            </view>
        </view>
        <view class="main">
            <image class="radarChart" :src="radarChartImage" />
        </view>
    </view>
    <RadarChart ref="radarChart" :datasets="protectionIndex.radarChartDatasets" :width="323" :height="306" />
</template>

<style scoped>
.protectionIndexSummary {
    padding-left: 46rpx;
}

.header {
    display: flex;
    column-gap: 4rpx;
}

.header::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 48rpx;
    background: url("./protection.svg") no-repeat center / contain;
}

.title {
    display: flex;
    flex-direction: column;
    flex: 1;
}

.name {
    color: #fff;
    font-size: 32rpx;
    line-height: 48rpx;
    max-width: 618rpx;
    font-weight: bold;
}

.content {
    display: flex;
    justify-content: space-between;
}

.content::after {
    content: '';
    display: inline-block;
    width: 160rpx;
    height: 138rpx;
    background: no-repeat center / contain;
    margin: 12rpx 82rpx 0 0;
}

.protectionIndexSummary.excellent .content::after {
    background-image: url("./excellent.png");
}

.protectionIndexSummary.good .content::after {
    background-image: url("./good.png");
}

.protectionIndexSummary.insufficient .content::after {
    background-image: url("./insufficient.png");
}

.protectionIndex .label {
    color: #fff;
    font-size: 32rpx;
    line-height: 48rpx;
    font-weight: bold;
    margin: 10rpx 0 24rpx;
}

.protectionIndex .value {
    display: flex;
    align-items: flex-end;
    column-gap: 4rpx;
}

.protectionIndexItem {
    width: 50rpx;
    height: 64rpx;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 6rpx;
    background: linear-gradient(180deg, rgba(0, 0, 0, 0.00) 0%, rgba(0, 0, 0, 0.00) 44.09%, rgba(0, 36, 69, 0.09) 44.55%, rgba(5, 36, 65, 0.00) 100%), linear-gradient(180deg, rgba(1, 151, 232, 0.80) 0.5%, rgba(0, 124, 191, 0.80) 100%);
    color: #fff;
    font-size: 56rpx;
    font-weight: bold;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.protectionIndex .value::after {
    content: '分';
    display: inline-block;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    font-weight: bold;
    margin-left: 8rpx;
    color: #fff;
}

.main {
    width: 100%;
    display: flex;
    justify-content: center;
}

.radarChart {
    width: 568rpx;
    height: 399rpx;
}
</style>
