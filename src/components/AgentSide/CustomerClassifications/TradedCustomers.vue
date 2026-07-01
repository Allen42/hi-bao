<script setup lang="ts">
import {ref} from "vue";
import CustomerClassification from "@/components/AgentSide/CustomerClassifications/CustomerClassification.vue";
import {CustomerClassification as CustomerClassificationType} from "@/types/agent/http";
import Customers from "@/components/AgentSide/CustomerClassifications/Customers.vue";
import traded from './traded.svg'
import traded_active from './traded_active.svg'

const customers = ref<InstanceType<typeof Customers>>()

defineOptions({
    options: {
        virtualHost: true
    }
})
</script>

<template>
    <CustomerClassification :icon="traded" :active-icon="traded_active" label="已成交客户" @show="customers?.loadCustomers(CustomerClassificationType.TradedCustomers)">
        <Customers ref="customers" />
    </CustomerClassification>
</template>

<style scoped>

</style>