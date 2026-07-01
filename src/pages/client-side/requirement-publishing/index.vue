<script setup lang="ts">
import FindAnExpert from "@/components/ClientSide/FindAnExpert/FindAnExpert.vue";
import {onMounted, reactive, ref} from 'vue'
import {
    fetchInsuranceRecommendations,
    fetchUserHasRealNameAuthenticationInfo,
    isWechatMiniProgramPhoneNumberAuthenticated
} from "@/services/client";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import ExpertCertification from "@/components/ExpertCertification/ExpertCertification.vue";
import type {ShareInfo} from "@/pages/client-side/home/keyts";
import {onHide, onShareAppMessage} from "@dcloudio/uni-app";
import {wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {onShow} from "@dcloudio/uni-app"
import {hideBubble} from "@/components/ClientSide/GlobalBubble/key";

const recommendProductsCount = ref(0)
onMounted(async () => {
    const {recommendations} = await fetchInsuranceRecommendations()
    recommendProductsCount.value = recommendations.length
})

const shareInfo = reactive<ShareInfo>({
    subtitle: '苔友汇',
    title: '投保有困难？快来看看这个宝藏小程序',
    desc: '',
    imageUrl: '',
    path: 'pages/client-side/home/index'
})

onShareAppMessage(wrapWithLoadingPrompt(async () => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return shareInfo
}))

onShow(async () => {
    const hasRealNameAuthenticationInfo = await fetchUserHasRealNameAuthenticationInfo()
    if(!isWechatMiniProgramPhoneNumberAuthenticated() || hasRealNameAuthenticationInfo) return
    await uni.switchTab({ url: '/pages/client-side/home/index' })
    uni.$emit('showAuthenticationClientPopup')
})

onHide(() => {
    hideBubble()
})
</script>

<template>
    <view class="requirementPublishing">
        <NavigationBar disabled>发布需求</NavigationBar>
        <view class="main">
            <view class="productRecommendationAndSubscription">
                <navigator class="link" open-type="navigate" url="/packages/client-side/requirement/insurance-completion-recommendations/index">
                    <view class="productRecommendation">
                        <view class="productRecommendationContent">
                            <view class="productRecommendationCount">我们找到了 <text class="productNumber" space="emsp"> {{ recommendProductsCount }} </text> 个产品与您的需求匹配</view>
                            <view class="productRecommendationDetail">查看详情</view>
                        </view>
                    </view>
                </navigator>
            </view>
            <navigator class="banner" open-type="navigate" url="/packages/client-side/requirement/one-to-one-expert-consultation/index">
                <image class="bannerImage" src="./banner.png" />
            </navigator>
            <navigator url="/packages/client-side/requirement/demand-management/index">
                <view class="subscription">
                    <image class="subscriptionImage" src="./subscription.png" />
                </view>
            </navigator>
            <FindAnExpert />
            <view class="footer">
                <ExpertCertification />
            </view>
        </view>
    </view>
</template>

<style scoped>
.requirementPublishing {
    background: linear-gradient(180deg, #E9F6FB 27.26%, #FFF 100%) no-repeat top / 100% 508rpx, #fff;
    display: flex;
    flex-direction: column;
    height: 100vh;
}
.main {
    flex: 1;
    padding: 20rpx 0;
    overflow-y: auto;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
}
.productRecommendationAndSubscription {
    display: flex;
    justify-content: space-between;
    column-gap: 20rpx;
    margin: 0 32rpx;
}

.productRecommendationAndSubscription .link {
    flex: 1;
}

.productRecommendation {
    flex: 1;
    height: 156rpx;
    background-color: #FFF;
    border-radius: 20rpx;
    border: 2rpx solid #FFF;
    display: flex;
    padding: 28rpx 32rpx;
    box-sizing: border-box;
    line-height: 44rpx;
    align-items: center;
    column-gap: 20rpx;
}

.productRecommendation::before {
    content: '';
    width: 100rpx;
    height: 100rpx;
    background: url("./logo.svg") no-repeat center / contain;
}

.productRecommendationContent {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12rpx;
}

.productRecommendationCount {
    font-size: 28rpx;
    color: #061225;
}

.productRecommendationDetail {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    font-size: 28rpx;
    color: #06C6D6;
    line-height: normal;
}

.productRecommendationDetail::after {
    content: '';
    display: inline-block;
    width: 32rpx;
    height: 32rpx;
    background: url("./iconArrow.svg") no-repeat center / contain;
}

.subscription {
    width: 688rpx;
    height: 140rpx;
    margin: 0 32rpx 32rpx;
}

.subscriptionImage {
    width: 100%;
    flex-shrink: 0;
    height: 100%;
}

.productNumber {
    color: #06C6D6;
    font-size: 32rpx;
    font-weight: bold;
}
.banner {
    margin: 0 32rpx;
}
.bannerImage {
    width: 100%;
    height: 296rpx;
    min-height: 270rpx;
    margin: 14rpx 0 20rpx;
}
.footer{
    margin-top: 16rpx;
}
</style>
