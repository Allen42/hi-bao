<script setup lang="ts">
import type {fetchEvaluationDetail} from "@/services/client";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import StarRating from "@/components/StarRating/StarRating.vue";

defineProps<{
    evaluation: Awaited<ReturnType<typeof fetchEvaluationDetail>>['evaluations'][number]
}>()
</script>

<template>
    <view class="clientEvaluationItem">
        <DefaultAvatarFallback class="profilePhoto" :src="evaluation.profilePhoto" />
        <view class="main">
            <view class="title">
                <text class="nickname">{{evaluation.nickname}}</text>
                <text class="remarkTime">{{evaluation.remarkTime}}</text>
            </view>
            <view class="score">
                <text class="label">评分：</text>
                <StarRating :model-value="Number(evaluation.evaluationScore)" disabled size="small" />
            </view>
            <view class="remarkContent">{{evaluation.remarkContent}}</view>
        </view>
    </view>
</template>

<style scoped>
.clientEvaluationItem {
    width: 100%;
    padding: 24rpx 0;
    display: flex;
    column-gap: 24rpx;
}

.profilePhoto :deep(image) {
    width: 72rpx;
    height: 72rpx;
    border-radius: 50%;
    border: 2rpx solid rgba(6, 26, 37, 0.12);
}

.main {
    flex: 1;
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
}

.title {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.nickname {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}

.remarkTime {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}

.score {
    display: flex;
    align-items: center;
}

.score .label {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}

.score .value {
    color: #B89149;
    font-size: 28rpx;
    line-height: 44rpx;
    padding: 0 9rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.remarkContent {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
</style>
