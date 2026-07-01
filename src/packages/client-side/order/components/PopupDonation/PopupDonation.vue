<script setup lang="ts">
import {ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {createTradingOrderForDonation} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError, wrapWithOverrideError} from "@/services/common";

const slideUp = ref<InstanceType<typeof SlideUp>>()
const isDonationSuccess = ref(false)
const amountOptions = ["1", "5", "10"] as const
const agentId = ref<string>()
const orderNumber = ref<string>()
const selectAmountOption = ref<typeof amountOptions[number]>()
const payment = wrapWithErrorMessage(async () => {
    if(!agentId.value) throw new Error('代理人id不存在!')
    if(!orderNumber.value) throw new Error('缺少订单ID!')
    const paymentOptions = await createTradingOrderForDonation({
        agentId: agentId.value, donationAmount: selectAmountOption.value!, orderNumber: orderNumber.value
    })
    await wrapWithOverrideError(async () => await uni.requestPayment(paymentOptions), new APIError('您未完成支付'))()
    isDonationSuccess.value = true
})
const show = (orderInfo: {agentAccountId: string, orderNumber: string}) => {
    agentId.value = orderInfo.agentAccountId
    orderNumber.value = orderInfo.orderNumber
    return slideUp.value?.show()
}
const hide = () => {
    slideUp.value?.hide(isDonationSuccess.value)
    isDonationSuccess.value = false
    selectAmountOption.value = undefined
}
defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp" :closable="false">
        <PopupPanel title="打赏" @close="hide">
            <view class="main">
                <view class="pendingDonationWrapper" v-if="!isDonationSuccess">
                    <view class="title">请选择打赏金额</view>
                    <view class="amountsWrapper">
                        <view :class="['amountOption', {'selected': option === selectAmountOption}]" v-for="(option, index) in amountOptions"
                              :key="index" @click="selectAmountOption = option">
                            ¥ {{ option }}元
                        </view>
                    </view>
                </view>
                <view class="donationSuccessWrapper" v-if="isDonationSuccess">
                    <view class="successTip">
                        成功打赏
                        <text class="unit">¥</text>
                        <text class="amountHighlight">{{ selectAmountOption }}</text>
                    </view>
                </view>
                <view class="footer">
                    <StyledButton
                        class="payment" v-if="!isDonationSuccess" :disabled="!selectAmountOption"
                        size="large" type="primary" block @click="payment"
                    >立即支付</StyledButton>
                    <StyledButton class="confirm" v-if="isDonationSuccess" size="large" type="default" block @click="hide">完成</StyledButton>
                </view>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>
.main {

}
.pendingDonationWrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 48rpx;
    margin-bottom: 48rpx;
}
.title {
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 32rpx;
}
.title::before {
    content: '';
    width: 52rpx;
    height: 52rpx;
    margin-right: 16rpx;
    background: url("purse.svg") no-repeat center / contain;
}
.amountsWrapper {
    display: flex;
    justify-content: space-between;
    align-items: center;
    column-gap: 20rpx;
    width: 100%;
    padding: 0 40rpx;
    box-sizing: border-box;
}
.amountOption {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 210rpx;
    height: 80rpx;
    font-size: 28rpx;
    line-height: 44rpx;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
    transition: all .2s;
}
.amountOption.selected {
    color: #06C6D6;
    background: rgba(6, 198, 214, 0.15);
}
.donationSuccessWrapper {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    row-gap: 24rpx;
    margin-bottom: 48rpx;
}
.donationSuccessWrapper::before {
    content: '';
    width: 160rpx;
    height: 160rpx;
    background: url("./donationSuccess.png") no-repeat center / contain;
}
.successTip {
    font-size: 32rpx;
    line-height: 48rpx;
}
.unit {
    color: #F4992E;
    font-size: 28rpx;
    line-height: 44rpx;
}
.amountHighlight {
    color: #F4992E;
    font-size: 36rpx;
    font-weight: bold;
    line-height: 52rpx;
}
.footer {
    display: flex;
    align-items: center;
    flex-direction: column;
    margin-bottom: 40rpx;
}
.payment,
.confirm {
    display: block;
    width: 622rpx;
}
.confirm.confirm :deep(button){
    font-weight: normal;
}
</style>
