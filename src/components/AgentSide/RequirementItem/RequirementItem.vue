<script setup lang="ts">
import qs from "qs"
import {
    fetchAgentInformation,
    type fetchNearbyUnreceivedRequirements,
    receiveCustomerRequirement
} from "@/services/agent";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import ShareImageGenerator from "@/components/ShareImageGenerator/ShareImageGenerator.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import receiveOrder from './receiveOrder.svg'
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import PopupToast from "@/components/PopupToast/PopupToast.vue";
import {ref} from "vue";
import {tryToLoginTencentIMService} from "@/services/client";
import {
    createPayloadForShareLink,
    packetPayload,
    readyForTencentIMService
} from "@/services/theTencentIMService";
import TencentCloudChat from "@tencentcloud/chat";
import {uploadFile} from "@/services/common";

const props = defineProps<{
    order: Awaited<ReturnType<typeof fetchNearbyUnreceivedRequirements>>['requirements'][number],
    isVIP?: boolean
}>()
const shareImageGenerator = ref<InstanceType<typeof ShareImageGenerator>>();

const emit = defineEmits<{
    receivedCustomerRequirement: []
}>()
const popupToast = ref<InstanceType<typeof PopupToast>>()

const onReceiveCustomerRequirement = wrapWithErrorMessage(async () => {
    if(props.isVIP){
        await receiveCustomerRequirement(props.order.requirementId)
        const imagePath = await shareImageGenerator.value?.generateSimpleCard();
        const coverUrl = await uploadFile(imagePath || '');
        emit('receivedCustomerRequirement')
        await tryToLoginTencentIMService()
        const chat = await readyForTencentIMService()
        const { userInfo } = await fetchAgentInformation()
        const { a_id } = userInfo
        const { userId, customerName, insuranceType, buyingFor, insuranceBudget, other } = props.order

        const textMessage = chat.createTextMessage({
            to: userId,
            conversationType: TencentCloudChat.TYPES.CONV_C2C,
            payload: { text: `亲爱的${customerName}，很高兴为您服务，这是我的名片，您可点击查看更多有关我的信息` }
        })
        await chat.sendMessage(textMessage)

        const miniProgramLinkMessage = chat.createCustomMessage({
            to: userId,
            conversationType: TencentCloudChat.TYPES.CONV_C2C,
            payload: packetPayload(createPayloadForShareLink({
                title: '',
                cover: coverUrl || '',
                link: `/packages/client-side/session/contact-information/index?${qs.stringify({agentId: a_id})}`,
                description: ''
            }))
        })
        await chat.sendMessage(miniProgramLinkMessage)

        let demandText = `请确认这是否为您的需求\n1.需求产品：${insuranceType}\n2.保障对象：${buyingFor}\n3.保险预算：${insuranceBudget}`;

        if (other != null && other.trim() !== '' && other != '没有补充') {
            demandText += `\n4.补充说明：${other}`;
        }
        const secondTextMessage = chat.createTextMessage({
            to: userId,
            conversationType: TencentCloudChat.TYPES.CONV_C2C,
            payload: { text: demandText }
        })
        await chat.sendMessage(secondTextMessage)


        await uni.navigateTo({url: `/packages/agent-side/transaction/advisory-dialogue/index?${qs.stringify(
                {userId: props.order.userId})}`})
    } else {
        await uni.navigateTo({url: `/packages/agent-side/account/membership-activation/index?showTips=true`})
    }
})
</script>

<template>
    <view class="requirementItem">
        <view class="profileAndOperates">
            <view class="profile">
                <DefaultAvatarFallback class="profilePhoto" :src="order.profilePhoto" />
                <view class="nameAndTime">
                    <text class="name">{{order.customerName}}</text>
                    <text class="time">{{order.timeSinceOrderPublish}}</text>
                </view>
            </view>
            <view class="operates">
                <StyledButton size="small" type="primary" class="grabOrder" :icon="receiveOrder" @click="onReceiveCustomerRequirement">抢单</StyledButton>
            </view>
        </view>
        <view class="requirements">
            <view><text class="insuranceType">需求产品：{{order.insuranceType}}</text></view>
            <view class="insuranceBudget">
                <text class="buyingFor">保障对象：{{order.buyingFor}}</text>
                <view class="line"/>
                <text class="occupation">保险预算：{{order.insuranceBudget}}</text>
            </view>
        </view>
    </view>
    <PopupToast ref="popupToast" />
    <ShareImageGenerator ref="shareImageGenerator" />
</template>

<style scoped>
.requirementItem {
    padding: 24rpx;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    border-radius: 20rpx;
    border: 2rpx solid #fff;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.54) -0.02%, #FFF 58.95%);
}

.profileAndOperates {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.profile {
    display: flex;
    align-items: center;
    column-gap: 20rpx;
}

.profilePhoto :deep(image) {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
}

.nameAndTime {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

.name {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}

.time {
    color: rgba(6, 26, 37, 0.20);
    font-size: 24rpx;
    line-height: 36rpx;
}

.operates {
    display: flex;
    align-items: center;
    column-gap: 24rpx;
    flex-shrink: 0;
}

.requirements {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
}

.insuranceType,
.buyingFor,
.occupation {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 40rpx;
    display: flex;
}

.insuranceBudget {
    display: flex;
    align-items: center;
    gap: 8rpx;
}

.line {
    width: 32rpx;
    height: 32rpx;
    background: url("./line.svg") no-repeat center / contain;
}

.grabOrder.grabOrder :deep(button){
    line-height: normal;
    width: 112rpx;
    height: 52rpx;
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
