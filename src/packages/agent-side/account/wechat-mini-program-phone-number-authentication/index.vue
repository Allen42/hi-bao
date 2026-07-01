<script setup lang="ts">
import {getCurrentInstance, onMounted, ref} from "vue";
import {onUnload} from "@dcloudio/uni-app";
import type {ButtonOnGetphonenumber} from '@uni-helper/uni-app-types'
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import PersonalInformationProtectionPolicy
    from "@/components/PersonalInformationProtectionPolicy/PersonalInformationProtectionPolicy.vue";
import {AuthenticationError} from "@/services/common";
import {authenticationEventName} from "@/services/agent";
import {clearAllLoadingPrompts, wrapWithErrorMessage} from "@/components/ErrorMessage";

const agreed = ref(false)

const instance = getCurrentInstance()?.proxy as any as {getOpenerEventChannel?: () => UniNamespace.EventChannel}
const eventChannel = instance?.getOpenerEventChannel?.()

const emitEvent = (eventName: string, data: any) => {
    if (eventChannel && typeof eventChannel.emit === 'function') {
        eventChannel.emit(eventName, data)
    } else {
        console.warn('eventChannel not available or emit not a function')
    }
}
const onGetPhoneNumber: ButtonOnGetphonenumber = wrapWithErrorMessage(async (event) => {
    const {code, errMsg} = event.detail
    if (errMsg?.includes('no permission')) throw new Error('小程序账号缺少手机号认证资格')
    try {
        if (!code) {
            emitEvent(authenticationEventName, new AuthenticationError('用户拒绝手机号认证'))
        } else {
            emitEvent(authenticationEventName, code)
        }
    } finally {
        await uni.navigateBack()
    }
})

onMounted(clearAllLoadingPrompts)
onUnload(async () => {
    emitEvent(authenticationEventName, new AuthenticationError('用户未授权手机号认证'))
})
</script>

<template>
    <view class="theWechatMiniProgramPhoneNumberAuthentication">
        <NavigationBar disabled>登录</NavigationBar>
        <view class="main">
            <image class="logo" src="./logo.svg" />
            <view class="title">欢迎使用Hi苔花伴！请先登录</view>
            <StyledButton class="login" size="large" type="primary" block :disabled="!agreed" open-type="getPhoneNumber" @getphonenumber="onGetPhoneNumber">手机号一键登录</StyledButton>
            <navigator class="nextTime" open-type="navigateBack">
                <StyledButton type="text" block>下次再来</StyledButton>
            </navigator>
            <view class="tips">请勾选相关协议</view>
            <StyledCheckbox class="agreement" size="small" v-model="agreed">
                <view class="content">
                    请您阅读
                    <PersonalInformationProtectionPolicy type="service" from="agent" />及
                    <PersonalInformationProtectionPolicy type="policy" from="agent" />
                    勾选同意后可使用更多服务
                </view>
            </StyledCheckbox>
        </view>
    </view>
</template>

<style scoped>
.theWechatMiniProgramPhoneNumberAuthentication {

}

.main {
    padding: 160rpx 32rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.logo {
    width: 140rpx;
    height: 140rpx;
    border-radius: 100%;
}

.title {
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    color: #061225;
    margin-top: 16rpx;
}

.login {
    width: 100%;
    margin-top: 120rpx;
}

.nextTime {
    margin-top: 24rpx;
    width: 100%;
}

.nextTime.nextTime :deep(button) {
    height: 70rpx;
    line-height: 70rpx;
    color: #576B95;
}

.tips {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 20, 37, 0.80);
    margin-top: 36rpx;
    align-self: flex-start;
}

.agreement {
    margin-top: 10rpx;
}

.content {
    margin-bottom: -38rpx;
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
    opacity: .9;
}
</style>