<script setup lang="ts">
import PopupContainer from "@/components/PopupContainer/PopupContainer.vue";
import PersonalInformationProtectionPolicy
  from "@/components/PersonalInformationProtectionPolicy/PersonalInformationProtectionPolicy.vue";
import {onShow} from "@dcloudio/uni-app";
import {fetchAuthenticationInfo, isWechatMiniProgramPhoneNumberAuthenticated} from "@/services/agent";
import {ref} from "vue";
import {AuthenticationStatus} from "@/types/agent/http";

const popupContainer = ref<InstanceType<typeof PopupContainer>>()
const storageKey = 'agentRealNameAuthenticationHasBeenRemindedStorageKey'

const navigateToRealNameAuthentication = async () => {
  popupContainer.value?.hide()
  try {
    await uni.showTabBar()
  } catch (e) {
    console.warn('uni.showTabBar is not available on this page')
  }
  await uni.navigateTo({url: '/packages/agent-side/account/settings/index'})
  uni.setStorageSync(storageKey, true)
}

onShow(async () => {
  const { authenticationStatus } = await fetchAuthenticationInfo()
  if(authenticationStatus === AuthenticationStatus.FULLY_AUTHENTICATED) uni.removeStorageSync(storageKey)
  if(!isWechatMiniProgramPhoneNumberAuthenticated() || uni.getStorageSync(storageKey) || authenticationStatus === AuthenticationStatus.FULLY_AUTHENTICATED) return
  try {
    await uni.hideTabBar()
  } catch (e) {
    console.warn('uni.showTabBar is not available on this page')
  }
  await popupContainer.value?.show()
  try {
    await uni.showTabBar()
  } catch (e) {
    console.warn('uni.showTabBar is not available on this page')
  }
  uni.setStorageSync(storageKey, true)
})
</script>

<template>
  <PopupContainer ref="popupContainer" class="popupContainer">
    <view class="perfectInformation">
      <view class="title">欢迎使用苔花伴</view>
      <view class="main">
        <text>为了更好的为你提供专业、快速的服务，请尽快完善资料信息\n我们将会根据</text>
        <PersonalInformationProtectionPolicy class="personalInformationProtectionPolicy"/>
        <text>对你的信息进行保护与管理，敬请放心。</text>
      </view>
      <view class="perfectInformationButton" @click="navigateToRealNameAuthentication">去完善</view>
      <view class="tips" @click="popupContainer?.hide()">稍后完善</view>
    </view>
  </PopupContainer>
</template>

<style scoped>
.popupContainer{
  position: absolute;
}
.perfectInformation {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 550rpx;
  height: 692rpx;
  flex-shrink: 0;
  border-radius: 60rpx;
  background: linear-gradient(180deg, #D7ECFF 0%, #FFF 100%);
  box-shadow: 0 8rpx 4rpx 0 rgba(255, 255, 255, 0.70) inset;
  padding: 90rpx 70rpx 40rpx;
  box-sizing: border-box;
}
.perfectInformation::after {
  content: "";
  position: absolute;
  width: 96rpx;
  height: 96rpx;
  top: -78rpx;
  right: -50rpx;
  background: url("./stars.svg") no-repeat center / contain;
}
.perfectInformation::before {
  content: "";
  position: absolute;
  width: 240rpx;
  height: 248rpx;
  top: -43rpx;
  right: -62rpx;
  background: url("./trumpet.svg") no-repeat center / contain;
}
.title {
  color: #061225;
  font-size: 48rpx;
  font-weight: bold;
  margin-bottom: 28rpx;
  width: 412rpx;
  display: flex;
  align-items: center;
  font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
.main {
  color: rgba(6, 20, 37, 0.80);
  font-size: 28rpx;
  line-height: 44rpx;
  margin-bottom: 71rpx;
  font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
.personalInformationProtectionPolicy.personalInformationProtectionPolicy :deep(view) {
  color: #06C6D6;
}
.perfectInformationButton {
  width: 412rpx;
  height: 104rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 99rpx;
  background: linear-gradient(90deg, #04D7E9 0%, #00AAF2 100%);
  color: #fff;
  font-size: 32rpx;
  line-height: 48rpx;
  font-weight: bold;
  margin-bottom: 33rpx;
}
.tips {
  color: #06C6D6;
  font-size: 28rpx;
  line-height: 44rpx;
  font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
</style>