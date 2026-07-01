<script setup lang="ts">
import AppName from "@/components/AppName/AppName.vue";

defineOptions({options: {virtualHost: true}})
</script>

<template>
    <view class="contactTheOfficial">
        <view class="title">
            <view class="text">联系<AppName />官方</view>
        </view>
        <view class="operates">
            <navigator url="/packages/common/suggestion-and-feedback-agent/index">
                <button class="complaintsAndFeedback">投诉与反馈</button>
            </navigator>
            <button class="officialCustomerService" open-type="contact">官方客服</button>
        </view>
    </view>
</template>

<style scoped>
.contactTheOfficial {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    margin-top: 16rpx;
    row-gap: 24rpx;
    padding: 24rpx 0 100rpx;
}

.title {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.title::before,
.title::after {
    content: '';
    display: block;
    width: 160rpx;
    height: 1rpx;
    background-color: rgba(6, 26, 37, 0.10);
}

.text {
    display: flex;
    align-items: center;
    font-size: 28rpx;
    line-height: 44rpx;
    color: rgba(6, 24, 37, 0.40);
}

.text::before {
    content: '';
    display: inline-block;
    width: 41rpx;
    height: 32rpx;
    background: url("./logo.svg") no-repeat center / contain;
}

.operates {
    display: flex;
    align-items: center;
    column-gap: 180rpx;
}

.complaintsAndFeedback,
.officialCustomerService {
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
}

.complaintsAndFeedback::before,
.officialCustomerService::before {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: no-repeat center / contain;
}

.complaintsAndFeedback::before {
    background-image: url("./complaintsAndFeedback.svg");
}

.officialCustomerService::before {
    background-image: url("./officialCustomerService.svg");
}
</style>
