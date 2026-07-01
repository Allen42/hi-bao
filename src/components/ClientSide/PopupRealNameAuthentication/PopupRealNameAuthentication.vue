<script setup lang="ts">
import {ref} from "vue";
import {onShow} from "@dcloudio/uni-app";
import PopupContainer from "@/components/PopupContainer/PopupContainer.vue";
import PersonalInformationProtectionPolicy
    from "@/components/PersonalInformationProtectionPolicy/PersonalInformationProtectionPolicy.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {fetchUserHasRealNameAuthenticationInfo, isWechatMiniProgramPhoneNumberAuthenticated} from "@/services/client";

const popupContainer = ref<InstanceType<typeof PopupContainer>>()
const storageKey = 'clientRealNameAuthenticationHasBeenRemindedStorageKey'

const navigateToRealNameAuthentication = async () => {
    await uni.navigateTo({url: '/packages/client-side/account/real-name-authentication/index'})
    uni.setStorageSync(storageKey, true)
    popupContainer.value?.hide()
}

onShow(async () => {
    const hasRealNameAuthenticationInfo = await fetchUserHasRealNameAuthenticationInfo()
    if(hasRealNameAuthenticationInfo) uni.removeStorageSync(storageKey)
    if(!isWechatMiniProgramPhoneNumberAuthenticated() || uni.getStorageSync(storageKey) || hasRealNameAuthenticationInfo) return
    await uni.hideTabBar()
    await popupContainer.value?.show()
    await uni.showTabBar()
    uni.setStorageSync(storageKey, true)
})

const showAuthenticationClientPopup = async () => {
    const hasRealNameAuthenticationInfo = await fetchUserHasRealNameAuthenticationInfo()
    if(!isWechatMiniProgramPhoneNumberAuthenticated() || hasRealNameAuthenticationInfo) return false
    await uni.hideTabBar()
    popupContainer.value?.show()
    await uni.showTabBar()
    return true
}

defineExpose({
    showAuthenticationClientPopup
})
</script>

<template>
    <PopupContainer ref="popupContainer">
        <view class="popupRealNameAuthentication">
            <view class="main">
                <text class="title">实名认证</text>
                <view class="content">
                    <text>亲爱的 Hi 小苔花用户，为了更好的为你提供专业、快速的服务，根据国家安全、信息相关法律法规，你需要进行实名认证，才可以享受完整服务。\n\n我们也将会根据</text>
                    <PersonalInformationProtectionPolicy class="personalInformationProtectionPolicy"/>
                    <text>对你的信息进行保护与管理，敬请放心。</text>
                </view>
                <StyledButton block size="large" type="intense" @click="navigateToRealNameAuthentication">去实名</StyledButton>
            </view>
            <StyledButton class="cancel" type="text" block @click="popupContainer?.hide()">稍后操作</StyledButton>
        </view>
    </PopupContainer>
</template>

<style scoped>
.popupRealNameAuthentication {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 50rpx;
}

.main {
    width: 600rpx;
    padding: 60rpx;
    box-sizing: border-box;
    border-radius: 60rpx;
    background: linear-gradient(180deg, #D7ECFF 0%, #FFF 100%);
    box-shadow: 0 8rpx 4rpx 0 rgba(255, 255, 255, 0.70) inset;
    position: relative;
}

.main::after {
    content: '';
    display: inline-block;
    position: absolute;
    width: 96rpx;
    height: 96rpx;
    right: -50rpx;
    top: -78rpx;
    background: url("./star.png") no-repeat center / contain;
}

.title {
    color: rgba(6, 20, 37, 0.80);
    font-size: 40rpx;
    font-weight: bold;
    display: flex;
    justify-content: center;
    align-items: center;
    column-gap: 16rpx;
}

.title::before {
    content: '';
    display: block;
    width: 74rpx;
    height: 53rpx;
    background: url("./title.svg") no-repeat center / contain;
}

.content {
    display: inline-block;
    margin: 36rpx 0 48rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.personalInformationProtectionPolicy.personalInformationProtectionPolicy :deep(view) {
    color: #06C6D6;
}

.cancel {
    display: block;
    width: 480rpx;
    height: 104rpx;
}
.cancel.cancel :deep(button){
    color: rgba(255, 255, 255, 0.80);
}
</style>
