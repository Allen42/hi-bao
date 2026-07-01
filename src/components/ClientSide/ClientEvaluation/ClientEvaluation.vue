<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {cancelLikeAgentImpression, fetchClientEvaluation, likeAgentImpression} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const clientEvaluation = reactive<Partial<Awaited<ReturnType<typeof fetchClientEvaluation>>>>({})

const props = defineProps<{
    agentId: string
}>()

const toggleLiked = wrapWithErrorMessage(async (params:{
    likedStatus: boolean
    impressionId: number
}) => {
    const {likedStatus, impressionId} = params
    if(!likedStatus) await likeAgentImpression({agentId: props.agentId, impressionId})
    else await cancelLikeAgentImpression({agentId: props.agentId, impressionId})
    await updateClientEvaluation()
    await uni.showToast({title: likedStatus ? '取消点赞成功' : '点赞成功', mask: true})
})

const updateClientEvaluation = async () => {
    Object.assign(clientEvaluation, await fetchClientEvaluation(props.agentId))
}

onMounted(wrapWithErrorMessage(async () => {
    await updateClientEvaluation()
}))

defineEmits<{
    onEvaluationClick: []
}>()
</script>

<template>
    <view class="clientEvaluation">
        <view class="evaluationSummary">
            <view class="professionalScore">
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
                <view :class="['impression', {liked: isLiked}]"
                      v-for="({id, impressionDescription, impressionAgreeCount, isLiked}) in clientEvaluation.impressions"
                      :key="id"
                      @click="toggleLiked({likedStatus: isLiked, impressionId: id})">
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
    vertical-align: middle;
    padding: 0 16rpx;
    height: 44rpx;
    border-radius: 200rpx;
    background-color: rgba(157, 185, 201, 0.10);
}

.impression.liked {
    background-color: rgba(130, 248, 255, 0.30);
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

.impression.liked .impressionDescription,
.impression.liked .impressionAgreeCount {
    color: #06C6D6;
}
</style>