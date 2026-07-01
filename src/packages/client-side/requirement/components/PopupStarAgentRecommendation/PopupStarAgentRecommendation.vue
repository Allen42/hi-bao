<script setup lang="ts">
import {nextTick, reactive, ref, watch} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import {fetchStarAgentRecommend} from "@/services/client";
import StarAgentItem from "@/components/ClientSide/StarAgentItem/StarAgentItem.vue";
import PopupStarAgentRecommendationSort
    from "@/packages/client-side/requirement/components/PopupStarAgentRecommendationSort/PopupStarAgentRecommendationSort.vue";
import {StarAgentSortType} from "@/types/client/http";
import EmptyData from "@/components/EmptyData/EmptyData.vue";

const slideUp = ref<InstanceType<typeof SlideUp>>()
const popupStarAgentRecommendationSort = ref<InstanceType<typeof PopupStarAgentRecommendationSort>>()
const sortTypeOptions = [
    {label: '按距离由近到远', value: StarAgentSortType.InAscendingOrderOfDistance },
    {label: '按评分由高到低', value: StarAgentSortType.InDescendingOrderOfScore }
]
const starAgentRecommend = reactive<Partial<Awaited<ReturnType<typeof fetchStarAgentRecommend>>>>({})

const scrollTop = ref(0)
const scrollToTop = async () => {
    scrollTop.value = 1
    await nextTick()
    scrollTop.value = 0
}

const loadStarAgentRecommend = async () => {
    await loadStarAgentRecommendByPage()
    await scrollToTop()
}

const loadMore = async () => {
    if(starAgentRecommend.noMoreToLoad) return
    await loadStarAgentRecommendByPage(starAgentRecommend.currentPage! + 1)
}

const loadStarAgentRecommendByPage = async (currentPage?: number) => {
    Object.assign(starAgentRecommend, await fetchStarAgentRecommend({...starAgentRecommend, currentPage}))
}

const show = async () => {
    if(!starAgentRecommend.isLoaded) loadStarAgentRecommend().then(() => {})
    await slideUp.value?.show()
}

watch(() => starAgentRecommend.sortType, loadStarAgentRecommend)

defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp">
        <view class="popupStarAgentRecommendation">
            <button class="showNearbyExperts" @click="slideUp?.hide()">
                <view class="nearbyExpertsCount">
                    附近 <text class="highlight">{{starAgentRecommend.agentsCount}}</text> 专家
                </view>
            </button>
            <view class="header">
                <view class="title">金牌代理推荐</view>
                <view class="sort" @click="popupStarAgentRecommendationSort?.show()">排序</view>
            </view>
            <scroll-view class="scrollView" scroll-y @scrolltolower="loadMore" :scroll-top="scrollTop">
                <view class="main">
                    <view class="starAgentItem" v-for="agent in starAgentRecommend.agents" :key="agent.id">
                        <StarAgentItem :showDistance="starAgentRecommend.sortType === StarAgentSortType.InAscendingOrderOfDistance" :agent="agent"/>
                    </view>
                    <EmptyData v-if="starAgentRecommend.isEmpty" />
                </view>
            </scroll-view>
        </view>
        <PopupStarAgentRecommendationSort ref="popupStarAgentRecommendationSort" v-model="starAgentRecommend.sortType" :options="sortTypeOptions"/>
    </SlideUp>
</template>

<style scoped>
.popupStarAgentRecommendation{
    position: relative;
    border-radius: 32rpx 32rpx 0 0;
    background: linear-gradient(180deg, #E5F6FF 0%, #FFF 34.27%);
}
.showNearbyExperts{
    position: absolute;
    top: -66rpx;
    left: 50%;
    width: 310rpx;
    height: 68rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    transform: translateX(-50%);
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}
.showNearbyExperts:before{
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: -1;
    transform: translate(-50%, -50%);
    width: 100%;
    height: 100%;
    background: url("headerBackground.svg") no-repeat center / contain;
}
.nearbyExpertsCount{
    display: flex;
    align-items: center;
    justify-content: center;
    column-gap: 12rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
}
.nearbyExpertsCount:before{
    content: '';
    display: block;
    width: 32rpx;
    height: 32rpx;
    background: url("map.svg") no-repeat center / contain;
}
.nearbyExpertsCount:after{
    content: '';
    width: 36rpx;
    height: 36rpx;
    background: url("downArrow.svg") no-repeat center / contain;
}
.highlight{
    color: #06C6D6;
}
.header{
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx 32rpx 16rpx 32rpx;
}
.title{
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
}
.title:before{
    content: '';
    width: 42rpx;
    height: 42rpx;
    background: url("goldMedal.svg") no-repeat center / contain;
}
.sort{
    display: flex;
    justify-content: center;
    align-items: center;
    column-gap: 8rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}
.sort:before{
    content: '';
    width: 36rpx;
    height: 36rpx;
    background: url("sort.svg") no-repeat center / contain;
}
.scrollView{
    height: 800rpx;
}
.main {
    padding-bottom: env(safe-area-inset-bottom);
    box-sizing: border-box;
}
.starAgentItem{
    padding: 0 32rpx;
    box-sizing: border-box;
}
</style>
