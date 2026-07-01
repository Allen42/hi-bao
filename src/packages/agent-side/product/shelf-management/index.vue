<script setup lang="ts">
import {computed, getCurrentInstance, provide, ref} from "vue";
import InsuranceProducts from "@/packages/agent-side/product/components/InsuranceProducts/InsuranceProducts.vue";
import ServiceProducts from "@/packages/agent-side/product/components/ServiceProducts/ServiceProducts.vue";
import Tabs from "@/components/Tabs/Tabs.vue";
import {typesOfInsuranceProduct} from "@/types/agent/http";
import {providerKey} from './keys'
import { onShow } from '@dcloudio/uni-app'

onShow(() => {
  refreshKey.value++
})

const refreshKey = ref(0)
const tabs = ['全部', ...typesOfInsuranceProduct] as const

const productTypes = ['在售产品', '1V1明星咨询服务']
const indexOfProductType = ref(0)
const isModifying = ref(false)

const insuranceProductsCount = ref('')
const serviceProductsCount = ref('')
const instance = getCurrentInstance()?.proxy as any as {getOpenerEventChannel?: () => UniNamespace.EventChannel}
const eventChannel = instance?.getOpenerEventChannel?.()

const updateInsuranceProductInfo = (countText: string) => {
    insuranceProductsCount.value = countText
    if (eventChannel && typeof eventChannel.emit === 'function') {
        eventChannel?.emit('updateProducts')
    } else {
        console.warn('eventChannel not available or emit not a function')
    }
}

const updateServiceProductsInfo = (countText: string) => {
    serviceProductsCount.value = countText
}

const toggleModifyStatus = () => {
    isModifying.value = !isModifying.value
}

const productCount = computed(() => indexOfProductType.value === 0 ? insuranceProductsCount.value : serviceProductsCount.value)

provide(providerKey, {isModifying})

</script>

<template>
    <view class="shelfManagement">
        <view class="header">
            <view class="insuranceProductsTypeAndCount">
                <picker :range="productTypes" :value="indexOfProductType" @change="indexOfProductType = Number($event.detail.value)">
                    <view class="productTypes">{{productTypes[indexOfProductType]}}</view>
                </picker>
                <text class="count">{{productCount}}</text>
            </view>
            <button class="modify" @click="toggleModifyStatus">{{ isModifying ? '退出管理' : '管理' }}</button>
        </view>
        <view class="insuranceProducts" v-show="indexOfProductType === 0">
            <Tabs border scrollable>
                <InsuranceProducts v-for="(label, index) in tabs" :key="`${index}-${refreshKey}`" :panelLabel="label" :type="label === '全部' ? undefined : label"
                    @updateProductInfo="updateInsuranceProductInfo"/>
            </Tabs>
        </view>
        <ServiceProducts class="serviceProducts" v-show="indexOfProductType === 1" @updateProductInfo="updateServiceProductsInfo" />
    </view>
</template>

<style scoped>
.shelfManagement {
    height: 100%;
    overflow: hidden;
    padding-top: 16rpx;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}

.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 32rpx;
}

.insuranceProductsTypeAndCount {
    display: flex;
    align-items: center;
    column-gap: 24rpx;
}

.productTypes {
    padding: 6rpx 16rpx;
    background-color: rgba(6, 26, 37, 0.05);
    border-radius: 12rpx;
    font-size: 28rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 44rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}

.productTypes::after {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: url("./down.svg") no-repeat center / contain;
}

.count {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}

.modify {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.insuranceProducts,
.serviceProducts {
    height: 100%;
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
}

.insuranceProducts[hidden] {
    display: none;
}
</style>