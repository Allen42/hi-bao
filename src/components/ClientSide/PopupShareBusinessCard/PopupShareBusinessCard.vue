<script setup lang="ts">
import {ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";

const slideUp = ref<InstanceType<typeof SlideUp>>()

const show = async () => {
    await slideUp.value?.show()
}

defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp">
        <view class="popupShareBusinessCard">
            <view class="title">分享</view>
            <view class="operates">
                <button class="share" open-type="share">推荐给好友</button>
                <!-- TODO:待将页面处理为可保存到相册的图片 -->
                <button class="saveToAlbum">保存到相册</button>
            </view>
            <StyledButton class="cancel" size="large" block @click="slideUp?.hide()">取消</StyledButton>
        </view>
    </SlideUp>
</template>

<style scoped>
.popupShareBusinessCard {
    margin: 0 32rpx calc(env(safe-area-inset-bottom) + 48rpx) 32rpx;
    border-radius: 32rpx;
    background-color: #fff;
}

.title {
    padding: 24rpx 0;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    display: flex;
    align-items: center;
    column-gap: 32rpx;
}

.title::before {
    content: '';
    width: 10rpx;
    height: 38rpx;
    background-color: #06C6D6;
    border-radius: 0 8rpx 8rpx 0;
}

.operates {
    display: flex;
    justify-content: center;
    align-items: center;
    column-gap: 100rpx;
    margin-bottom: 34rpx;
}

.share,
.saveToAlbum {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 12rpx;
    font-size: 24rpx;
    color: rgba(6, 24, 37, 0.40);
}

.share::before,
.saveToAlbum::before {
    content: '';
    display: inline-block;
    width: 96rpx;
    height: 96rpx;
}

.share::before {
    background: url("./share.svg") no-repeat center / contain;
}

.saveToAlbum::before {
    background: url("./saveToAlbum.svg") no-repeat center / contain;
}

.cancel.cancel :deep(button) {
    border-radius: initial;
}
</style>