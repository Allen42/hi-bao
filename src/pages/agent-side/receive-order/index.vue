<script setup lang="ts">
import {onMounted, reactive, ref} from "vue";
import NearbyUnreceivedRequirements from "@/components/AgentSide/NearbyUnreceivedRequirements/NearbyUnreceivedRequirements.vue";
import ReceiveOrderMap from "@/components/AgentSide/ReceiveOrderMap/ReceiveOrderMap.vue";
import StyledSwitch from "@/components/StyledSwitch/StyledSwitch.vue";
import CustomizeOnlineTime from "@/components/AgentSide/CustomizeOnlineTime/CustomizeOnlineTime.vue";
import StyledLabel from "@/components/StyledLabel/StyledLabel.vue";
import {fetchNearbyUnreceivedRequirements, updateRadarSwitchStatus} from "@/services/agent";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {onShow} from "@dcloudio/uni-app"
import {fetchAuthenticationInfo} from '@/services/agent'
import {AuthenticationStatus} from "@/types/agent/http";

const nearbyUnreceivedRequirements = reactive<Awaited<ReturnType<typeof fetchNearbyUnreceivedRequirements>>>({
    requirements: [],
    customerMarkers: [],
    isEmpty: false,
    hasRemainingTimesForAccelerateCooldown: false,
    timeRange: ['', ''],
    isRadarOn: true
})
const isVIP = ref(false)
const showMask = ref(true)
const loadData = async () => {
    Object.assign(nearbyUnreceivedRequirements, await fetchNearbyUnreceivedRequirements())
}
const switchRadar = async () => {
    const radarStatus = !nearbyUnreceivedRequirements.isRadarOn
    await updateRadarSwitchStatus(radarStatus)
    if(radarStatus) await loadData()
    else {Object.assign(nearbyUnreceivedRequirements, {customerMarkers: [], requirements: []})}
}

onShow(async () => {
    const { authenticationStatus, isVip } = await fetchAuthenticationInfo()
    isVIP.value = isVip
    if (authenticationStatus !== AuthenticationStatus.FULLY_AUTHENTICATED) {
        await uni.switchTab({ url: '/pages/agent-side/home/index' })
        uni.$emit('showAuthenticationPopup')
    }else {
        showMask.value = false
    }
})

onMounted(wrapWithErrorMessage(loadData))
</script>

<template>
    <view v-if="showMask" class="mask">跳转中...</view>
    <view v-else class="receiveOrder">
        <view class="receiveOrderMap">
            <ReceiveOrderMap :nearbyUnreceivedRequirements="nearbyUnreceivedRequirements" />
            <view class="controlBar">
                <StyledLabel>
                    <view class="radarSwitch" @click="switchRadar">
                        <StyledSwitch class="styledSwitch" v-model="nearbyUnreceivedRequirements.isRadarOn"/>
                        <text>雷达\n开关</text>
                    </view>
                </StyledLabel>
                <CustomizeOnlineTime class="customizeOnlineTime" />
            </view>
        </view>
        <NearbyUnreceivedRequirements @switchRadar="switchRadar" @loadData="loadData"
            :nearbyUnreceivedRequirements="nearbyUnreceivedRequirements" :isVIP="isVIP"
        />
    </view>
</template>

<style scoped>
.mask {
    width: 100%;
    height: 100vh;
    background-color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
}

.receiveOrder {
    height: 100%;
    display: flex;
    flex-direction: column;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.receiveOrderMap {
    flex: 1;
    overflow: hidden;
    position: relative;
}

.controlBar {
    position: absolute;
    z-index: 1;
    padding: 16rpx 0;
    border-radius: 20rpx;
    background-color: #fff;
    bottom: 85rpx;
    right: 20rpx;
    width: 76rpx;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
}

.controlBar::after {
    content: '';
    display: inline-block;
    width: 45rpx;
    height: 1rpx;
    background-color: rgba(6, 26, 37, 0.10);
    margin: 12rpx auto;
}

.radarSwitch {
    display: flex;
    flex-direction: column;
    row-gap: 8rpx;
    justify-content: center;
    align-items: center;
    text-align: center;
    color: rgba(6, 20, 37, 0.80);
    font-size: 20rpx;
    line-height: 26rpx;
}

.styledSwitch {
    width: 50rpx;
}

.customizeOnlineTime {
    order: 1;
}
</style>
