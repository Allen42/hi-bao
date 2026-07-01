<script setup lang="ts">
import {computed, ref} from "vue";
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import StyledLabel from "@/components/StyledLabel/StyledLabel.vue";
import StyledCheckboxGroup from "@/components/StyledCheckbox/StyledCheckboxGroup.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import consultationReminder from './consultationReminder.svg'
import orderReminder from "./orderReminder.svg"
import officialServiceReminder from "./officialServiceReminder.svg"
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";
import {wrapWithThrottleFirst} from "@/services/common";
import PopupToast from "@/components/PopupToast/PopupToast.vue";

const popupToast = ref<InstanceType<typeof PopupToast>>()
const subscriptions = [
    {icon: consultationReminder, label: '用户咨询对话提醒', templateId: '6Q7OsoZwq0YzpE9Ku9rQLZMBNHP4XiCgNo9p5T1YC3Q'},
    {icon: orderReminder, label: '订单提醒', templateId: 'wBdu7JpWi9h59HQjPh3XnIjzSfUhjiU__xgNKR1xQ30'},
    {icon: officialServiceReminder, label: '官方服务通知', templateId: 'wfp6aV_t4GLpY3NMgs9yfykSZs4PLJAwLWbDKomQL8w'},
] as const
const templateIds = ref<string[]>([])
const isEmpty = computed(() => templateIds.value.length === 0)

const subscribe = wrapWithErrorMessage(wrapWithThrottleFirst(async () => {
    const result = await wrapWithAuthorizationPrompt(async () => new Promise<UniApp.RequestSubscribeMessageSuccessCallbackResult>((resolve, reject) =>
        uni.requestSubscribeMessage({tmplIds: templateIds.value, success: resolve, fail: reject})
    ))()
    const mapOfTemplateIdResult = result as UniApp.RequestSubscribeMessageSuccessCallbackResult & {
        [key in (typeof subscriptions)[number]['templateId']]: 'accept' | 'reject'
    }
    for (let k = 0; k < subscriptions.length; k++){
        if(mapOfTemplateIdResult.errMsg.includes('ok') && mapOfTemplateIdResult[subscriptions[k].templateId] === 'accept') {
            await popupToast.value?.show({title: '订阅成功！', icon: 'success'})
            break
        }
    }
}))
</script>

<template>
    <view class="messageSubscription">
        <NavigationBar>消息订阅</NavigationBar>
        <view class="title">
            <image class="titleTextImage" src="./title.png" mode="heightFix"/>
            <view class="content">
                <text class="policyNotification">保单通知</text>
                <text class="welfareActivity">福利活动</text>
            </view>
        </view>
        <view class="main">
            <StyledCheckboxGroup block v-model="templateIds">
                <view class="subscriptions">
                    <StyledLabel v-for="({icon, label, templateId}, index) in subscriptions" :key="index">
                        <view class="subscription">
                            <view class="icon" :style="{backgroundImage: `url('${icon}')`}" />
                            <text class="label">{{label}}</text>
                            <StyledCheckbox :value="templateId"/>
                        </view>
                    </StyledLabel>
                </view>
            </StyledCheckboxGroup>
            <StyledButton class="submit" size="large" type="primary" block :disabled="isEmpty" @click="subscribe">立即订阅</StyledButton>
        </view>
    </view>
    <PopupToast ref="popupToast" />
</template>

<style scoped>
.messageSubscription {
    width: 100%;
    height: 100%;
    background: url("./background.png") no-repeat top center / cover;
    display: flex;
    flex-direction: column;
}

.titleTextImage {
    height: 55rpx;
    margin: 48rpx auto 32rpx 58rpx;
}

.content {
    margin-left: 54rpx;
    display: flex;
    align-items: center;
    column-gap: 32rpx;
}

.policyNotification,
.welfareActivity {
    font-size: 28rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 44rpx;
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.policyNotification::before,
.welfareActivity::before {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: url("./checkIcon.svg") no-repeat center / contain;
}

.main {
    flex: 1;
    overflow-y: auto;
    margin: 40rpx 24rpx env(safe-area-inset-bottom);
}

.subscriptions {
    width: 100%;
    background-color: #fff;
    border-radius: 20rpx;
    display: flex;
    flex-direction: column;
    row-gap: 10rpx;
    box-sizing: border-box;
    margin-bottom: 48rpx;
}

.subscription {
    display: flex;
    align-items: center;
    padding: 0 24rpx;
    height: 108rpx;
    column-gap: 12rpx;
}

.icon {
    content: '';
    display: inline-block;
    width: 42rpx;
    height: 42rpx;
    background: center / contain no-repeat;
}

.label {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    margin-right: auto;
}
</style>
