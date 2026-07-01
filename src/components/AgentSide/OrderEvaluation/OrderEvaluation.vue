<script setup lang="ts">
import type {fetchOrderDetail} from "@/services/agent";
import StarRating from "@/components/StarRating/StarRating.vue";
import EmptyData from "@/components/EmptyData/EmptyData.vue";
defineProps<{
    order: Partial<Pick<Awaited<ReturnType<typeof fetchOrderDetail>>, 'evaluationTime' | 'evaluationContent' |
        'evaluationScore' | 'isEmptyEvaluation'>>
}>()

</script>

<template>
    <view class="orderEvaluation">
        <view class="header">
            <text class="title">评价</text>
            <text class="evaluationTime">{{order.evaluationTime}}</text>
        </view>
        <view class="evaluation">
            <template v-if="!order.isEmptyEvaluation">
                <StarRating disabled :model-value="order.evaluationScore" />
                <view class="evaluationContent" v-if="order.evaluationContent">
                    {{order.evaluationContent}}
                </view>
            </template>
            <EmptyData v-else description="暂无评价" background-type="grey" size="small"  />
        </view>
    </view>
</template>

<style scoped>
.orderEvaluation {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 20rpx;
    border-radius: 20rpx;
    background: white;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.title {
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
}

.evaluationTime {
    font-size: 24rpx;
    color: rgba(6, 24, 37, 0.40);
}

.evaluation {
    padding: 32rpx;
    background-color: rgba(6, 28, 37, 0.02);
    border-radius: 20rpx;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    row-gap: 16rpx;
}
.evaluationContent {
    position: relative;
    width: 100%;
    padding: 24rpx;
    box-sizing: border-box;
    border-radius: 12rpx;
    background: #EDF1F4;
    color: rgba(6, 20, 37, 0.60);
    font-size: 28rpx;
    line-height: 44rpx;
}
.evaluationContent:before {
    content: '';
    position: absolute;
    top: 0;
    left: 50%;
    width: 25rpx;
    height: 25rpx;
    transform: rotate(45deg) translateX(-50%);
    background: #EDF1F4;
    border-radius: 5rpx 0 5rpx 0;
}
</style>
