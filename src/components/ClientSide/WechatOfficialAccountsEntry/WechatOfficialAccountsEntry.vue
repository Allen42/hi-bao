<script setup lang="ts">
import {ref, onMounted} from "vue";
import {fetchOfficialAccountInfo} from '@/services/common'
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
const visible = ref(true)

const goFollow = () => {
    const articleUrl = "https://mp.weixin.qq.com/s/1kio4eG-e5jmYfqUVnUtXA"
    uni.navigateTo({
        url: `/packages/common/webView/index?url=${encodeURIComponent(articleUrl)}`
    })
}

onMounted(wrapWithErrorMessage(async () => {
    const isSubscribed = await fetchOfficialAccountInfo()
    visible.value = !isSubscribed
}))

defineOptions({options: {virtualHost: true}})
</script>

<template>
    <view class="wechatOfficialAccountsEntry" :hidden="!visible">
<!--        <official-account class="officialAccount" @load="visible = true" />-->
        <view class="main">
            <view class="logoAndTip">
                <image class="logo" src="./logo.svg" />
                <text class="tip">{{'关注「Hi 小苔花」服务号\n享受专业服务'}}</text>
            </view>
            <button class="follow" @click="goFollow">立即关注</button>
        </view>
    </view>
</template>

<style scoped>
.wechatOfficialAccountsEntry {
    height: 140rpx;
    position: relative;
    background: url("./background.png") no-repeat center / contain;
    border-radius: 20rpx;
    overflow: hidden;
    margin: 0 32rpx;
}
.officialAccount {
    position: absolute;
    width: 100%;
    height: 100%;
    z-index: 1;
    opacity: 0;
    transform: scaleX(1.2);
    bottom: 30rpx;
    right: 99rpx;
}
.main {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 26rpx 60rpx;
    color: #000;
    position: relative;
    display: flex;
    justify-content: space-between;
    align-items: center;
    backdrop-filter: blur(4rpx);
    background-color: rgba(6, 20, 37, 0.6);
}
.logoAndTip {
    display: flex;
    align-items: center;
    column-gap: 24rpx;
}
.logo {
    width: 88rpx;
    height: 88rpx;
}
.tip {
    line-height: 38rpx;
    font-size: 24rpx;
    font-weight: bold;
    color: white;
}
.follow {
    width: 144rpx;
    height: 56rpx;
    border-radius: 200rpx;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 24rpx;
    color: rgba(6, 18, 37, 1);
    border: 2rpx solid #fff;
    color: #fff;
}
</style>