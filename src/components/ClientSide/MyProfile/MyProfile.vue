<script setup lang="ts">
import {
    checkAndTriggerLogin,
    fetchMyProfile,
    getMiniClientAppQRCode,
    isWechatMiniProgramPhoneNumberAuthenticated
} from "@/services/client";
import {onMounted, reactive, ref} from "vue";
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";
import SharePoster from "@/components/SharePoster/SharePoster.vue";
import type {ShareInfo} from "@/pages/agent-side/home/keyts";

const shareInfo = reactive<ShareInfo>({
  subtitle: '苔友汇',
  title: '投保有困难？快来看看这个宝藏小程序',
  desc: '',
  imageUrl: '',
  path: 'pages/client-side/home/index'
})
const myProfile = reactive<Partial<Awaited<ReturnType<typeof fetchMyProfile>>>>({})
const posterRef = ref<InstanceType<typeof SharePoster>>()

const showPoster = async () => {
    try {
        await checkAndTriggerLogin();
        if (!isWechatMiniProgramPhoneNumberAuthenticated()) {
            return;
        }
        if (posterRef.value) {
            await posterRef.value.showPosterPreview()
        }
    } catch (error) {
        console.error(error);
    }
}
const qrCode = ref('')
const load = async () => {
    Object.assign(myProfile, await fetchMyProfile())
}

onMounted(async () => {
    await load()
    qrCode.value = await getMiniClientAppQRCode({pagePath: 'pages/client-side/home/index', platformType: 2})
})

const toModifyPersonalInfo = async () => {
    const {eventChannel} = await uni.navigateTo({url: "/packages/client-side/account/modify-personal-info/index"})
    eventChannel.on('personalInfoSubmit', load)
}
</script>

<template>
    <view class="myProfile">
        <view class="profilePhotoAndRealName">
            <DefaultAvatarFallback class="profilePhoto" :src="myProfile.profilePhoto" />
            <view class="realName">
                <view class="nickname">
                  <view class="nickNameContent">{{ myProfile.nickname }}</view>
                  <text v-if="myProfile.isRealNameAuthentication" class="realNameAuthentication">已实名认证</text>
                </view>
                <view hover-class="none" class="modifyPersonalInfo" @click="toModifyPersonalInfo">修改资料</view>
            </view>
        </view>
        <view class="mineShareQrcode" @click="showPoster">
          <view>我的分享码</view>
        </view>
    </view>
    <SharePoster
        ref="posterRef"
        :share-info="shareInfo"
        :qr-code-url="qrCode"
        :mini-app-params ="{
            platformType: 2,
            pagePath: 'pages/client-side/home/index'
          }"
    />
</template>

<style scoped>
.myProfile {
    height: 146rpx;
    width: 686rpx;
    padding: 20rpx 24rpx;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 0 32rpx;
    border-radius: 20rpx;
    border: 2rpx solid #FFF;
    background: linear-gradient(153deg, #FFF 0.99%, #FFF 15.78%, rgba(255, 255, 255, 0.28) 101.57%);
}
.modifyPersonalInfo {
    margin: 0;
    padding: 0;
    font-size: 20rpx;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #06C6D6;
    gap: 6rpx;
}
.modifyPersonalInfo::before {
    content: '';
    width: 24rpx;
    height: 24rpx;
    flex-shrink: 0;
    background: url("./iconEdit.svg") no-repeat center / contain;
}
.profilePhotoAndRealName {
    display: flex;
    align-items: center;
    column-gap: 20rpx;
}
.profilePhoto {
    width: 90rpx;
    height: 90rpx;
    border-radius: 50%;
    border: 4rpx solid #FFF;
}
.profilePhoto :deep(image) {
    width: 100%;
    height: 100%;
    border-radius: 50%;
}
.realName {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    font-size: 32rpx;
}
.nickname {
    display: flex;
    align-items: center;
    color: #061225;
    font-size: 32rpx;
    line-height: 48rpx;
    gap: 10rpx;
}
.nickNameContent {
    max-width: 186rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.realNameAuthentication {
    font-size: 20rpx;
    line-height: 32rpx;
    color: rgba(6, 24, 37, 0.4);
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}
.realNameAuthentication::before{
    content: '';
    display: inline-block;
    width: 21rpx;
    height: 21rpx;
    background: url("authentication.svg") no-repeat center / contain;
}
.mineShareQrcode {
    width: 156rpx;
    height: 106rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 20rpx;
    line-height: 130%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10rpx;
}
.mineShareQrcode::before {
    content: '';
    width: 40rpx;
    height: 40rpx;
    flex-shrink: 0;
    background: url("./iconCode.svg") no-repeat center / contain;
}
</style>
