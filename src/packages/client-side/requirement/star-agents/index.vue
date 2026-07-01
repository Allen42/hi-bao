<script setup lang="ts">
import {computed, onMounted, reactive, ref, watch} from "vue";
import {fetchStarAgents, updateUserLocation} from "@/services/client";
import StarAgentItem from "@/components/ClientSide/StarAgentItem/StarAgentItem.vue";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {StarAgentSortType} from "@/types/client/http";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";
import PopupStarAgentRecommendationSort from "@/packages/client-side/requirement/components/PopupStarAgentRecommendationSort/PopupStarAgentRecommendationSort.vue";

const city = ref('')
const starAgents = reactive<Awaited<ReturnType<typeof fetchStarAgents>>>({
    agents: [],
    total: 0
})
const filterTypes = [
    {label: '按服务人数', value: StarAgentSortType.InDescendingOrderOfServiceCount},
    {label: '按评分', value: StarAgentSortType.InDescendingOrderOfScore},
    {label: '按距离', value: StarAgentSortType.InAscendingOrderOfDistance}
]
const currentFilterTypeValue = ref(filterTypes[0].value)
const popupStarAgentRecommendationSort = ref<InstanceType<typeof PopupStarAgentRecommendationSort>>()

const filterType = computed(() => filterTypes.find(({value}) => value === currentFilterTypeValue.value) || filterTypes[0])
const filterTypeRange = computed(() => Boolean(city.value) ? filterTypes : filterTypes.filter(({value}) => value !== StarAgentSortType.InAscendingOrderOfDistance))
const currentPage = ref(1)

const updateStarAgents = async () => {
    Object.assign(starAgents, await fetchStarAgents({
        type: currentFilterTypeValue.value,
        currentPage: currentPage.value,
        pageSize: 10
    }))
}

watch(currentFilterTypeValue, async () => {
    currentPage.value = 1
    await updateStarAgents()
})

const updateCity = async () => {
    const currentLocation = await wrapWithAuthorizationPrompt(() => new Promise<any>((resolve, reject) => {
        uni.getLocation({type: 'gcj02', success: resolve, fail: reject})
    }))()
    const {city: userCity} = await updateUserLocation(currentLocation)
    city.value = userCity
}

const existingAgentIds = computed(() => new Set(starAgents.agents.map(agent => agent.id)));

const loadMore = wrapWithErrorMessage(async () => {
    if(starAgents.agents.length >= starAgents.total) return
    const {agents: newAgents } = await fetchStarAgents({type: currentFilterTypeValue.value, currentPage: currentPage.value + 1, pageSize: 10})
    const filteredNewAgents = newAgents.filter(newAgent => !existingAgentIds.value.has(newAgent.id));
    if (filteredNewAgents.length > 0) {
        starAgents.agents.push(...filteredNewAgents)
        currentPage.value += 1
    }
})

onMounted(wrapWithErrorMessage(async () => {
    await updateStarAgents()
    await updateCity()
}))
</script>

<template>
    <view class="starAgents">
        <NavigationBar>明星代理人</NavigationBar>
        <view class="main">
            <view class="locationAndFilter">
                <view class="city" :hidden="!city.length">{{city}}</view>
                <button class="filterType" @click="popupStarAgentRecommendationSort?.show()">
                    <text class="filterTypeText">{{filterType?.label}}</text>
                </button>
            </view>
            <view class="content">
                <view class="title">金牌代理推荐</view>
                <scroll-view class="scrollView" scroll-y enable-back-to-top @scrolltolower="loadMore">
                    <view class="wrapper">
                        <StarAgentItem class="starAgent" v-for="agent in starAgents.agents" :key="agent.id" :agent="agent" :showDistance="currentFilterTypeValue === StarAgentSortType.InAscendingOrderOfDistance"/>
                    </view>
                </scroll-view>
            </view>
        </view>
        <PopupStarAgentRecommendationSort ref="popupStarAgentRecommendationSort" v-model="currentFilterTypeValue" :options="filterTypeRange"/>
    </view>
</template>

<style scoped>
.starAgents {
    height: 100%;
    overflow: hidden;
    background: linear-gradient(180deg, #E6F8FF 0%, #EFF3FD 100%);
    display: flex;
    flex-direction: column;
}
.main {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding-top: 24rpx;
}
.locationAndFilter {
    display: flex;
    justify-content: space-between;
    padding: 0 24rpx;
}
.city {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}
.city:before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url('./location.svg') no-repeat center / contain;
}
.city[hidden] {
    visibility: hidden;
}
.filterType {
    padding: 6rpx 16rpx;
    border-radius: 12rpx;
    background-color: rgba(6, 26, 37, 0.05);
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}
.filterTypeText {
    display: flex;
    align-items: center;
}
.filterTypeText:after {
    content: '';
    display: inline-block;
    margin-left: 4rpx;
    width: 28rpx;
    height: 28rpx;
    background: url("./down.svg") no-repeat center / contain;
}
.content {
    flex: 1;
    overflow: hidden;
    margin: 0 24rpx;
    padding-top: 20rpx;
    border-radius: 20rpx;
    border: 2rpx solid #fff;
    background: linear-gradient(0deg, #FFF 84.95%, rgba(255, 255, 255, 0.50) 100%);
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    box-sizing: border-box;
}
.title {
    margin: 0 24rpx;
    color: #061225;
    font-size: 28rpx;
    line-height: 44rpx;
    font-weight: bold;
    display: flex;
    align-items: center;
}
.title::before {
    content: '';
    display: inline-block;
    width: 42rpx;
    height: 42rpx;
    background: url("./goldMedal.svg") no-repeat center / contain;
}
.scrollView {
    flex: 1;
    overflow: hidden;
}
.wrapper {
    padding: 0 24rpx env(safe-area-inset-bottom);
    position: relative;
}
.wrapper::after {
    content: '';
    display: inline-block;
    border-bottom: 1rpx dashed rgba(6, 26, 37, 0.12);
    position: absolute;
    bottom: 0;
    left: 24rpx;
    right: 24rpx;
}
.wrapper:last-child::after {
    display: none;
}
.scrollView:deep(::-webkit-scrollbar) {
    display: none;
}
</style>
