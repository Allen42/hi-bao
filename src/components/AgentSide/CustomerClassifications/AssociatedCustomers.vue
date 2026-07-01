<script setup lang="ts">
import {ref} from "vue";
import CustomerClassification from "@/components/AgentSide/CustomerClassifications/CustomerClassification.vue";
import {CustomerClassification as CustomerClassificationType} from "@/types/agent/http";
import Customers from "@/components/AgentSide/CustomerClassifications/Customers.vue";
import link from './link.svg'
import link_active from './link_active.svg'

const customers = ref<InstanceType<typeof Customers>>()

defineOptions({
    options: {
        virtualHost: true
    }
})
</script>

<template>
    <CustomerClassification :icon="link" :active-icon="link_active" label="关联客户" @show="customers?.loadCustomers(CustomerClassificationType.AssociatedCustomers)">
        <Customers ref="customers" />
    </CustomerClassification>
</template>

<style scoped>

</style>