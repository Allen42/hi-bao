<script setup lang="ts">
import {ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";

const slideUp = ref<InstanceType<typeof SlideUp>>()

const show = async () => {
    await slideUp.value?.show()
}

defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp">
        <PopupPanel title="价格说明" isCloseIconHide>
            <view class="main">
                <text class="description">
                    1v1服务由小苔花认证的专业保险专家，为你提供针对性付费咨询服务。如服务过程中有任何不理解之处，请联系官方客服获取帮助。
                </text>
            </view>
            <view class="operates">
                <StyledButton class="cancel" size="large" type="text" block @click="slideUp?.hide()">关闭</StyledButton>
                <StyledButton class="confirm" size="large" type="text" block open-type="contact">联系客服</StyledButton>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>
.main {
    padding: 32rpx 40rpx;
    box-sizing: border-box;
}
.description {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}
.operates {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 108rpx;
    padding: 0 40rpx 20rpx 40rpx;
    box-sizing: border-box;
}
.operates::before {
    content: '';
    order: 0;
    width: 1rpx;
    height: 40rpx;
    background: rgba(6, 28, 37, 0.08);
    box-sizing: border-box;
}
.cancel,
.confirm {
    flex: 1;
}
.cancel {
    order: -1;
}
.cancel.cancel :deep(button) {
    font-weight: normal;
}
.confirm.confirm :deep(button) {
    color: #06C6D6;
}
</style>
