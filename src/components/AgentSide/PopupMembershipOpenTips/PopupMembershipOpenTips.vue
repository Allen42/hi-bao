<script setup lang="ts">
import {ref} from "vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
const showPreview = ref(false)

const show = async () => {
    showPreview.value = true
}

const cancel = () => {
    showPreview.value = false
};

defineExpose({show, cancel})
</script>

<template>
    <view v-if="showPreview" class="previewContainer">
        <view class="popupContainer">
            <view class="main">【抢单】为会员功能，请开通会员后使用</view>
            <StyledButton class="know" block type="default" size="large" @click="cancel">我知道了</StyledButton>
        </view>
    </view>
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
.popupContainer {
    position: absolute;
    bottom: 0;
    left: 0;
    display: flex;
    flex-direction: column;
    background-color: #fff;
    border-radius: 32rpx 32rpx 0 0;
    width: 750rpx;
    height: 340rpx;
    gap: 54rpx;
    padding: 64rpx 40rpx 74rpx;
    box-sizing: border-box;
}
.main {
    color: #061225;
    font-size: 32rpx;
    line-height: 48rpx;
}
.know.know :deep(button) {
    width: 670rpx;
    height: 104rpx;
    border-radius: 12rpx;
    background: rgba(6, 198, 214, 0.15);
    color: #06C6D6;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
