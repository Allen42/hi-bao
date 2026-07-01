<script setup lang="ts">
import {provide, reactive, ref} from "vue";
import {providerKey, type CustomerClassification} from "@/components/AgentSide/CustomerClassifications/keys";
import type {UnwrapInjectionKey} from "@/types/common";

const customerClassifications = reactive<CustomerClassification[]>([])
const activeClassificationId = ref<symbol>()

const register: UnwrapInjectionKey<typeof providerKey>['register'] = (customerClassification) => {
    customerClassifications.push(customerClassification)
    if (customerClassification.defaultActive) activeClassificationId.value = customerClassification.identifier
}

const changeActiveClassificationId = (classificationId: symbol) => activeClassificationId.value = classificationId

const isActiveClassification: UnwrapInjectionKey<typeof providerKey>['isActiveClassification'] = (classificationId) => activeClassificationId.value === classificationId

provide(providerKey, {isActiveClassification, register})

defineOptions({options: {virtualHost: true}})
</script>

<template>
    <view class="customerClassifications">
        <view :class="['customerClassification', {active: isActiveClassification?.(identifier)}]" v-for="({identifier, icon, activeIcon, label}, index) in customerClassifications" :key="index" @click="changeActiveClassificationId?.(identifier)">
            <view class="icon">
                <view class="image" :style='{backgroundImage: `url("${isActiveClassification?.(identifier) ? activeIcon : icon}")`}' />
            </view>
            <view class="label">{{label}}</view>
        </view>
    </view>
    <view class="panels">
        <slot />
    </view>
</template>

<style scoped>
.customerClassifications {
    display: flex;
    margin-top: 42rpx;
    padding: 0 32rpx;
}

.customerClassification {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 12rpx;
    flex: 1;
}

.icon {
    width: 96rpx;
    height: 96rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 100%;
    background-color: white;
    box-shadow: 0 8rpx 6rpx 0 rgba(5, 27, 52, 0.05);
}

.customerClassification.active .icon {
    background-color: #06C6D6;
}

.image {
    width: 48rpx;
    height: 48rpx;
    background: center / contain no-repeat;
}

.label {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 20, 37, 0.80);
}

.customerClassification.active .label {
    color: #061225;
}

.panels {
    flex: 1;
    overflow: hidden;
}
</style>