<script setup lang="ts">
import {onMounted, reactive, ref} from "vue";
import {fetchEvaluationDetail} from "@/services/client";
import ClientEvaluationItem from "@/components/ClientSide/ClientEvaluationItem/ClientEvaluationItem.vue";
import EmptyData from "@/components/EmptyData/EmptyData.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const evaluationDetail = reactive<Awaited<ReturnType<typeof fetchEvaluationDetail>>>({
    professionalScore: '',
    evaluations: [],
    totalCount: 0,
    isEmpty: false,
    isAllDataLoaded: false
})

const props = defineProps<{
    agentId: string
}>()

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(evaluationDetail, await fetchEvaluationDetail(props.agentId, {currentPage: 1, pageSize: 10}))
}))


const currentPage = ref(0)

const loadMore = async () => {
    if(evaluationDetail.isAllDataLoaded) return
    const {evaluations, isAllDataLoaded} = await fetchEvaluationDetail(props.agentId, {currentPage: ++currentPage.value, pageSize: 10})
    Object.assign(evaluationDetail, {evaluations: [...evaluationDetail.evaluations, ...evaluations], isAllDataLoaded})
}

</script>

<template>
    <view class="evaluation">
        <view class="evaluationDetail">
            <view class="header">
                <view class="professionalScore">
                    <text class="label">客户评价</text>
                </view>
                <view class="evaluationClientCount">
                    <text>{{` ${evaluationDetail.totalCount} `}}个用户评价</text>
                </view>
            </view>
            <scroll-view class="scrollView" @scrolltolower="loadMore" scroll-y>
                <view class="content" v-if="!evaluationDetail.isEmpty">
                    <ClientEvaluationItem v-for="evaluation in evaluationDetail.evaluations" :key="evaluation.orderId" :evaluation="evaluation" />
                </view>
                <EmptyData v-if="evaluationDetail.isEmpty"/>
            </scroll-view>
        </view>
    </view>

</template>

<style scoped>
.evaluation {
    padding: 0 24rpx;
}

.evaluationDetail {
    padding: 24rpx;
    box-sizing: border-box;
    width: 100%;
    border-radius: 20rpx;
    background: #fff;
    display: flex;
    flex-direction: column;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16rpx;
}

.professionalScore {
    display: flex;
    align-items: center;
}

.professionalScore .label {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    font-weight: bold;
    margin: 0 8rpx 0 0;
}

.professionalScore .value {
    color: #B89149;
    font-size: 36rpx;
    line-height: 52rpx;
    font-weight: bold;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.evaluationClientCount {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.content {
    box-sizing: border-box;
    height: fit-content;
}
</style>