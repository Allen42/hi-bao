<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {fetchClientEvaluation} from "@/services/agent";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const clientEvaluation = reactive<Partial<Awaited<ReturnType<typeof fetchClientEvaluation>>>>({})

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(clientEvaluation, await fetchClientEvaluation())
}))

defineEmits<{
    onEvaluationClick: []
}>()
</script>

<template>
    <view class="clientEvaluation">
        <view class="evaluationSummary">
            <view class="professionalScore" @click="$emit('onEvaluationClick')">
                <view class="value">
                    <text class="professionalScoreBeforeTheDecimalPoint">{{clientEvaluation.professionalScoreBeforeTheDecimalPoint}}.</text>
                    <text class="professionalScoreAfterTheDecimalPoint">{{clientEvaluation.professionalScoreAfterTheDecimalPoint}}</text>
                </view>
                <text class="label">专业评分</text>
            </view>
            <view class="clientCount">
                <text class="value">{{clientEvaluation.clientCountText}}</text>
                <text class="label">服务客户</text>
            </view>
            <view class="workYear">
                <text class="value">{{clientEvaluation.workYear}}</text>
                <text class="label">从业年限</text>
            </view>
        </view>
        <view class="impressions">
            <view class="title">
                <text class="titleText">印象</text>
                <text class="evaluationCustomerCount">{{`${clientEvaluation.evaluationCustomerCountText}`}}</text>
            </view>
            <view class="content">
                <view class="impression" v-for="({id, impressionDescription, impressionAgreeCount}) in clientEvaluation.impressions" :key="id">
                    <text class="impressionDescription">{{impressionDescription}}</text>
                    <text class="impressionAgreeCount">{{impressionAgreeCount}}</text>
                </view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.clientEvaluation {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 0 24rpx;
}

.evaluationSummary {
    padding: 24rpx 48rpx;
    border-radius: 20rpx;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.professionalScore,
.clientCount,
.workYear {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 8rpx;
    min-width: 124rpx;
}

.value {
    color: #B89149;
    font-size: 40rpx;
    font-weight: bold;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.professionalScoreAfterTheDecimalPoint {
    font-size: 32rpx;
    line-height: 48rpx;
}

.label {
    font-size: 24rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 36rpx;
    display: flex;
    align-items: center;
}

.professionalScore .label::after {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: url("./right.svg") no-repeat center / contain;
}

.impressions {
    padding: 24rpx;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    background-color: #fff;
    border-radius: 20rpx;
}

.title {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.titleText {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
}

.evaluationCustomerCount {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}

.content {
    display: flex;
    align-items: center;
    gap: 12rpx;
    flex-wrap: wrap;
}

.impression {
    display: inline-block;
    padding: 0 16rpx;
    height: 44rpx;
    border-radius: 200rpx;
    background-color: rgba(157, 185, 201, 0.10);
    vertical-align: middle;
}

.impressionDescription {
    color: rgba(6, 24, 37, 0.60);
    font-size: 24rpx;
    line-height: 36rpx;
}

.impressionAgreeCount {
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    margin-left: 4rpx;
}
</style>