<script setup lang="ts">
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {ref, reactive} from "vue";
import {onShow} from "@dcloudio/uni-app";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {fetchPendingInsuranceTypes} from "@/services/client";

const insuranceTypes = reactive<Awaited<ReturnType<typeof fetchPendingInsuranceTypes>>>([])
const swiperActiveDotIndex = ref(0)
onShow(wrapWithErrorMessage(async () => {
    insuranceTypes.splice(0, Infinity, ...await fetchPendingInsuranceTypes())
}))
</script>
<template>
    <view class="layout" v-if="insuranceTypes.length > 0">
        <view class="pendingInsuranceTypes">
            <view class="title">待完善</view>
            <view class="main">
                <swiper class="swiper" @change="swiperActiveDotIndex = $event.detail.current" circular indicator-color="rgba(6, 26, 37, 0.20)" indicator-active-color="#06C6D6">
                    <swiper-item v-for="(types, index) in insuranceTypes" :key="index" :item-id="index">
                        <view class="container">
                            <view class="insuranceType">
                                <text class="highlight">{{types}}</text>
                                <text>尚未提交保障资料</text>
                            </view>
                            <navigator url="/packages/client-side/order/add-policy/index">
                                <StyledButton class="toImprove" type="intense" block>去完善</StyledButton>
                            </navigator>
                        </view>
                    </swiper-item>
                </swiper>
                <view class="swiperDots">
                    <view
                        :class="['swiperDot', {'active': swiperActiveDotIndex === index}]"
                        v-for="(_, index) in insuranceTypes" :key="index"
                    />
                </view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.layout {
    padding: 0 24rpx;
    box-sizing: border-box;
}
.pendingInsuranceTypes {
    padding: 20rpx 0;
    box-sizing: border-box;
    border-radius: 20rpx;
    border: 2rpx solid #FFFFFF;
    background: url("./texture.svg") no-repeat top 0 right -35rpx / 330rpx 255rpx,
                linear-gradient(0deg, #FFF 50%, rgba(255, 255, 255, 0.80) 100%);
}
.title {
    padding: 0 28rpx;
    font-size: 28rpx;
    font-weight: bold;
    line-height: 44rpx;
}
.main {
    position: relative;
    margin: 16rpx 0;
    height: 204rpx;
    box-sizing: border-box;
}
.swiper {
    width: 100%;
    height: 100%;
}
.container {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 24rpx;
}
.swiperDots {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    column-gap: 12rpx;
    min-height: 36rpx;
    width: 100%;
    padding: 12rpx 0;
    box-sizing: border-box;
}
.swiperDot {
    width: 8rpx;
    height: 8rpx;
    border-radius: 8rpx;
    background: rgba(6, 26, 37, 0.20);
    transition: all .3s;
}
.swiperDot.active {
    width: 36rpx;
    background: #06C6D6;
}
.insuranceType {
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    text-align: center;
}
.highlight {
    color: #F84F52;
    margin-right: 8rpx;
}
.toImprove {
    display: block;
    width: 240rpx;
}
</style>
