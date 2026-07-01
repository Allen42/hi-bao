<script setup lang="ts">
import RequirementSubmitMap from "@/components/ClientSide/RequirementSubmitMap/RequirementSubmitMap.vue";
import {onMounted, reactive, ref} from "vue";
import {fetchNearbyExperts, updateUserLocation} from "@/services/client";
import PopupStarAgentRecommendation from "@/packages/client-side/requirement/components/PopupStarAgentRecommendation/PopupStarAgentRecommendation.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";
import {useTotalMessageUnreadCount} from "@/pages/client-side/service-conversation/hooks";

const unreadCount = useTotalMessageUnreadCount()
const nearbyExperts = reactive<Awaited<ReturnType<typeof fetchNearbyExperts>>>({
    agents: [],
    agentsCount: 0,
    markers: []
})
const address = reactive({
    province: '',
    city: ''
})
const statusBarHeight = ref(0)
const popupStarAgentRecommendation = ref<InstanceType<typeof PopupStarAgentRecommendation>>()
const showStarAgentRecommendation = () => {
    popupStarAgentRecommendation.value?.show()
}
onMounted(wrapWithErrorMessage(async () => {
    const location = await wrapWithAuthorizationPrompt(() => new Promise<any>((resolve, reject) => {
        uni.getLocation({type: 'gcj02', success: resolve, fail: reject})
    }))()
    Object.assign(address, await updateUserLocation(location))
    Object.assign(nearbyExperts, await fetchNearbyExperts())
    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
}))

const back = async () => {
    await uni.navigateBack()
}
</script>

<template>
    <view class="nearbyExpertsContainer">
        <view class="backView" :style="{ top: statusBarHeight + 'px' }" @click="back"></view>
        <RequirementSubmitMap :nearbyExperts="nearbyExperts"/>
        <view class="nearbyExperts">
            <button class="showNearbyExperts" @click="showStarAgentRecommendation">
                <view class="nearbyExpertsCount">
                    附近 <text class="highlight">{{nearbyExperts.agentsCount}}</text> 专家
                </view>
            </button>
        </view>
        <view class="requirementPublishAndContact">
            <navigator url="/packages/client-side/requirement/requirement-submit/index">
                <button class="requirementPublish">发布需求</button>
            </navigator>
            <navigator class="contact" open-type="switchTab" url="/pages/client-side/service-conversation/index">
                <view class="notificationDots" v-if="unreadCount > 0">{{ unreadCount }}</view>
            </navigator>
        </view>
    </view>
    <popupStarAgentRecommendation ref="popupStarAgentRecommendation" />
</template>

<style scoped>
.nearbyExpertsContainer {
    width: 100%;
    height: 100vh;
    position: relative;
}
.backView {
    position: fixed;
    left: 20rpx;
    z-index: 10;
    width: 98rpx;
    height: 98rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: url("arrow.svg") no-repeat center / contain;
    margin-top: 16rpx;
    z-index: 1;
}
.nearbyExperts {
    position: absolute;
    bottom: 253rpx;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    width: 100%;
    justify-content: center;
    align-items: center;
}
.highlight{
    color: #06C6D6;
}
.showNearbyExperts {
    padding: 12rpx 20rpx;
    box-sizing: border-box;
    border-radius: 200rpx;
    background-color: #FFFFFF;
    font-size: 20rpx;
}
.nearbyExpertsCount{
    display: flex;
    align-items: center;
    column-gap: 12rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
}
.nearbyExpertsCount:before{
    content: '';
    display: block;
    width: 32rpx;
    height: 32rpx;
    background: url("./map.svg") no-repeat center / contain;
}
.nearbyExpertsCount:after{
    content: '';
    width: 36rpx;
    height: 36rpx;
    background: url("./upArrow.svg") no-repeat center / contain;
}
.requirementPublishAndContact {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: calc(env(safe-area-inset-bottom) + 20rpx);
    padding: 0 30rpx;
    box-sizing: border-box;
}
.requirementPublishAndContact::before {
    content: '';
    display: inline-block;
    width: 80rpx;
}
.requirementPublish {
    display: flex;
    width: 360rpx;
    height: 128rpx;
    justify-content: center;
    align-items: center;
    column-gap: 20rpx;
    position: absolute;
    bottom: 84rpx;
    left: 50%;
    transform: translateX(-50%);
    z-index: 3;
    border-radius: 99rpx;
    border: 6rpx solid #FFF;
    background: radial-gradient(116.9% 73.81% at 7.78% 29.3%, rgba(4, 187, 245) 0%, rgba(18, 131, 235) 100%);
    color: #FFFFFF;
    font-size: 40rpx;
    font-weight: bold;
    line-height: 53rpx;
}
.requirementPublish::before {
    content: '';
    display: inline-block;
    width: 56rpx;
    height: 56rpx;
    background: url("./publish.svg") no-repeat center / contain;
}
.contact {
    position: absolute;
    right: 32rpx;
    bottom: 93rpx;
    width: 108rpx;
    height: 108rpx;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #FFFFFF;
    box-shadow: 0 0 14rpx 0 rgba(0, 0, 0, 0.15);
}
.contact:before{
    content: '';
    display: inline-block;
    width: 52rpx;
    height: 52rpx;
    background: url("./message.svg") no-repeat center / contain;
}
.notificationDots {
    position: absolute;
    top: 32%;
    left: 68%;
    transform: translate(-50%, -50%);
    z-index: 5;
    display: flex;
    padding: 4rpx 8rpx;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    border-radius: 99rpx;
    border: 2rpx solid #FFFFFF;
    background: #F84F52;
    color: #FFFFFF;
    box-sizing: border-box;
    text-align: center;
    font-size: 20rpx;
    line-height: 20rpx;
}
</style>
