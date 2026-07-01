<script setup lang="ts">
import {computed, getCurrentInstance, onMounted, reactive, ref} from "vue";
import type {MapOnCallouttapEvent} from '@uni-helper/uni-app-types'
import {fetchNearbyExperts} from "@/services/client";
import locationIcon from './location.png'
import anchor from './anchor.png'
import underPoint from './underPoint.png'
import defaultAvatar from './defaultAvatar.svg'
import popupBackground from './popupBackground.png'
import profilePhotoBackground from './profilePhotoBackground.png'
import consult from './consult.png'
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";
import qs from "qs";
const instance = getCurrentInstance()
const props = defineProps<{
    nearbyExperts?: Awaited<ReturnType<typeof fetchNearbyExperts>>
}>()
const location = reactive({
    longitude: 0,
    latitude: 0
})
const showAgentInfoId = ref(0)
const hideAgentInfo = () => {
    showAgentInfoId.value = 0
}
const calloutTap = async (event: MapOnCallouttapEvent) => {
    showAgentInfoId.value = event.detail.markerId
    const query = uni.createSelectorQuery().in(instance?.proxy)
    const consultContext = await new Promise(resolve => query.select(`#consult_${showAgentInfoId.value}`).boundingClientRect(resolve).exec())
    if(!consultContext) return
    const userId = props.nearbyExperts?.agents.find(({id}) => id === String(showAgentInfoId.value))?.userId
    await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({userId})}`})
}

const markers = computed(() => {
    const {longitude, latitude} = location
    const personalMarkers = {id: 0, longitude, latitude, width: uni.upx2px(56), height: uni.upx2px(56), iconPath: locationIcon}
    const nearbyExpertsMarkers = props.nearbyExperts?.markers.map(item => {
        return {
            ...item, alpha: 1, width:1, height: 1, anchorX: 0.5, anchorY: 1, customCallout: {display: 'ALWAYS' as const, anchorX: 0, anchorY: 0}, iconPath: anchor}
    }) || []
    return [...nearbyExpertsMarkers, personalMarkers]
})

onMounted(async () => {
    Object.assign(location, await wrapWithAuthorizationPrompt(() => new Promise<any>((resolve, reject) => {
        uni.getLocation({type: 'gcj02', success: resolve, fail: reject})
    }))())
})
</script>
<template>
    <map
        @tap="hideAgentInfo" id="requirementSubmitMap"
        class="map" :longitude="location.longitude" :latitude="location.latitude"
        :markers="markers" scale="13" @callouttap.stop="calloutTap">
        <cover-view slot="callout">
            <template v-for="({id, profilePhoto, agentName, isCompleteRealNameAuthentication, score, customerNumber}) in (nearbyExperts?.agents || [])" :key="id">
                <cover-view class="profilePhotoContainer" :marker-id="id">
                    <cover-view v-for="index in 15" :key="index" />
                    <cover-view v-if="showAgentInfoId === Number(id)" class="popupAgentInfo">
                        <cover-image class="popupBackground" :src="popupBackground" />
                        <cover-view class="agentInfo">
                            <cover-image class="agentProfile" :src="profilePhoto || defaultAvatar" />
                            <cover-view class="nameAndAuthenticationInfo">
                                <cover-view class="agentName">{{agentName}}</cover-view>
                                <cover-view class="isCompleteRealNameAuthentication">{{isCompleteRealNameAuthentication ? '已实名' : '未实名'}}</cover-view>
                            </cover-view>
                        </cover-view>
                        <cover-view class="serviceInfo">
                            <cover-view class="scoreAndCustomerCount">
                                <cover-view class="scoreLayout">
                                    <cover-view class="score">{{score}}</cover-view>
                                    <cover-view class="scoreText">评分</cover-view>
                                </cover-view>
                                <cover-view class="verticalLine" />
                                <cover-view class="customerNumberLayout">
                                    <cover-view class="customerNumber">{{customerNumber}}</cover-view>
                                    <cover-view class="customerNumberText">服务人次</cover-view>
                                </cover-view>
                            </cover-view>
                            <cover-image class="consult" :id="`consult_${id}`" :src="consult"/>
                        </cover-view>
                    </cover-view>
                    <cover-image class="bubble" :src="profilePhotoBackground" />
                    <cover-image class="profilePhoto" :src="profilePhoto || defaultAvatar" />
                    <cover-image class="underPoint" v-if="showAgentInfoId === Number(id)" :src="underPoint" />
                </cover-view>
            </template>
        </cover-view>
    </map>
</template>

<style scoped>
.map {
    width: 100%;
    height: 100%;
    border-radius: 20rpx;
}
.profilePhotoContainer {
    position: relative;
    padding: 20rpx;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
}

.bubble {
    position: absolute;
    left: 50%;
    bottom: 10rpx;
    transform: translateX(-50%);
    width: 64rpx;
    height: 70rpx;
    z-index: 50;
}

.profilePhoto {
    position: relative;
    z-index: 50;
    width: 56rpx;
    height: 56rpx;
    border-radius: 50%;
    background: #c1c7c9;
}

.underPoint {
    position: absolute;
    left: 50%;
    bottom: 0;
    transform: translateX(-50%);
    width: 27rpx;
    height: 12rpx;
    z-index: 1;
}
.popupAgentInfo {
    position: relative;
    z-index: 100;
    display: flex;
    flex-direction: column;
    width: 427rpx;
    height: 358rpx;
    border-radius: 32rpx;
    margin-bottom: 18rpx;
    padding: 4rpx 17rpx 25rpx 17rpx;
    box-sizing: border-box;
}
.popupBackground {
    position: absolute;
    z-index: -1;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
}
.agentInfo {
    display: flex;
    align-items: center;
    padding: 16rpx 20rpx;
}
.nameAndAuthenticationInfo {
    flex: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.agentProfile {
    width: 60rpx;
    height: 60rpx;
    border: 4rpx solid #FFFFFF;
    border-radius: 50%;
    margin-right: 12rpx;
}
.agentName {
    color: #FFF;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 28rpx;
    line-height: 44rpx;
    font-weight: bold;
}
.isCompleteRealNameAuthentication {
    padding: 0 24rpx;
    box-sizing: border-box;
    border-radius: 12rpx;
    background: #E8F5FF;
    color: #4688B8;
    font-size: 20rpx;
    line-height: 32rpx;
}
.serviceInfo {
    display: flex;
    flex-direction: column;
    width: 392rpx;
    height: 224rpx;
    padding: 20rpx 0;
    box-sizing: border-box;
    border-radius: 26rpx;
    background: #FFF;
}
.scoreAndCustomerCount {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 48rpx;
}
.verticalLine {
    width: 0;
    height: 58rpx;
    border: 1rpx solid rgba(6, 28, 37, 0.08);
}
.scoreLayout,
.customerNumberLayout {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 96rpx;
}
.score {
    color: #B89149;
    font-size: 32rpx;
    line-height: 48rpx;
}
.scoreText,
.customerNumberText {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
    margin-top: 4rpx;
}
.customerNumber {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}
.consult {
    position: relative;
    z-index: 9999;
    width: 296rpx;
    height: 80rpx;
    margin: 16rpx auto 0 auto;
}

</style>
