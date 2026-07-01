<script setup lang="ts">
import {inject, ref} from "vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";
import {providerKey} from "@/pages/agent-side/home/keyts";
import {fetchAgentProfile} from "@/services/agent";
import qs from "qs";
import ShareImageGenerator from "@/components/ShareImageGenerator/ShareImageGenerator.vue";
import {uploadFile} from "@/services/common";
import shareAgentPosterGround from "./shareAgentPosterGround.png"

const shareImage = ref('')
const shareCover = ref('')
const showPreview = ref(false)
const shareManager = inject(providerKey)
const shareImageGenerator = ref<InstanceType<typeof ShareImageGenerator>>();

const originalShareInfo = ref({
    title: '不是你在找客户，是客户在找你',
    subtitle: '苔花伴',
    desc: '',
    imageUrl: shareAgentPosterGround,
    path: '/pages/agent-side/home/index'
})

const saveToAlbum = wrapWithErrorMessage(async () => {
    try {
        await wrapWithAuthorizationPrompt(async () => await uni.saveImageToPhotosAlbum({filePath: shareImage.value}))();
        await uni.showToast({
            title: '保存成功',
            icon: 'success',
            duration: 2000
        });
    } catch (error) {
        await uni.showToast({
            title: '保存失败',
            icon: 'error',
            duration: 2000
        });
    }
    showPreview.value = false
})

const show = async (imageUrl: string) => {
    const imagePath = await shareImageGenerator.value?.generateSimpleCard();
    shareCover.value = await uploadFile(imagePath || '');
    shareImage.value = imageUrl
    showPreview.value = true
}

const shareBusinessCard = async () => {
    const {personalizedSignature, agentId} = await fetchAgentProfile()
    shareManager?.setShareInfo({
        title: `您好，这是我的名片`,
        path: `/packages/common/skip-blank-page/index?${qs.stringify({
            path: `/packages/client-side/session/contact-information/index?${qs.stringify({agentId})}`
        })}`,
        desc: personalizedSignature,
        imageUrl: shareCover.value
    })
}

const cancel = () => {
    showPreview.value = false
    if (shareManager) {
        shareManager.setShareInfo({
            title: originalShareInfo.value.title,
            subtitle: originalShareInfo.value.subtitle,
            desc: originalShareInfo.value.desc,
            imageUrl: originalShareInfo.value.imageUrl,
            path: originalShareInfo.value.path
        })
    }
};

defineExpose({show, cancel})
</script>

<template>
    <view v-if="showPreview" class="previewContainer">
        <image :src="shareImage" mode="aspectFit" class="previewImage" />
        <view class="popupShare">
            <view class="header">
                <view class="title">分享</view>
            </view>
            <view class="main">
                <button class="shareToDialogue" open-type="share" @click="shareBusinessCard">推荐给好友</button>
                <button class="saveToAlbum" @click="saveToAlbum">保存到相册</button>
            </view>
            <StyledButton class="cancel" block type="default" size="large" @click="cancel">取消</StyledButton>
        </view>
    </view>
    <ShareImageGenerator ref="shareImageGenerator" />
</template>

<style scoped>
.previewContainer {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.6);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.previewImage {
    width: 464rpx;
    height: 1003rpx;
    border-radius: 32rpx;
    position: absolute;
    bottom: 480rpx;
    left: 50%;
    transform: translateX(-50%);
    overflow: hidden;
}

.popupShare {
    position: absolute;
    bottom: 34rpx;
    left: 32rpx;
    display: flex;
    flex-direction: column;
    background-color: #fff;
    border-radius: 32rpx;
    width: 686rpx;
    height: 380rpx;
}
.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 108rpx;
    padding-right: 24rpx;
    box-sizing: border-box;
}
.title {
    display: flex;
    align-items: center;
    column-gap: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
}
.title::before {
    content: '';
    display: inline-block;
    width: 10rpx;
    height: 38rpx;
    background-color: #06C6D6;
    border-radius: 0 8rpx 8rpx 0;
}
.main {
    display: flex;
    align-items: center;
    justify-content: center;
    column-gap: 100rpx;
    margin-bottom: 34rpx;
}
.shareToDialogue,
.saveToAlbum {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 12rpx;
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.shareToDialogue::before,
.saveToAlbum::before {
    content: '';
    width: 96rpx;
    height: 96rpx;
    background: no-repeat center / contain;
}
.shareToDialogue::before {
    background-image: url("shareToWxChat.svg");
}
.saveToAlbum::before {
    background-image: url("saveToAlbum.svg");
}
.cancel {
    display: block;
}
.cancel.cancel :deep(button) {
    font-weight: normal;
}
</style>
