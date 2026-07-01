<script setup lang="ts">
import PopupContainer from "@/components/PopupContainer/PopupContainer.vue";
import {onMounted, ref} from "vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {loginByWechatMiniProgramPhoneNumberAuthentication, isWechatMiniProgramPhoneNumberAuthenticated} from "@/services/client";

const popupContainer = ref<InstanceType<typeof PopupContainer>>()
const toLogin = async () => {
    await loginByWechatMiniProgramPhoneNumberAuthentication()
    popupContainer.value?.hide()
}
onMounted(async () => {
    if(isWechatMiniProgramPhoneNumberAuthenticated()) return
    await uni.hideTabBar()
    await popupContainer.value?.show()
    await uni.showTabBar()
})
</script>

<template>
    <PopupContainer ref="popupContainer" :closable="false">
        <view class="popupLoginReminder">
            <view class="header">
                <text class="title">欢迎使用Hi 小苔花</text>
                <text class="subhead">Hi小苔花将为你提供</text>
            </view>
            <view class="content">
                <text>专业、迅速的代理人匹配</text>
                <text>每日更新的免费保险福利</text>
                <text>高效、透明的沟通场所</text>
            </view>
            <StyledButton class="immediateLogin" type="intense" size="large" block @click="toLogin">立即登录</StyledButton>
            <StyledButton class="cancel" type="text" block @click="popupContainer?.hide()">先看看</StyledButton>
        </view>
    </PopupContainer>
</template>

<style scoped>
.popupLoginReminder {
    position: relative;
    width: 550rpx;
    height: 607rpx;
    box-sizing: border-box;
    border-radius: 60rpx;
    padding: 59rpx 69rpx 33rpx 69rpx;
    background: linear-gradient(180deg, #D7ECFF 0%, #FFF 100%);
    box-shadow: 0 8rpx 4rpx 0 rgba(255, 255, 255, 0.70) inset;
}
.popupLoginReminder:before{
    content: '';
    position: absolute;
    bottom: 0;
    left: 50%;
    z-index: -1;
    transform: translateX(-50%);
    width: 810rpx;
    height: 707rpx;
    background: url("background.png") no-repeat center / contain;
}
.popupLoginReminder:after{
    content: '';
    position: absolute;
    top: -74rpx;
    right: -110rpx;
    width: 330rpx;
    height: 298rpx;
    background: url("./topRightDecoration.png") no-repeat center / contain;
}
.header {
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
    margin-bottom: 48rpx;
}
.title {
    color: #061225;
    font-size: 48rpx;
    font-weight: bold;
    line-height: 68rpx;
}
.subhead {
    color: #B89149;
    font-size: 32rpx;
    line-height: 48rpx;
}
.content {
    display: flex;
    flex-direction: column;
    row-gap: 20rpx;
    margin-bottom: 57rpx;
}
.content > text{
    display: flex;
    align-items: center;
    line-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
}
.content > text:before {
    content: '';
    display: block;
    width: 28rpx;
    height: 28rpx;
    margin-right: 8rpx;
    background: url("./prefixIcon.svg") no-repeat center / contain;
}
.immediateLogin {
    display: block;
    width: 412rpx;
    height: 102rpx;
}
.cancel {
    display: block;
    position: absolute;
    bottom: -102rpx;
    left: 50%;
    width: 412rpx;
    height: 102rpx;
    transform: translateX(-50%);
}
.cancel.cancel :deep(button){
    color: rgba(255, 255, 255, 0.80);
}
</style>
