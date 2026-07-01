<script setup lang="ts">
import {inject, ref} from "vue";
import {keyOfKeyword} from "@/components/AgentSide/CustomerSearchBox/keys";

const keyword = inject(keyOfKeyword)
const immediateKeyword = ref(keyword?.value)
</script>

<template>
    <view class="customerSearchBox">
        <input class="input" type="text" placeholder="输入客户名称进行搜索" placeholder-class="placeholder" v-model="immediateKeyword" />
        <button class="search" @click="keyword = immediateKeyword">搜索</button>
    </view>
</template>

<style scoped>
.customerSearchBox {
    display: flex;
    height: 68rpx;
    border-radius: 34rpx;
    background-color: rgba(157, 185, 201, 0.16);
    padding-left: 24rpx;
    align-items: center;
}

.customerSearchBox::before {
    content: '';
    display: inline-block;
    width: 32rpx;
    height: 32rpx;
    background: url("./search.svg") no-repeat center / contain;
    margin-right: 12rpx;
}

.input {
    height: 100%;
    flex: 1;
    min-width: 0;
    font-size: 28rpx;
    line-height: 44rpx;
    color: rgba(6, 20, 37, 0.80);
}

.input:deep(.placeholder) {
    color: rgba(6, 26, 37, 0.20);
}

.search {
    height: 100%;
    display: flex;
    align-items: center;
    font-size: 28rpx;
    padding: 0 24rpx;
    color: rgba(6, 20, 37, 0.80);
    position: relative;
    border-radius: 0 34rpx 34rpx 0;
}

.search::before {
    content: '';
    display: inline-block;
    width: 2rpx;
    height: 30rpx;
    background-color: rgba(6, 26, 37, 0.10);
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
}
</style>