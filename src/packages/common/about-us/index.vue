<script setup lang="ts">
import AppName from "@/components/AppName/AppName.vue";
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import BrandValues from "@/components/BrandValues/BrandValues.vue";
import logo from './logo.svg'
const miniProgram = uni.getAccountInfoSync().miniProgram
const version = miniProgram.version ? miniProgram.version.replace(/(\.)([^0-9]+)\./, '$1') : miniProgram.envVersion
</script>

<template>
    <view class="aboutUs">
        <NavigationBar>关于</NavigationBar>
        <view class="container">
            <view class="main">
                <view class="header">
                    <image class="logo" :src="logo" />
                    <view class="title"><AppName /></view>
                </view>
                <BrandValues type="primary" hideLogo />
            </view>
            <view class="footer">
                <text class="version">版本号：{{version}}</text>
                <text class="copyright">© 深圳小苔花信息科技有限公司</text>
            </view>
        </view>
    </view>
</template>

<style scoped>
.aboutUs {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100vh;
    background: #FFFFFF;
}
.container {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-sizing: border-box;
    padding: 0 32rpx calc(env(safe-area-inset-bottom) + 48rpx) 32rpx;
}
.main {

}
.header {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 16rpx;
    margin: 160rpx 0;
}
.logo {
    width: 140rpx;
    height: 140rpx;
}
.title {
    color: #061225;
    font-size: 36rpx;
    font-weight: bold;
    line-height: 52rpx;
}
.footer {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 16rpx;
}
.version,
.copyright {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
</style>
