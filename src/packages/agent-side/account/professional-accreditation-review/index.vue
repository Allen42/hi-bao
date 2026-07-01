<script setup lang="ts">
import { ref } from 'vue'
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {onMounted,} from "vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {fetchAgentAccountInformation} from "@/services/agent";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";
import {onLoad} from "@dcloudio/uni-app";

const pageStatus = ref(1)
const sevenDay = ref("")

const subscriptionTemplates = [
    {label: '资料提交提醒', templateId: 'lhbGLEGXlRMxt-1fXNdqRmRzDbcPI4P8UZH0XELJzD4'},
] as const

onLoad((options) => {
    if (options?.pageStatus) {
        pageStatus.value = Number(options?.pageStatus)
    }
})

const authenticationContent = [
  {label: '从业年限',value: '公司APP入司时间截图'},
  {label: '当前职级',value: '公司APP个人职级信息'},
  {label: '最高学历',value: '学历认证截图'},
  {label: '外部荣誉',value: 'MDRT/IDA证书'},
  {label: '继续率',value: '公司内部截图'},
  {label: '年收入',value: '个税完税证明'}
]

onMounted(wrapWithErrorMessage(async () => {
    const { sevenDaysLater } = await fetchAgentAccountInformation()
    sevenDay.value = sevenDaysLater
}))

const back = async () => {
    const templateIds = subscriptionTemplates.map(item => item.templateId);
    await wrapWithAuthorizationPrompt(async () =>
        new Promise<UniApp.RequestSubscribeMessageSuccessCallbackResult>((resolve, reject) =>
            uni.requestSubscribeMessage({
                tmplIds: templateIds,
                success: resolve,
                fail: reject
            })
        )
    )();
    await navigateBack()
}

const navigateBack = async () => {
    await uni.navigateBack()
}

const toProfessionalAccreditation = async () => {
  await uni.redirectTo({url: '/packages/agent-side/account/professional-accreditation-replenish/index'})
}
</script>

<template>
  <view class="professionalAccreditation">
    <NavigationBar hue="black">专业认证</NavigationBar>
    <view class="main" v-if="pageStatus === 1">
      <view class="title">审核中，请耐心等待</view>
      <view class="container">
        <view class="tips">专业认证需提交以下证明材料，请于{{sevenDay}}前提交</view>
        <view class="content">
            <view class="authenticationContent">
              <view class="header">认证内容</view>
              <view class="header">需提交材料</view>
            </view>
            <view class="options" v-for="(option, index) in authenticationContent" :key="index">
              <view class="option">{{option.label}}</view>
              <view class="option">{{option.value}}</view>
            </view>
        </view>
      </view>
      <StyledButton @click="toProfessionalAccreditation" class="replenish" size="large" block>立即补充</StyledButton>
      <view class="back" @click="back">稍后补充</view>
    </view>
    <view class="main" v-if="pageStatus === 2">
      <view class="title">审核中，请耐心等待</view>
      <StyledButton @click="navigateBack" class="confirm" size="large" block>确定</StyledButton>
    </view>
  </view>
</template>

<style scoped>
.professionalAccreditation {
  height: 100%;
  background: #fff;
}

.professionalAccreditation::before {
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
  background: url("./success.svg") no-repeat center / contain;
}

.title {
  color: rgba(6, 20, 37, 0.80);
  text-align: center;
  font-size: 36rpx;
  font-weight: bold;
  line-height: 52rpx;
  margin-bottom: 24rpx;
}

.container {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  align-items: center;
}

.content {
  border-radius: 20rpx;
  border: 1rpx solid rgba(6, 28, 37, 0.08);
  background: #F6F7FA;
  display: flex;
  flex-direction: column;
  width: 640rpx;
}

.authenticationContent,
.options {
  width: 100%;
  display: flex;
  align-items: center;
}

.header,
.option {
  display: flex;
  align-items: center;
  height: 64rpx;
  line-height: 44rpx;
  box-sizing: border-box;
  flex: 1;
}

.header {
  font-size: 28rpx;
  color: #061225;
  font-weight: bold;
}

.option {
  font-size: 26rpx;
  color: rgba(6, 20, 37, 0.80);
  border-top: 1rpx solid rgba(6, 28, 37, 0.08);
}

.header:first-child,
.option:first-child {
  padding-left: 40rpx;
  border-right: 1rpx solid rgba(6, 28, 37, 0.08);
}

.header:last-child,
.option:last-child {
  padding-left: 40rpx;
}

.tips {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  width: 640rpx;
  height: 136rpx;
  padding: 24rpx;
  box-sizing: border-box;
  border-radius: 20rpx;
  background: #FDEEDD;
  color: rgba(6, 20, 37, 0.80);
  font-size: 28rpx;
  line-height: 44rpx;
}

.tips::before {
  content: '';
  width: 36rpx;
  height: 36rpx;
  flex-shrink: 0;
  background: url("./tips.svg") no-repeat center / contain;
}

.replenish.replenish :deep(button),
.confirm.confirm :deep(button) {
  width: 640rpx;
  height: 104rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.replenish.replenish :deep(button) {
  color: #fff;
  background: #06C6D6;
}

.confirm.confirm :deep(button) {
  color: #06C6D6;
  background: rgba(6, 198, 214, 0.15);
}

.back {
  color: rgba(6, 20, 37, 0.80);
  font-size: 32rpx;
  line-height: 48rpx;
}
</style>