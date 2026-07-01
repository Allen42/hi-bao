<script setup lang="ts">
import qs from "qs";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import consultIcon from "./consult.svg"
import {type fetchInsuranceRecommendations, tryToLoginTencentIMService} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError} from "@/services/common";
import {createPayloadForShareProduct, packetPayload, readyForTencentIMService} from "@/services/theTencentIMService";
import TencentCloudChat from "@tencentcloud/chat";

const props = defineProps<{
    insuranceRecommendation: Awaited<ReturnType<typeof fetchInsuranceRecommendations>>['recommendations'][number]
}>()
const navigateToSessionWindow = wrapWithErrorMessage(async () => {
    const {userId, productName, coverUrl, productId} = props.insuranceRecommendation
    if(!productId) throw new Error("缺少产品ID");
    if(!userId) throw new APIError('找不到该代理人ID')
    await tryToLoginTencentIMService()
    const chat = await readyForTencentIMService()
    const message = chat.createCustomMessage({
        conversationType: TencentCloudChat.TYPES.CONV_C2C, to: userId,
        payload: packetPayload(
            createPayloadForShareProduct({productId, productName: productName!, productImage: coverUrl})
        )
    })
    await chat.sendMessage(message)
    await uni.navigateTo({url: `/packages/client-side/session/conversation-window/index?${qs.stringify({userId: props.insuranceRecommendation.userId})}`})
})
</script>

<template>
    <view class="insuranceRecommendationItem">
        <view class="container">
            <navigator :url="`/packages/client-side/session/product-detail/index?${qs.stringify({productId: String(insuranceRecommendation.productId)})}`">
                <view class="insuranceCover" :style="{backgroundImage: `url('${insuranceRecommendation.coverUrl}')`}" />
            </navigator>
            <view class="insuranceContent">
                <view class="agentInfo">
                    <image class="profilePhoto" :src="insuranceRecommendation.avatar" />
                    <text class="agentName">{{ insuranceRecommendation.agentName }}</text>
                </view>
                <view class="recommendationInfo">
                    <view class="headerInfo">
                        <text class="recommendationTitle">推荐理由</text>
                        <view class="matchedDegree">
                            匹配度 <text class="percentage">{{ insuranceRecommendation.matchedDegree }}</text>
                        </view>
                    </view>
                    <view class="matchedDegreeAndConsult">
                        <view class="reasons">
                            <view class="reason" v-for="(reason, index) in insuranceRecommendation.reason" :key="index">
                                {{reason.indicator}}<text class="reasonHighlight">{{reason.description}}</text>
                            </view>
                        </view>
                        <StyledButton class="consult" @click="navigateToSessionWindow" type="primary"
                            size="small" block :icon="consultIcon"
                        >咨询</StyledButton>
                    </view>
                </view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.insuranceRecommendationItem {
    padding: 0 32rpx;
}
.container{
    overflow: hidden;
    border-radius: 20rpx;
}
.insuranceCover {
    display: block;
    width: 100%;
    height: 300rpx;
    background: #f1f5f7 no-repeat top center / cover;
}
.insuranceContent {
    display: flex;
    column-gap: 26rpx;
    padding: 24rpx;
    background-color: #FFFFFF;
}
.agentInfo {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}
.profilePhoto {
    width: 80rpx;
    height: 80rpx;
    border-radius: 100%;
    overflow: hidden;
    background-color: gray;
}
.agentName {
    max-width: 115rpx;
    height: 44rpx;
    font-size: 28rpx;
    line-height: 44rpx;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.recommendationInfo {
    display: flex;
    flex-direction: column;
    flex: 1;
}
.headerInfo{
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.recommendationTitle {
    display: inline-flex;
    align-items: center;
    gap: 4rpx;
    padding: 4rpx 12rpx;
    box-sizing: border-box;
    font-size: 24rpx;
    line-height: 36rpx;
    margin-bottom: 4rpx;
    border-radius: 16rpx 32rpx 32rpx 0;
    background: rgba(157, 185, 201, 0.15);
}
.recommendationTitle:before {
    content: '';
    width: 28rpx;
    height: 28rpx;
    background: url("./recommendation.svg") no-repeat center / contain;
}
.matchedDegree {
    font-size: 28rpx;
}
.percentage {
    color: #F4992E;
}
.matchedDegreeAndConsult{
    display: flex;
    justify-content: space-between;
    min-height: 72rpx;
    column-gap: 16rpx;
}
.reasons{
    flex: 1;
}
.reason {
    display: -webkit-box;
    width: 100%;
    color: rgba(6, 24, 37, 0.60);
    word-break: break-all;
    font-size: 24rpx;
    line-height: 36rpx;
    text-overflow: ellipsis;
    -webkit-box-orient: vertical;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    overflow: hidden;
}
.reason:before {
    content: '';
    display: inline-block;
    width: 24rpx;
    height: 24rpx;
    background: url("./dot.svg") no-repeat center / contain;
    vertical-align: middle;
}
.reasonHighlight {
    color: #F84F52;
}
.consult {
    display: block;
    align-self: flex-end;
}
</style>
