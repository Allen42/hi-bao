<script setup lang="ts">
import {ref} from "vue";
import {onShow} from "@dcloudio/uni-app";
import ProtectionIndexSummary from "@/components/ClientSide/ProtectionIndexSummary/ProtectionIndexSummary.vue";
import PendingInsuranceTypes from "@/components/ClientSide/PendingInsuranceTypes/PendingInsuranceTypes.vue";
import RecommendAgents from "@/components/ClientSide/RecommendAgents/RecommendAgents.vue";
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue';
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {fetchMyProfileCount} from "@/services/client";

const myProfileCount = ref(0)

onShow(wrapWithErrorMessage(async () => {
    myProfileCount.value = await fetchMyProfileCount()
}))
</script>

<template>
    <view class="protectionIndexDetail">
        <NavigationBar hue="white">保障指数</NavigationBar>
        <scroll-view class="scrollView" scroll-y enable-back-to-top>
            <view class="main">
                <ProtectionIndexSummary />
                <PendingInsuranceTypes />
                <navigator url="/packages/client-side/account/supplementary-info/index">
                    <view class="myProfile">
                        <view class="myProfileTitle">我的资料</view>
                        <view class="toEdit">修改资料</view>
                    </view>
                </navigator>
                <navigator url="/packages/client-side/order/policies/index">
                    <view class="myPolicies">
                        <view class="myPoliciesTitle">我的保单</view>
                        <view class="myPolicyInfo">
                            <view class="toMyPolicies">
                                <text class="policiesCount">{{myProfileCount}}</text> 份
                            </view>
                            <view class="description">保单数据已保存</view>
                        </view>
                    </view>
                </navigator>
                <RecommendAgents />
            </view>
        </scroll-view>
    </view>
</template>

<style scoped>
.protectionIndexDetail {
    height: 100%;
    background: radial-gradient(63.05% 48.11% at 51.41% 51.89%, #0BD8E9 0%, #0BBCE2 51.34%, rgba(10, 150, 228, 0.95) 100%) no-repeat top / 100% 983rpx,
                linear-gradient(180deg, rgba(10, 150, 228, 0.95) 10.28%, #F6F7FA 37.2%) no-repeat 0 983rpx / 100% 100%;
    display: flex;
    flex-direction: column;
}
.scrollView {
    flex: 1;
    overflow: hidden;
}
.main {
    height: fit-content;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    padding-bottom: env(safe-area-inset-bottom);
}
.myProfile,
.myPolicies {
    display: flex;
    justify-content: space-between;
    margin: 0 24rpx;
    padding: 24rpx;
    box-sizing: border-box;
    border-radius: 20rpx;
    border: 2rpx solid #FFFFFF;
    background: linear-gradient(282deg, rgba(255, 255, 255, 0.80) 26.67%, #FFF 96.26%);
}
.myProfileTitle,
.myPoliciesTitle {
    display: flex;
    align-items: center;
    font-size: 28rpx;
    font-weight: bold;
    line-height: 44rpx;
}
.myProfileTitle:before,
.myPoliciesTitle:before {
    content: '';
    width: 56rpx;
    height: 56rpx;
    margin-right: 16rpx;
    background: no-repeat center / contain;
}
.myProfileTitle:before {
    background-image: url("./profile.svg");
}
.myPoliciesTitle:before {
    background-image: url("./policy.svg");
}
.toEdit {
    display: flex;
    align-items: center;
    font-size: 28rpx;
    line-height: 44rpx;
}
.toEdit:after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./arrow.svg") no-repeat center / contain;
}
.myPolicyInfo {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
}
.toMyPolicies {
    display: flex;
    align-items: center;
    color: #06C6D6;
    font-size: 32rpx;
    line-height: 48rpx;
}
.toMyPolicies:after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./primaryArrow.svg") no-repeat center / contain;
}
.policiesCount {
    font-size: 48rpx;
    font-weight: bold;
    line-height: 60rpx;
    margin-right: 12rpx;
}
.description {
    color: rgba(6, 24, 37, 0.40);
    font-size: 20rpx;
    line-height: 32rpx;
}
</style>
