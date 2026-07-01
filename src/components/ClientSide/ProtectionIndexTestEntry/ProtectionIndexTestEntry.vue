<script setup lang="ts">
import {onShow} from "@dcloudio/uni-app";
import {reactive} from 'vue';
import {fetchProtectTestInformation} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const protectionInformation = reactive<Partial<Awaited<ReturnType<typeof fetchProtectTestInformation>>>>({})
onShow(wrapWithErrorMessage(async () => {
    Object.assign(protectionInformation, await fetchProtectTestInformation())
}))
defineEmits<{
    clickTestProtectionIndex: []
}>()
</script>

<template>
    <view :class="['protectionIndexTestEntry', {completeTestProtectionIndex: protectionInformation.isCompleteTestProtectionIndex}]">
        <view v-if="!protectionInformation.isCompleteTestProtectionIndex" class="testProtectionIndexAndNumberOfCompletedTest">
            <text class="tips">了解保障 获取权威评估</text>
            <view class="testOperates">
                <view class="testProtectionIndex" @click="$emit('clickTestProtectionIndex')">测一测保障指数</view>
                <text class="numberOfCompletedTest">已有 {{protectionInformation.numberOfCompletedTest}} 人完成测试</text>
            </view>
        </view>
        <view v-else :class="['myProtectionIndex',{
                excellent: protectionInformation.isExcellent,
                good: protectionInformation.isGood,
                insufficient: protectionInformation.isInsufficient
            }]">
            <view class="content">
                <view class="protectionIndex">
                    <text class="name">{{`你好 ${protectionInformation.nickname}`}}</text>
                    <text class="tips">您当前的保障指数为：</text>
                    <view class="value">
                        <view class="protectionIndexGroup">
                            <view class="protectionIndexItem" v-for="(protectionIndexItem, index) in protectionInformation.protectionIndexGroup" :key="index">{{protectionIndexItem}}</view>
                        </view>
                    </view>
                </view>
            </view>
            <view class="statusAndOperates">
                <navigator class="knowMore" url="/packages/client-side/order/protection-index-detail/index">进一步了解</navigator>
            </view>
        </view>
    </view>
</template>

<style scoped>
.protectionIndexTestEntry {
    display: flex;
    padding: 0 28rpx;
    background: linear-gradient(282deg, rgba(255, 255, 255, 0.31) 26.67%, rgba(255, 255, 255, 0.43) 96.26%);
    min-height: 260rpx;
    border-radius: 22rpx;
    color: #fff;
    position: relative;
    box-sizing: border-box;
    margin: 0 32rpx;
}
.protectionIndexTestEntry::after {
    content: '';
    display: inline-block;
    position: absolute;
    right: -145rpx;
    bottom: 0;
    width: 470rpx;
    height: 350rpx;
    background: url("./protect.png") no-repeat center / cover;
}
.protectionIndexTestEntry.completeTestProtectionIndex {
    padding: 0 26rpx;
    border: 2rpx solid #fff;
    background: linear-gradient(356deg, rgba(255, 255, 255, 0.60) 3.6%, rgba(255, 255, 255, 0.43) 96.36%);
}
.protectionIndexTestEntry.completeTestProtectionIndex::after {
    display: none;
}
.testProtectionIndexAndNumberOfCompletedTest {
    display: flex;
    flex-direction: column;
    margin-top: 44rpx;
}
.testOperates {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin: 14rpx 15rpx 0;
    row-gap: 20rpx;
}
.testProtectionIndexAndNumberOfCompletedTest .tips {
    color: #061225;
    font-size: 30rpx;
    line-height: 45rpx;
    font-weight: bold;
}
.testProtectionIndex {
    border-radius: 200rpx;
    background-color: rgb(255, 249, 82);
    font-size: 28rpx;
    font-weight: bold;
    color: rgb(77, 56, 2);
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    padding: 0 28rpx;
    height: 78rpx;
    box-shadow: 0 0 5rpx 0 rgba(255, 255, 255, 0.98);
    position: relative;
    z-index: 1;
}
.testProtectionIndex::before {
    content: '';
    display: inline-block;
    width: 32rpx;
    height: 32rpx;
    background: url("test.svg") no-repeat center / contain;
}
.testProtectionIndex::after {
    content: '';
    display: inline-block;
    width: 185rpx;
    height: 29rpx;
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    background-color: rgba(255, 229, 0, 0.90);
    filter: blur(32rpx);
    z-index: 0;
}
.numberOfCompletedTest {
    display: flex;
    align-items: center;
    column-gap: 5rpx;
    color: rgba(32, 80, 115, 0.40);
    font-size: 18rpx;
    line-height: 32rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
.numberOfCompletedTest::before,
.numberOfCompletedTest::after {
    content: '';
    display: inline-block;
    width: 32rpx;
    height: 1rpx;
    background-color: rgba(33, 56, 68, 0.20);
}
.myProtectionIndex {
    width: 100%;
    display: flex;
    justify-content: space-between;
}
.content {
    flex: 1;
    margin: 38rpx 0;
    display: flex;
    column-gap: 4rpx;
}
.content::before {
    content: '';
    display: inline-block;
    flex-shrink: 0;
    width: 36rpx;
    height: 48rpx;
    background: url("./shield.svg") no-repeat center / contain;
}
.protectionIndex {
    display: flex;
    flex-direction: column;
}
.name,
.protectionIndex .tips {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    font-weight: bold;
}
.protectionIndex .tips {
    margin: 4rpx 0 12rpx;
}
.protectionIndex .value {
    display: flex;
    align-items: flex-end;
    column-gap: 12rpx;
}
.protectionIndex .value::after {
    content: '分';
    display: inline-block;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    font-weight: bold;
}
.protectionIndexGroup {
    display: flex;
    align-items: center;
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
.statusAndOperates {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: flex-end;
    margin: 16rpx 0 37rpx;
}
.statusAndOperates::before {
    content: '';
    display: inline-block;
    width: 130rpx;
    height: 112rpx;
    background: no-repeat center / contain;
}
.myProtectionIndex.excellent .statusAndOperates::before {
    background-image: url("./excellent.png");
}
.myProtectionIndex.good .statusAndOperates::before {
    background-image: url("./good.png");
}
.myProtectionIndex.insufficient .statusAndOperates::before {
    background-image: url("./insufficient.png");
}
.knowMore {
    display: flex;
    align-items: center;
    column-gap: 4rpx;
    padding: 0 16rpx 0 20rpx;
    height: 52rpx;
    background: linear-gradient(147deg, rgba(255, 255, 255, 0.77) 29.62%, rgba(255, 255, 255, 0.00) 107.49%);
    border-radius: 200rpx;
    border: 2rpx solid #fff;
    box-sizing: border-box;
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
}
.knowMore::after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./right.svg") no-repeat center / contain;
}
</style>
