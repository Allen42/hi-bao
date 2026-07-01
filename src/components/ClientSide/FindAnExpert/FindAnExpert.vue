<script setup lang="ts">
import RequirementSubmitMap from "@/components/ClientSide/RequirementSubmitMap/RequirementSubmitMap.vue";
import {onMounted, reactive} from "vue";
import {
    checkAndTriggerLogin,
    fetchNearbyExperts, fetchUserHasRealNameAuthenticationInfo,
    isWechatMiniProgramPhoneNumberAuthenticated,
    updateUserLocation
} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";

const nearbyExperts = reactive<Awaited<ReturnType<typeof fetchNearbyExperts>>>({
    agents: [],
    markers: [],
    agentsCount: 0
})
const address = reactive({
    province: '',
    city: ''
})

const loadData = async () => {
    const currentLocation = await wrapWithAuthorizationPrompt(() => new Promise<any>((resolve, reject) => {
        uni.getLocation({type: 'gcj02', success: resolve, fail: reject})
    }))()
    Object.assign(address, await updateUserLocation(currentLocation))
    Object.assign(nearbyExperts, await fetchNearbyExperts())
}

const toNearbyExperts = wrapWithErrorMessage(async () => {
    try {
        await checkAndTriggerLogin();
        if (!isWechatMiniProgramPhoneNumberAuthenticated()) {
            return;
        }
        const hasRealNameAuthenticationInfo = await fetchUserHasRealNameAuthenticationInfo()
        if(!hasRealNameAuthenticationInfo) {
            await uni.switchTab({ url: '/pages/client-side/home/index' })
            uni.$emit('showAuthenticationClientPopup')
            return
        }
        await uni.navigateTo({url: `/packages/client-side/requirement/nearby-experts/index`})
    } catch (error) {
        console.error(error);
    }
})

onMounted(wrapWithErrorMessage(loadData))
</script>

<template>
    <view class="findAnExpert">
        <view class="header">
            <text class="nearbyExpertsCount">附近有{{nearbyExperts.agentsCount}}名专家</text>
            <text class="location">{{ `${address.province} ${address.city}` }}</text>
        </view>
        <view class="mapContainer">
            <RequirementSubmitMap />
            <view @click="toNearbyExperts">
                <button class="operate">找专家</button>
            </view>
        </view>
    </view>
</template>

<style scoped>
.findAnExpert {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    margin: 0 32rpx;
}
.mapContainer {
    width: 100%;
    height: 706rpx;
    border-radius: 20rpx;
    overflow: hidden;
    position: relative;
}
.header {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.nearbyExpertsCount {
    font-size: 28rpx;
    color: rgba(6, 20, 37, 0.80);
    display: flex;
    align-items: center;
    column-gap: 12rpx;
}
.nearbyExpertsCount::before {
    content: '';
    display: inline-block;
    width: 32rpx;
    height: 32rpx;
    background: url("./map.svg") no-repeat center / contain;
}
.location {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
}
.location::before {
    content: '';
    display: inline-block;
    width: 20rpx;
    height: 24rpx;
    background: url("./location.svg") no-repeat center / contain;
}
.operate {
    width: 360rpx;
    height: 128rpx;
    border-radius: 200rpx;
    border: 6rpx solid #FFF;
    background: radial-gradient(116.9% 73.81% at 7.78% 29.3%, rgba(4, 187, 245) 0%, rgba(18, 131, 235) 100%);
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 40rpx;
    font-weight: bold;
    column-gap: 20rpx;
    position: absolute;
    bottom: 84rpx;
    left: 50%;
    transform: translateX(-50%);
    z-index: 3;
    color: white;
}
.operate::before {
    content: '';
    display: inline-block;
    width: 56rpx;
    height: 56rpx;
    background: url("./find.svg") no-repeat center / contain;
}
</style>
