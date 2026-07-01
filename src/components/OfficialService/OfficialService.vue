<script setup lang="ts">
// import DocumentLink from "@/components/DocumentLink/DocumentLink.vue";
// import policy from './policy.docx?url'
</script>

<template>
    <view class="officialService">
        <navigator class="complaintsAndFeedback" url="/packages/common/suggestion-and-feedback-client/index">
            <button>投诉与反馈</button>
        </navigator>
        <view class="service">
            <button open-type="contact">官方客服</button>
        </view>
        <navigator class="about" url="/packages/common/about-us/index">
            <button>关于苔友汇</button>
        </navigator>
<!--        <DocumentLink class="termOfService" :src="policy">服务条款</DocumentLink>-->
    </view>
</template>

<style scoped>
.officialService {
    display: flex;
    align-items: center;
    padding: 32rpx 20rpx 100rpx;
    margin: 0 32rpx;
}
.complaintsAndFeedback,
.about,
.termOfService,
.service {
    display: flex;
    justify-content: center;
    align-items: center;
    column-gap: 8rpx;
    flex: 1;
    color: rgba(6, 24, 37, 0.4);
    font-size: 24rpx;
    line-height: 36rpx;
}
.termOfService :deep(view)  {
    color: rgba(6, 24, 37, 0.4);
}
.complaintsAndFeedback::before,
.about::before,
.termOfService::before,
.service::before{
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: no-repeat center / contain
}
.complaintsAndFeedback::before {
    background-image: url("./complaintsAndFeedback.svg");
}
.about::before {
    background-image: url("./about.svg");
}
.termOfService::before {
    background-image: url("./termOfService.svg");
}
.service::before {
    background-image: url("./service.svg");
}
</style>
