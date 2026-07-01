<script setup lang="ts">
import {fetchTopThreeVIPAgents} from "@/services/client"
import {ref, reactive, onMounted} from "vue"
import TopThreeVipAgentsItem from "@/components/ClientSide/TopThreeVipAgentsItem/TopThreeVipAgentsItem.vue";

const starAgents = reactive<Awaited<ReturnType<typeof fetchTopThreeVIPAgents>>>([])
const currentStarAgentId = ref<Awaited<ReturnType<typeof fetchTopThreeVIPAgents>>[number]['id']>('0')

const refreshStarAgents = () => {
    currentStarAgentId.value = starAgents[0]?.id || '0'
}

onMounted(async () => {
    starAgents.splice(0, Infinity, ...await fetchTopThreeVIPAgents())
    refreshStarAgents()
})
</script>

<template>
    <view class="starAgents" :hidden="!starAgents.length">
        <view class="starAgentTitle">
            <text class="title">明星代理人</text>
            <navigator class="whole" url="/packages/client-side/requirement/star-agents/index" hover-class="none">全部</navigator>
        </view>
        <view class="topThreeVipAgents">
            <view class="topThreeVipAgent" v-for="agent in starAgents" :key="agent.id">
                <TopThreeVipAgentsItem :agent="agent" />
            </view>
        </view>
    </view>
</template>

<style scoped>
.starAgents {
    padding: 20rpx 24rpx;
    border-radius: 20rpx;
    background: linear-gradient(0deg, #FFF 84.95%, rgba(255, 255, 255, 0.50) 100%);
    box-sizing: border-box;
    border: 2rpx solid #FFF;
    margin: 0 32rpx;
}
.starAgentTitle {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
}
.title {
    font-size: 28rpx;
    display: flex;
    align-items: center;
    column-gap: 6rpx;
}
.whole {
    width: 96rpx;
    height: 48rpx;
    background: rgba(66, 151, 158, 0.04);
    font-size: 24rpx;
    border-radius: 12rpx;
    display: flex;
    justify-content: center;
    align-items: center;
}
.title::before {
    content: '';
    display: inline-block;
    width: 48rpx;
    height: 40rpx;
    background: url("./star.svg") no-repeat center / contain;
}
.topThreeVipAgents {
    display: flex;
    flex-direction: column;
}
.topThreeVipAgent {
    padding: 24rpx 0;
}
.topThreeVipAgent + .topThreeVipAgent {
    border-top: 1rpx dashed rgba(6, 26, 37, 0.12);
}
</style>
