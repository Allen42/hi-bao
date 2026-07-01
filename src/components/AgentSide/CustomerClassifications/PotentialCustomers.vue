<script setup lang="ts">
import {ref} from "vue";
import CustomerClassification from "@/components/AgentSide/CustomerClassifications/CustomerClassification.vue";
import {CustomerClassification as CustomerClassificationType} from "@/types/agent/http";
import Customers from "@/components/AgentSide/CustomerClassifications/Customers.vue";
import heart from './heart.png'
import heart_active from './heart_active.svg'

const customers = ref<InstanceType<typeof Customers>>()

defineOptions({
    options: {
        virtualHost: true
    }
})
</script>

<template>
    <CustomerClassification :icon="heart" :active-icon="heart_active" label="潜在客户" @show="customers?.loadCustomers(CustomerClassificationType.PotentialCustomers)">
        <Customers ref="customers" />
    </CustomerClassification>
</template>

<style scoped>

</style>