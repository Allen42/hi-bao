<script setup lang="ts">
import {ref} from 'vue'
import PopupContainer from "@/components/PopupContainer/PopupContainer.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";

const popupContainer = ref<InstanceType<typeof PopupContainer>>()

const show = async () => {
    return popupContainer.value?.show()
}

defineExpose({show})
</script>

<template>
    <PopupContainer ref="popupContainer">
        <view class="popupProtectionIndex">
            <view class="title">完善保单信息，获取保护指数</view>
            <view class="main">
                <view class="content">
                    <view class="label">根据大数据，让你轻松掌握，你的保障指数</view>
                    <StyledButton type="intense" size="large" shape="round" block @click="popupContainer?.hide(true)">立即开始</StyledButton>
                </view>
            </view>
            <view class="close" @click="popupContainer?.hide()"/>
        </view>
    </PopupContainer>
</template>

<style scoped>
.popupProtectionIndex {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 35rpx;
}

.close {
    width: 56rpx;
    height: 56rpx;
    background: url("./close.svg") no-repeat center / contain;
}

.title {
    text-shadow: 0 0 40rpx rgba(240, 198, 103, 0.63);
    background: linear-gradient(90deg, #F5E0AF 0%, #FFF4DC 48.5%, #F5E0AF 100%);
    background-clip: text;
    -webkit-text-fill-color: transparent;
    font-size: 36rpx;
    line-height: 52rpx;
    display: flex;
    align-items: center;
    column-gap: 9rpx;
}

.title::after {
    content: '';
    display: inline-block;
    width: 52rpx;
    height: 52rpx;
    background: url("./title.png") no-repeat center / contain;
}

.main {
    width: 500rpx;
    height: 632rpx;
    border-radius: 60rpx;
    box-shadow: 0 0 10rpx 0 rgba(103, 174, 240, 0.80), 0 2rpx 6rpx 0 #FFF;
    background: url("./background.png") no-repeat center / cover;
    display: flex;
    justify-content: center;
}

.content {
    margin: auto 75rpx 48rpx;
    display: flex;
    flex-direction: column;
    row-gap: 38rpx;
}

.label {
    width: 400rpx;
    text-align: center;
    color: rgba(6, 24, 37, 0.60);
    font-size: 28rpx;
    line-height: 44rpx;
}
</style>