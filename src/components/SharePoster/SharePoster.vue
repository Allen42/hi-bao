<script setup lang="ts">
import {ref, inject, computed} from 'vue'
import TheCanvas from "@/components/TheCanvas/TheCanvas.vue"
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {wrapWithAuthorizationPrompt} from "@/components/WechatMiniProgramAuthorization";
import {providerKey} from "@/pages/agent-side/home/keyts";
import shareAgentPosterGround from './shareAgentPosterGround.png'
import shareClientPosterGround from './shareClientBackGround.png'
import logoUrl from './logo.png'

const props = defineProps<{
  qrCodeUrl: string,
  canvasWidth?: number
  canvasHeight?: number
  miniAppParams?: {
    platformType: 1 | 2,
    pagePath: string,
    sendData?: Record<string, any>
  },
  shareInfo: {
    title?: string,
    subtitle?: string,
    path?: string,
    imageUrl?: string,
    desc?: string
  }
}>()

const emit = defineEmits<{
  (e: 'success', path: string): void
  (e: 'cancel'): void
}>()

const sideType = computed(() => import.meta.env.VITE_APPLICATION_USER_SIDE_TYPE === 'clientSide')
const theCanvas = ref<InstanceType<typeof TheCanvas>>()
const previewImage = ref('')
const showPreview = ref(false)
const shareManager = inject(providerKey)

const drawPoster = async () => {
  if (!theCanvas.value) {
    console.error('Canvas not ready yet');
    return '';
  }
  const { ready, rpxToPx, loadImage } = theCanvas.value!
  const { subtitle, title } = props.shareInfo
  if (!subtitle || !title) {
    console.warn('Subtitle is missing');
    return '';
  }
  const backGround = sideType.value ? shareClientPosterGround : shareAgentPosterGround;
  const canvas = await ready()
  const context = canvas.getContext('2d')!
  const canvasWidth = props.canvasWidth || 1080
  const canvasHeight = props.canvasHeight || 1746
  const [width, height, backgroundHeight, borderRadius, logoWidth, qrCodeWidth] = [canvasWidth, canvasHeight, 1404, 32, 75, 220].map(rpxToPx)
  Object.assign(canvas, { width, height })
  context.clearRect(0, 0, width, height)
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)

  context.save()
  context.beginPath()
  context.moveTo(borderRadius, 0)
  context.arcTo(width, 0, width, borderRadius, borderRadius)
  context.arcTo(width, height, width - borderRadius, height, borderRadius)
  context.arcTo(0, height, 0, height - borderRadius, borderRadius)
  context.arcTo(0, 0, borderRadius, 0, borderRadius)
  context.closePath()
  context.clip()

  const background = await loadImage(backGround)
  context.drawImage(background, 0, 0, width, backgroundHeight)

  const qrCode = await loadImage(props.qrCodeUrl)
  context.drawImage(qrCode, rpxToPx(804), rpxToPx(1467), qrCodeWidth, qrCodeWidth)

  const logo = await loadImage(logoUrl)
  context.drawImage(logo, rpxToPx(56), rpxToPx(1487), logoWidth, logoWidth)
  
  context.font = `${rpxToPx(64)}px HONOR Sans CN`
  context.fillStyle = '#384351'
  context.textAlign = 'center'
  context.fillText(subtitle, rpxToPx(230), rpxToPx(1545))
  context.font = `${rpxToPx(38)}px HONOR Sans CN`
  const titleLocation =  sideType.value ? rpxToPx(384) : rpxToPx(324);
  context.fillText(title, titleLocation, rpxToPx(1630))

  return await theCanvas.value!.save()
}

let resolve = () => {}
const showPosterPreview = async () => {
  if(!previewImage.value) {
    const imageDataUrl = await wrapWithLoadingPrompt(
        async () => await drawPoster(),
        {title: '海报加载中'}
    )()
    if(!imageDataUrl) throw new Error('海报生成失败')
    previewImage.value = imageDataUrl
  }
  showPreview.value = true
  await uni.hideTabBar()
  await new Promise<void>(_resolve => resolve = _resolve)
  await uni.showTabBar()
}

const handleShareCancel = () => {
  resolve()
  showPreview.value = false
  emit('cancel')
}

const saveToAlbum = wrapWithErrorMessage(async () => {
  try {
    await wrapWithAuthorizationPrompt(async () => await uni.saveImageToPhotosAlbum({filePath: previewImage.value}))();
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
})


const shareBusinessCard = async () => {
  const sharePosterGround =  sideType.value ? shareClientPosterGround : shareAgentPosterGround;
  const { title, path, desc } = props.shareInfo
  const shareUid = props.miniAppParams?.platformType === 1 ? uni.getStorageSync('agentUserInfo').agentId : uni.getStorageSync('clientUserInfo').userId
  shareManager?.setShareInfo({
    title,
    path: `${path}?shareUid=${shareUid}`,
    desc,
    imageUrl: sharePosterGround
  })
}

defineExpose({
  showPosterPreview
})
</script>

<template>
  <!-- 海报预览区域 -->
  <view v-if="showPreview" class="previewContainer">
    <image :src="previewImage" mode="aspectFit" class="previewImage" />
    <view class="popupShare">
      <view class="header">
        <view class="title">分享</view>
      </view>
      <view class="main">
        <button class="shareToDialogue" open-type="share" @click="shareBusinessCard">分享到对话</button>
        <button class="saveToAlbum" @click="saveToAlbum">保存到相册</button>
      </view>
      <StyledButton class="cancel" block type="default" size="large" @click="handleShareCancel">取消</StyledButton>
    </view>
  </view>

  <TheCanvas ref="theCanvas" offscreen />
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
  width: 554rpx;
  height: 895rpx;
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