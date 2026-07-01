<script setup lang="ts">
import {ref} from "vue";
import CustomerClassification from "@/components/AgentSide/CustomerClassifications/CustomerClassification.vue";
import {CustomerClassification as CustomerClassificationType} from "@/types/agent/http";
import Customers from "@/components/AgentSide/CustomerClassifications/Customers.vue";
import star from './star.svg'
import star_active from './star_active.svg'

const customers = ref<InstanceType<typeof Customers>>()

defineOptions({
    options: {
        virtualHost: true
    }
})
</script>

<template>
    <CustomerClassification :icon="star" :active-icon="star_active" label="星标客户" default-active @show="customers?.loadCustomers(CustomerClassificationType.StarCustomers)">
        <Customers ref="customers" />
    </CustomerClassification>
</template>

<style scoped>

</style>