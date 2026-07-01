<script setup lang="ts">
import {ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";

const slideUp = ref<InstanceType<typeof SlideUp>>()
const props = defineProps<{
    onDeleteConfirm: () => void;
}>()

const confirm = () => {
    if (props.onDeleteConfirm) {
        props.onDeleteConfirm();
    }
    slideUp.value?.hide(true);
}

const show = async () => {
    slideUp.value?.show()
}

const cancel = async () => {
    slideUp.value?.hide(true);
};

defineExpose({show, cancel})
</script>

<template>
    <SlideUp ref="slideUp">
        <view class="popupDelete">
            <view class="header">
                <view class="title">删除提醒</view>
            </view>
            <view class="main">删除后，我们将不再根据该需求寻找代理人，是否删除该需求？</view>
            <view class="options">
                <StyledButton class="top" block @click="cancel">再想想</StyledButton>
                <StyledButton class="delete" block @click="confirm">确定</StyledButton>
            </view>
        </view>
    </SlideUp>
</template>

<style scoped>
.popupDelete {
    display: flex;
    flex-direction: column;
    background-color: #fff;
    border-radius: 32rpx 32rpx 0 0;
    width: 100%;
    padding: 0 40rpx calc(env(safe-area-inset-bottom) + 40rpx);
    box-sizing: border-box;
    row-gap: 54rpx;
}
.header {
    display: flex;
    align-items: center;
    margin-top: 30rpx;
    column-gap: 16rpx;
}

.header::before {
    content: "";
    display: inline-block;
    width: 48rpx;
    height: 48rpx;
    background: url("./warn.svg") no-repeat center / contain;
}

.title {
    color: #061225;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    letter-spacing: 0;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.main {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    letter-spacing: 0;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.options {
    display: flex;
    align-items: center;
    justify-content: space-between;
    column-gap: 24rpx;
    width: 100%;
}

.top.top :deep(button),
.delete.delete :deep(button) {
    width: 323rpx;
    height: 80rpx;
}

.delete.delete :deep(button) {
    background-color: #F84F52;
    color: #fff;
}
</style>