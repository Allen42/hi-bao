<script setup lang="ts">
import {reactive, ref} from "vue";
import {fetchEvaluationDetail} from "@/services/client";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import ClientEvaluationItem from "@/components/ClientSide/ClientEvaluationItem/ClientEvaluationItem.vue";
import EmptyData from "@/components/EmptyData/EmptyData.vue";

const evaluationDetail = reactive<Awaited<ReturnType<typeof fetchEvaluationDetail>>>({
    professionalScore: '',
    evaluations: [],
    totalCount: 0,
    isEmpty: false,
    isAllDataLoaded: false
})
const slideUp = ref<InstanceType<typeof SlideUp>>()
const agentId = ref('')

const show = async (id: string) => {
    agentId.value = id
    await Promise.race([
        (async () => {
            Object.assign(evaluationDetail, await fetchEvaluationDetail(agentId.value, {currentPage: 1, pageSize: 10}))
        })(),
        new Promise(resolve => setTimeout(resolve, 100))
    ])
    await slideUp.value?.show()
}

defineExpose({show})
const currentPage = ref(0)
const loadMore = async () => {
    if(evaluationDetail.isAllDataLoaded) return
    const {evaluations, isAllDataLoaded} = await fetchEvaluationDetail(agentId.value, {currentPage: ++currentPage.value, pageSize: 10})
    Object.assign(evaluationDetail, {evaluations: [...evaluationDetail.evaluations, ...evaluations], isAllDataLoaded})
}
</script>

<template>
    <SlideUp ref="slideUp">
        <view class="popupEvaluationDetail">
            <view class="header">
                <view class="professionalScore" @click="slideUp?.hide()">
                    <text class="label">客户评分</text>
                    <text class="value">{{evaluationDetail.professionalScore}}</text>
                </view>
                <view class="evaluationClientCount">
                    共计<text class="value">{{` ${evaluationDetail.totalCount} `}}</text>个用户评价
                </view>
            </view>
            <scroll-view class="scrollView" @scrolltolower="loadMore" scroll-y>
                <view class="content" v-if="!evaluationDetail.isEmpty">
                    <ClientEvaluationItem v-for="evaluation in evaluationDetail.evaluations" :key="evaluation.orderId" :evaluation="evaluation" />
                </view>
                <EmptyData v-if="evaluationDetail.isEmpty"/>
            </scroll-view>
        </view>
    </SlideUp>
</template>

<style scoped>
.popupEvaluationDetail {
    background-color: #fff;
    border-radius: 32rpx 32rpx 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 60vh;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx 24rpx;
}

.professionalScore {
    display: flex;
    align-items: center;
}

.professionalScore::before {
    content: '';
    display: inline-block;
    width: 48rpx;
    height: 48rpx;
    background: url("./left.svg") no-repeat center / contain;
}

.professionalScore .label {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    font-weight: bold;
    margin: 0 8rpx 0 20rpx;
}

.professionalScore .value {
    color: #B89149;
    font-size: 36rpx;
    line-height: 52rpx;
    font-weight: bold;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.evaluationClientCount {
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
}

.evaluationClientCount .value {
    color: #B89149;
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.content {
    box-sizing: border-box;
    padding: 0 42rpx env(safe-area-inset-bottom);
    height: fit-content;
}
</style>