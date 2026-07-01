<script setup lang="ts">
import PopupContainer from "@/components/PopupContainer/PopupContainer.vue"
import {fetchAuthenticationInfo, fetchPersonalSettingInfo} from "@/services/agent"
import {reactive, ref} from "vue";
import {AuthenticationAuditStatus, AuthenticationStatus} from "@/types/agent/http";
import PersonalInformationProtectionPolicy
  from "@/components/PersonalInformationProtectionPolicy/PersonalInformationProtectionPolicy.vue";

const popupContainer = ref<InstanceType<typeof PopupContainer>>()
const authenticationStatus = ref<AuthenticationStatus>(AuthenticationStatus.NOT_AUTHENTICATED)

const personalSettingInfo = reactive<Awaited<ReturnType<typeof fetchPersonalSettingInfo>>>({
    auditStatus: AuthenticationAuditStatus.Pending,
    realNameStatus: 0,
    isSubmitted: false
})

const show = async () => {
  try {
    await uni.hideTabBar()
  } catch (e) {
    console.warn('uni.hideTabBar is not available on this page')
  }
  await getAuthenticationInfo()
  await fetchPersonalData()
  await popupContainer.value?.show()
  try {
    await uni.showTabBar()
  } catch (e) {
    console.warn('uni.showTabBar is not available on this page')
  }
}

const hide = async () => {
  popupContainer.value?.hide()
  try {
    await uni.showTabBar()
  } catch (e) {
    console.warn('uni.showTabBar is not available on this page')
  }
}

const getAuthenticationInfo = async () => {
  const result = await fetchAuthenticationInfo();
  authenticationStatus.value = result.authenticationStatus;
}

async function fetchPersonalData() {
    Object.assign(personalSettingInfo, await fetchPersonalSettingInfo());
}

const navigateToAuth = async (url: string) => {
  await hide();
  await uni.navigateTo({ url });
}

const toProfessionalAccreditation = async () => {
    let jumpUrl = ''
    switch (personalSettingInfo.auditStatus) {
        case AuthenticationAuditStatus.NotSubmitted:
            jumpUrl = '/packages/agent-side/account/professional-accreditation/index'
            break;
        case AuthenticationAuditStatus.Pending:
            jumpUrl = !personalSettingInfo.isSubmitted ? `/packages/agent-side/account/professional-accreditation-review/index?pageStatus=1`
                : '/packages/agent-side/account/professional-accreditation-replenish/index'
            break;
        case AuthenticationAuditStatus.ReviewedPendingSupplements:
        case AuthenticationAuditStatus.Rejected:
        case AuthenticationAuditStatus.Approved:
            jumpUrl = '/packages/agent-side/account/professional-accreditation-replenish/index'
            break;
        default:
            break;
    }
    await navigateToAuth(jumpUrl)
}
defineExpose({show})
</script>

<template>
  <PopupContainer ref="popupContainer" class="popupContainer">
      <view class="authentication">
          <view class="title">
            <view v-if="authenticationStatus === AuthenticationStatus.NOT_AUTHENTICATED">用户认证</view>
            <view class="professionalOnly" v-if="authenticationStatus === AuthenticationStatus.PROFESSIONAL_ONLY">实名认证</view>
            <view class="realNameOnly" v-if="authenticationStatus === AuthenticationStatus.REAL_NAME_ONLY">专业认证</view>
          </view>
          <view class="main">
            <view>亲爱的苔花伴用户，为了更好的为你提供专业、快速的服务，根据国家安全、信息相关法律法规，你需要进行<text v-if="authenticationStatus === AuthenticationStatus.NOT_AUTHENTICATED">实名认证与专业认证</text><text v-if="authenticationStatus === AuthenticationStatus.PROFESSIONAL_ONLY">实名认证</text><text v-if="authenticationStatus === AuthenticationStatus.REAL_NAME_ONLY">专业认证</text>，才可以使用该服务。</view>
            <view>我们也将会根据<PersonalInformationProtectionPolicy class="personalInformationProtectionPolicy"/>对你的信息进行保护与管理，敬请放心。</view>
          </view>
          <view class="authenticationButton" v-if="authenticationStatus === AuthenticationStatus.NOT_AUTHENTICATED || authenticationStatus === AuthenticationStatus.PROFESSIONAL_ONLY" @click="navigateToAuth('/packages/agent-side/account/real-name-authentication/index')">去认证</view>
          <view class="authenticationButton" v-if="authenticationStatus === AuthenticationStatus.REAL_NAME_ONLY" @click="toProfessionalAccreditation">去认证</view>
          <view class="tips" @click="hide">稍后操作</view>
      </view>
  </PopupContainer>
</template>

<style scoped>
.popupContainer{
  position: absolute;
}
.authentication {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 600rpx;
  height: 761rpx;
  flex-shrink: 0;
  border-radius: 60rpx;
  background: linear-gradient(180deg, #D7ECFF 0%, #FFF 100%);
  box-shadow: 0 8rpx 4rpx 0 rgba(255, 255, 255, 0.70) inset;
  padding: 60rpx;
  box-sizing: border-box;
}
.authentication::after {
  content: "";
  position: absolute;
  width: 96rpx;
  height: 96rpx;
  top: -78rpx;
  right: -50rpx;
  background: url("./stars.svg") no-repeat center / contain;
}
.title {
  color: rgba(6, 20, 37, 0.80);
  font-size: 40rpx;
  font-weight: bold;
  margin-bottom: 36rpx;
  display: flex;
  align-items: center;
  column-gap: 16rpx;
  font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
.professionalOnly::before {
  content: "";
  width: 74rpx;
  height: 53rpx;
  flex-shrink: 0;
  background: url("./idCard.svg") no-repeat center / contain;
}
.realNameOnly::before {
  content: "";
  width: 47rpx;
  height: 47rpx;
  flex-shrink: 0;
  background: url("./career.svg") no-repeat center / contain;
}
.main {
  color: rgba(6, 20, 37, 0.80);
  font-size: 28rpx;
  line-height: 44rpx;
  margin-bottom: 48rpx;
  font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
.personalInformationProtectionPolicy.personalInformationProtectionPolicy :deep(view) {
  color: #06C6D6;
}
.authenticationButton {
  width: 480rpx;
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
  margin-bottom: 48rpx;
}
.tips {
  color: rgba(6, 20, 37, 0.80);
  font-size: 28rpx;
  line-height: 44rpx;
  font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}
</style>