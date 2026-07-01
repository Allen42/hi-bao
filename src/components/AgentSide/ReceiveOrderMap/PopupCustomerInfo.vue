<script setup lang="ts">
import defaultAvatar from "./defaultAvatar.svg";
import {fetchAgentProfile, fetchNearbyUnreceivedRequirements, receiveCustomerRequirement} from "@/services/agent";
import qs from "qs";
import receiveOrder from "@/components/AgentSide/RequirementItem/receiveOrder.svg";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {onMounted, ref} from "vue";
import PopupToast from "@/components/PopupToast/PopupToast.vue";
const props = defineProps<{
    selectCustomer: Awaited<ReturnType<typeof fetchNearbyUnreceivedRequirements>>['requirements'][number]
}>()
const popupToast = ref<InstanceType<typeof PopupToast>>()
const isVIP = ref<boolean>(false)

const onReceiveCustomerRequirement = wrapWithErrorMessage(async () => {
    if(isVIP.value){
        await receiveCustomerRequirement(props.selectCustomer.requirementId)
        await uni.navigateTo({url: `/packages/agent-side/transaction/advisory-dialogue/index?${qs.stringify(
            {userId: props.selectCustomer.userId})}`})
    } else {
        await uni.navigateTo({url: `/packages/agent-side/account/membership-activation/index?showTips=true`})
    }
})

onMounted(async () => {
    const result = await fetchAgentProfile()
    isVIP.value = result.isVIP
})
</script>

<template>
    <view class="popupCustomerInfo" v-if="selectCustomer">
        <view class="customerInfoLayout">
            <image class="customerProfile" :src="selectCustomer.profilePhoto || defaultAvatar" />
            <view class="customerInfo">
                <view class="customerName">{{selectCustomer.customerName}}</view>
                <view class="sceneInfo">
                    <view class="distance">距您{{selectCustomer.distance}}</view>
                    <view class="postedTime">{{selectCustomer.timeSinceOrderPublish}}</view>
                </view>
            </view>
        </view>
        <view class="demandInfoPanel">
            <view class="demandInfo">
                <view class="demandInfoItem">
                    <view class="demandInfoLabel">需求产品</view>
                    <view class="demandInfoValue">{{selectCustomer.insuranceType}}</view>
                </view>
                <view class="demandInfoItem">
                    <view class="demandInfoLabel">保障对象</view>
                    <view class="demandInfoValue">{{selectCustomer.buyingFor}}</view>
                </view>
                <view class="demandInfoItem">
                    <view class="demandInfoLabel">保险预算</view>
                    <view class="demandInfoValue">{{selectCustomer.insuranceBudget}}</view>
                </view>
            </view>
            <view class="operation">
                <StyledButton class="receiveOrder" block size="small" type="primary" :icon="receiveOrder" @click="onReceiveCustomerRequirement">抢单</StyledButton>
            </view>
        </view>
    </view>
    <PopupToast ref="popupToast" />
</template>

<style scoped>
.popupCustomerInfo {
    display: flex;
    flex-direction: column;
    width: 400rpx;
    height: 356rpx;
    border-radius: 32rpx;
    padding: 4rpx;
    box-sizing: border-box;
    background: radial-gradient(114.09% 114.88% at 81.38% 73.58%, #0ECEDE 28.9%, #57A2F6 100%);
    box-shadow: 0 12rpx 9rpx 0 rgba(6, 73, 109, 0.20);
}
.customerInfoLayout {
    display: flex;
    align-items: center;
    padding: 0 20rpx;
    box-sizing: border-box;
    height: 100%;
}
.customerInfo {
    flex: 1;
    display: flex;
    justify-content: space-between;
    flex-direction: column;
}
.customerProfile {
    flex-shrink: 0;
    width: 60rpx;
    height: 60rpx;
    border: 4rpx solid #FFFFFF;
    border-radius: 50%;
    margin-right: 12rpx;
}
.customerName {
    width: 276rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #FFFFFF;
    font-size: 28rpx;
    font-weight: bold;
    line-height: 44rpx;
}
.sceneInfo {
    display: flex;
    justify-content: space-between;
}
.distance,
.postedTime {
    color: rgba(255, 255, 255, 0.60);
    font-size: 20rpx;
    line-height: 32rpx;
}
.demandInfoPanel {
    display: flex;
    flex-direction: column;
    width: 392rpx;
    height: 248rpx;
    padding: 16rpx 24rpx 24rpx 24rpx;
    box-sizing: border-box;
    border-radius: 26rpx;
    background: #FFF;
}
.demandInfo {
    display: flex;
    flex-direction: column;
    padding: 0 8rpx;
    box-sizing: border-box;
    margin-bottom: 12rpx;
}
.demandInfoItem {
    display: flex;
    justify-content: space-between;
    margin-bottom: 12rpx;
}
.demandInfoLabel {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.demandInfoValue {
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
}
.operation {
    display: flex;
    justify-content: space-between;
    column-gap: 24rpx;
}
.receiveOrder.receiveOrder :deep(button) {
    width: 344rpx;
    height: 52rpx;
    border-radius: 12rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: normal;
}
</style>
