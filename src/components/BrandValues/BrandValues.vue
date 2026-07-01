<script setup lang="ts">
import AppName from "@/components/AppName/AppName.vue";

withDefaults(defineProps<{
    type?: 'primary' | 'normal'
    hideLogo?: boolean
}>(), {
    type: 'normal'
})
</script>

<template>
    <view :class="['brandValues', type]">
        <view class="divider" v-if="!hideLogo">
            <view class="logo">
                <image class="greyLogo" src="./greyLogo.svg" mode="widthFix" /><AppName />
            </view>
        </view>
        <view class="container">
            <view class="valuesItem">
                <view class="counselor" />
                <view class="description">
                    <text class="valueTitle">精选顾问</text>
                    <text class="valueText">专业 · 真诚 · 负责</text>
                </view>
            </view>
            <view class="valuesItem">
                <view class="product" />
                <view class="description">
                    <text class="valueTitle">优选产品</text>
                    <text class="valueText">客观 · 公正 · 海量</text>
                </view>
            </view>
            <view class="valuesItem">
                <view class="service" />
                <view class="description">
                    <text class="valueTitle">贴心服务</text>
                    <text class="valueText">便捷 · 细致 · 主动</text>
                </view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.brandValues{
    display: flex;
    padding: 24rpx 20rpx;
    flex-direction: column;
    align-items: center;
    gap: 36rpx;
}
.logo{
    display: flex;
    justify-content: center;
    align-items: center;
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
}
.greyLogo{
    width: 41rpx;
    height: 28.5rpx;
}
.divider{
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    width: 100%;
    column-gap: 16rpx;
}
.divider:before,
.divider:after {
    content: '';
    display: block;
    width: 200rpx;
    height: 1rpx;
    border-color: rgba(6, 26, 37, 0.10);
    border-style: solid;
    border-width: 1rpx 0 0;
    transform: scaleY(.5);
}
.container{
    display: flex;
    justify-content: space-around;
    padding: 0 24rpx;
    width: 100%;
    box-sizing: border-box;
}
.valuesItem{
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    row-gap: 20rpx;
}
.description {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 6rpx;
}
.valueTitle{
    display: flex;
    column-gap: 4rpx;
    align-items: center;
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
}
.valueTitle::before,
.valueTitle::after {
    content: '';
    display: inline-block;
    width: 16rpx;
    height: 24rpx;
    background: no-repeat center / contain;
}
.valueTitle::before {
    background-image: url("beforeValueTextDecoration.svg");
}
.brandValues.primary .valueTitle::before {
    background-image: url("beforeValueTextDecorationInPrimary.svg");
}
.valueTitle::after {
    background-image: url("afterValueTextDecoration.svg");
}
.brandValues.primary .valueTitle::after {
    background-image: url("afterValueTextDecorationInPrimary.svg");
}
.brandValues.primary .valueTitle {
    color: #06C6D6;
}
.valueText{
    font-size: 20rpx;
    line-height: 32rpx;
    color: rgba(6, 26, 37, 0.30);
}
.counselor,
.product,
.service {
    width: 80rpx;
    height: 80rpx;
    background: no-repeat center / contain;
}
.counselor {
    background-image: url("counselor.svg");
}
.brandValues.primary .counselor {
    background-image: url("counselorInPrimary.svg");
}
.product {
    background-image: url("product.svg");
}
.brandValues.primary .product {
    background-image: url("productInPrimary.svg");
}
.service {
    background-image: url("service.svg");
}
.brandValues.primary .service {
    background-image: url("serviceInPrimary.svg");
}
</style>
