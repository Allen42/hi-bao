<script setup lang="ts">
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {onMounted, reactive} from "vue";
import {fetchPersonalSettingInfo} from "@/services/agent";
import {AuthenticationAuditStatus} from "@/types/agent/http";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const personalSettingInfo = reactive<Awaited<ReturnType<typeof fetchPersonalSettingInfo>>>({
  auditStatus: AuthenticationAuditStatus.Pending,
  realNameStatus: 0,
  isSubmitted: false,
})

onMounted(wrapWithErrorMessage(async () => {
  Object.assign(personalSettingInfo, await fetchPersonalSettingInfo())
}))

const back = async () => {
  await uni.navigateBack()
}

const toProfessionalAccreditation = async () => {
  await uni.redirectTo({url: "/packages/agent-side/account/professional-accreditation/index"})
}
</script>

<template>
  <view class="realNameAuthentication">
    <NavigationBar hue="black">实名认证</NavigationBar>
    <view class="main">
      <view class="title">实名认证成功!</view>
      <StyledButton @click="toProfessionalAccreditation" v-if="personalSettingInfo.auditStatus === AuthenticationAuditStatus.NotSubmitted || personalSettingInfo.auditStatus === AuthenticationAuditStatus.Rejected" class="authentication" size="large" block>去专业认证</StyledButton>
      <view class="back" @click="back">返回</view>
    </view>
  </view>
</template>

<style scoped>
.realNameAuthentication {
  height: 100%;
  background: #fff;
}

.realNameAuthentication::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 630rpx;
  opacity: 0.2;
  background: linear-gradient(180deg, #02C2FF 0%, #FFF 100%);
}

.main {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48rpx;
  margin-top: 110rpx;
}

.main::before {
  content: '';
  width: 194rpx;
  height: 204rpx;
  flex-shrink: 0;
  margin-bottom: 26rpx;
  background: url("./success.svg") no-repeat center / contain;
}

.title {
  color: rgba(6, 20, 37, 0.80);
  text-align: center;
  font-size: 36rpx;
  font-weight: bold;
  line-height: 52rpx;
}

.authentication.authentication :deep(button) {
  width: 640rpx;
  height: 104rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back {
  color: rgba(6, 20, 37, 0.80);
  font-size: 32rpx;
  line-height: 48rpx;
}
</style>