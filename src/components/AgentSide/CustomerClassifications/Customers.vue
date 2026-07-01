<script setup lang="ts">
import {computed, inject, reactive, ref} from "vue";
import {fetchCustomerClassification} from "@/services/agent";
import CustomerItem from "@/components/AgentSide/CustomerItem/CustomerItem.vue";
import {keyOfKeyword} from "@/components/AgentSide/CustomerSearchBox/keys";
import {wrapWithErrorMessage, wrapWithLoadingPrompt, wrapWithPendingTime} from "@/components/ErrorMessage";
import EndLine from "@/components/EndLine/EndLine.vue";
import {debounce} from "@/services/common";

const keyword = inject(keyOfKeyword)
const customers = reactive<Awaited<ReturnType<typeof fetchCustomerClassification>>>([])
const isLoaded = ref(false)
const filteredCustomers = computed(() => customers.filter(customer => customer.nickname?.includes(keyword?.value || '')))
const isRefreshing = ref(false)
let lastParameters: Parameters<typeof fetchCustomerClassification> | null = null

const loadCustomers = async (...args: Parameters<typeof fetchCustomerClassification>) => {
    // if (isLoaded.value) return
    lastParameters = args
    customers.splice(0, Infinity, ...await fetchCustomerClassification(...args))
    isLoaded.value = true
}

const refresh = wrapWithErrorMessage(async () => {
    if (!lastParameters) return
    isLoaded.value = false
    isRefreshing.value = true
    await wrapWithPendingTime(loadCustomers, 1000)(...lastParameters).finally(() => isRefreshing.value = false)
})

defineExpose({loadCustomers: debounce(wrapWithErrorMessage(wrapWithLoadingPrompt(loadCustomers)))})
defineOptions({options: {virtualHost: true}})
</script>

<template>
    <scroll-view class="scrollView" scroll-y refresher-enabled :refresher-triggered="isRefreshing" @refresherrefresh="refresh">
        <view class="wrapper">
            <view class="customers">
                <CustomerItem class="customerItem" v-for="(customer) in filteredCustomers" :key="customer.userId" :customer="customer" />
            </view>
            <EndLine class="endLine" />
        </view>
    </scroll-view>
</template>

<style scoped>
.scrollView {
    height: 100%;
    overflow: hidden;
}

.wrapper {
    min-height: 100%;
    display: flex;
    flex-direction: column;
}

.customers {
    padding: 16rpx 0;
}

.customerItem {
    display: block;
    position: relative;
}

.customerItem::before {
    content: '';
    display: block;
    position: absolute;
    bottom: 0;
    left: 32rpx;
    right: 32rpx;
    z-index: 1;
    border-top: 1px dashed rgba(6, 26, 37, 0.12);
}

.endLine {
    margin-top: auto;
}
</style>