<script setup lang="ts">
import {ref} from 'vue'
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import {modifyPolicy} from "@/services/client";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
const slideUp = ref<InstanceType<typeof SlideUp>>()
const show = async (policyId: string) => {
    const confirm = await slideUp.value?.show<boolean>()
    if(!confirm) return
    await modifyPolicy({id: policyId, relation: selectedRelation.value})
    await uni.showToast({title: '修改成功', icon:'none'})
    return true
}
defineExpose({show})
const relations = ['自己', '伴侣', '孩子', '父母', '其他']
const selectedRelation = ref('自己')
</script>

<template>
    <SlideUp ref="slideUp">
        <view class="popupModificationTheInsured">
            <view class="header">
                <view class="title">修改被保人标签</view>
                <button class="close" @click="slideUp?.hide()" />
            </view>
            <view class="options">
                <view :class="['option', {'active': selectedRelation === relation}]"
                    v-for="(relation, index) in relations" :key="index"
                    @click="selectedRelation = relation">{{relation}}</view>
            </view>
            <view class="operates">
                <StyledButton class="cancel" type="text" @click="slideUp?.hide()">取消</StyledButton>
                <StyledButton class="save" type="text" @click="slideUp?.hide(true)" block>保存</StyledButton>
            </view>
        </view>
    </SlideUp>
</template>

<style scoped>
.popupModificationTheInsured {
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
.options {
    display: flex;
    padding: 0 40rpx;
    align-items: center;
    justify-content: space-between;
    column-gap: 16rpx;
}
.option {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
    display: flex;
    align-items: center;
    height: 52rpx;
    padding: 0 32rpx;
    border-radius: 200rpx;
    background-color: rgba(157, 185, 201, 0.15);
}
.option.active {
    color: #06C6D6;
    background-color: rgba(6, 198, 214, 0.15);
}
.operates {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 108rpx;
}
.cancel,
.save{
    flex: 1;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
}
.cancel.cancel :deep(button),
.save.save :deep(button) {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
}
.cancel.cancel :deep(button) {
    padding-left: 80rpx;
}
.save.save :deep(button) {
    padding-right: 80rpx;
    color: #06C6D6;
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
