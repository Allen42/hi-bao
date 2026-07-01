<script setup lang="ts">
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import {ref} from "vue";
import {deletePolicy} from "@/services/client";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
const slideUp = ref<InstanceType<typeof SlideUp>>()

const show = async (policyId: string) => {
    const confirm = await slideUp.value?.show<boolean>()
    if (!confirm) return
    await deletePolicy(policyId)
    await uni.showToast({title: '删除成功', mask: true})
    return confirm
}

defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp">
        <view class="PopupDeletePolicy">
            <view class="header">
                <view class="title">删除保单</view>
                <button class="close" @click="slideUp?.hide()" />
            </view>
            <text class="warning">您正在操作删除保单，该操作一旦执行，数据无法恢复，请问是否执行删除？</text>
            <view class="operates">
                <StyledButton class="cancel" type="text" @click="slideUp?.hide()">取消</StyledButton>
                <StyledButton class="deletePolicy" type="text" @click="slideUp?.hide(true)" block>删除</StyledButton>
            </view>
        </view>
    </SlideUp>
</template>

<style scoped>
.PopupDeletePolicy {
    background-color: #fff;
    border-radius: 32rpx 32rpx 0 0;
    display: flex;
    flex-direction: column;
    row-gap: 30rpx;
    padding-bottom: env(safe-area-inset-bottom);
}
.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 108rpx;
}
.title {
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
    display: inline-block;
    width: 10rpx;
    height: 38rpx;
    background-color: #06C6D6;
    border-radius: 0 8rpx 8rpx 0;
}
.close {
    width: 48rpx;
    height: 48rpx;
    background: url("./close.svg") no-repeat center / contain;
    margin-right: 24rpx;
}
.warning {
    padding: 30rpx 40rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}
.operates {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 108rpx;
}
.cancel,
.deletePolicy{
    flex: 1;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
}
.cancel.cancel :deep(button),
.deletePolicy.deletePolicy :deep(button) {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
}
.cancel.cancel :deep(button) {
    padding-left: 80rpx;
}
.deletePolicy.deletePolicy :deep(button) {
    padding-right: 80rpx;
    color: #F84F52;
    font-weight: bold;
}
.cancel::after {
    content: '';
    display: inline-block;
    width: 3rpx;
    background-color: rgba(6, 28, 37, 0.08);
    position: absolute;
    right: 0;
    top: 36rpx;
    bottom: 36rpx;
}
</style>
