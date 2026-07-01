<script setup lang="ts">
import {ref} from "vue";
import StarRating from "@/components/StarRating/StarRating.vue";
import type {fetchOrderDetail} from "@/services/client";
import PopupOrderEvaluation from "@/components/ClientSide/PopupOrderEvaluation/PopupOrderEvaluation.vue";

const props = defineProps<{
    order: Partial<Pick<Awaited<ReturnType<typeof fetchOrderDetail>>,
        'evaluationScore' | 'evaluationContent' | 'evaluationTime' | 'isAllowModifyEvaluation' |
        'remainingEvaluationCount' | 'hasFullEvaluation' | 'hasRemainingEvaluationCount' | 'canAddEvaluationContent'
    >>
}>()
const emit = defineEmits<{
    publishEvaluation: []
}>()
const popupOrderEvaluation = ref<InstanceType<typeof PopupOrderEvaluation>>()

const showPopupOrderEvaluation = async () => {
    await new Promise(resolve => setTimeout(resolve, 300))
    if(!props.order.hasRemainingEvaluationCount) return
    const confirm = await popupOrderEvaluation.value?.show(props.order)
    if(confirm) emit('publishEvaluation')
}

defineExpose({showPopupOrderEvaluation})
</script>

<template>
    <view class="orderEvaluation">
        <view class="header">
            <text>评价</text>
            <text class="commentTime">{{order.evaluationTime}}</text>
        </view>
        <view class="main">
            <view class="evaluationArea" @click="!order.hasFullEvaluation && showPopupOrderEvaluation()">
                <StarRating disabled :model-value="order.evaluationScore" />
                <text v-if="!order.evaluationScore" class="scoringTips">请为我的服务打分</text>
                <text v-if="order.canAddEvaluationContent" class="addComment">写下更多评论</text>
                <view class="evaluationContent" v-if="order.evaluationContent">
                    {{order.evaluationContent}}
                </view>
            </view>
            <view class="toReview" v-if="order.isAllowModifyEvaluation">
                <text class="editCountText">你还可以修改<text class="editCount"> {{order.remainingEvaluationCount}} </text>次</text>
                <button @click="showPopupOrderEvaluation"><text class="editEvaluation">修改评价</text></button>
            </view>
        </view>
        <PopupOrderEvaluation ref="popupOrderEvaluation" />
    </view>
</template>

<style scoped>
.orderEvaluation {
    display: flex;
    flex-direction: column;
    padding: 24rpx;
    border-radius: 20rpx;
    background-color: white;
    box-sizing: border-box;
}
.header {
    display: flex;
    justify-content: space-between;
    font-size: 28rpx;
    margin-bottom: 20rpx;
}
.commentTime {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
}
.main {
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    padding: 32rpx 24rpx;
    border-radius: 20rpx;
    background: rgba(6, 28, 37, 0.02);
}
.evaluationArea{
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 24rpx;
}
.scoringTips {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
}
.addComment,
.editEvaluation{
    display: flex;
    align-items: center;
    font-size: 28rpx;
}
.addComment:after,
.editEvaluation:after {
    content: '';
    width: 36rpx;
    height: 36rpx;
    margin-right: 8rpx;
    background: url("rightArrow.svg") no-repeat center / contain;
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
.toReview {
    display: flex;
    width: 100%;
    justify-content: space-between;
}
.editCountText {
    display: flex;
    align-items: center;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
}
.editCountText:before {
    content: '';
    display: inline-block;
    width: 24rpx;
    height: 24rpx;
    margin-right: 8rpx;
    background: url("warning.svg") no-repeat center / contain;
}
.editCount {
    color: rgba(6, 20, 37, 0.80);
}
.editEvaluation {
    font-size: 24rpx;
}
</style>
