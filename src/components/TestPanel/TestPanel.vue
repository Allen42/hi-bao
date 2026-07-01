<script setup lang="ts">
import {ref} from 'vue'
import {CONSOLE_PANEL_VISIBLE} from "@/configs";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import type {ButtonOnGetphonenumber} from '@uni-helper/uni-app-types'

const visible = ref(false)

const getLoginInfo:ButtonOnGetphonenumber = async (event) => {
    const {code: js_code} = await uni.login()
    const {code: phone_code } = event.detail
    console.log('【获取登录信息】')
    console.table({js_code, phone_code})
}

</script>

<template>
    <view :class="['testPanel', {visible: visible}]" v-if="CONSOLE_PANEL_VISIBLE">
        <button class="show" @click="visible = !visible">测试</button>
        <view class="content">
            <StyledButton type="primary" size="small" open-type="getPhoneNumber" @getphonenumber="getLoginInfo">获取登录信息</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.testPanel {
    position: fixed;
    top: 200rpx;
    right: 0;
    display: flex;
    align-items: center;
    padding: 10rpx;
    box-sizing: border-box;
    border-radius: 15rpx 0 0 15rpx;
    transition: all .3s;
    background-color: #FFFFFF;
    transform: translateX(75%);
    box-shadow: 0 12rpx 9rpx 0 rgba(6, 73, 109, 0.20);
}
.testPanel.visible{
    transform: translateX(0);
}
.show {
    border-radius: 10rpx 0 0 10rpx;
    font-size: 28rpx;
    font-weight: bold;
    writing-mode: vertical-rl;
    color: rgba(6, 20, 37, 0.80);
    padding-right: 20rpx;
}
.content {
    display: flex;
    align-items: center;
    flex-direction: column;
}

</style>
