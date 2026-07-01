<script setup lang="ts">
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {ref} from "vue";
import qs from "qs";

const closePopup = async () => {
    slideUp.value?.hide()
}

const showPopup = () => {
    slideUp.value?.show()
}

const without = async () => {
    const orderNumber = await uni.getStorageSync('orderId');
    await uni.navigateTo({url: `/packages/client-side/order/client-order-detail/index?${qs.stringify({orderNumber})}`})
    await closePopup()
}

const rePublish = async () => {
    await uni.navigateTo({url: `/packages/client-side/requirement/requirement-submit/index`})
    await closePopup()
}

const slideUp = ref<InstanceType<typeof SlideUp>>()

defineExpose({
    showPopup,
    slideUp
});
</script>

<template>
    <SlideUp ref="slideUp" :closable="false">
        <view class="popupRepublish">
            <view class="close" @click="closePopup"></view>
            <view class="title">是否重发需求</view>
            <view class="content">如果重新发布需求，我们将重新为您寻找代理人</view>
            <view class="footer">
                <StyledButton class="noNeed" type="default" block size="medium" @click="without">不需要</StyledButton>
                <StyledButton class="republish" type="primary" block size="medium" @click="rePublish">重新发布</StyledButton>
            </view>
        </view>
    </SlideUp>
</template>

<style scoped>
.popupRepublish {
    padding: 40rpx 32rpx max(env(safe-area-inset-bottom), 20rpx);
    border-radius: 32rpx 32rpx 0 0;
    box-sizing: border-box;
    background: linear-gradient(180deg, #E5F6FF 0%, #FFF 34.27%);
    display: flex;
    flex-direction: column;
    gap: 48rpx;
}
.close {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    width: 40rpx;
    height: 40rpx;
    flex-shrink: 0;
    background: url("close.svg") no-repeat center / contain;
}
.title {
    text-align: center;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    box-sizing: border-box;
}
.content {
    color: #061225;
    font-size: 32rpx;
    line-height: 48rpx;
}
.footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
}

.noNeed,
.republish {
    flex: 1;
}
</style>