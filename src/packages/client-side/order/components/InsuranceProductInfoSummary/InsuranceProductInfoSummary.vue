<script setup lang="ts">
import {provide} from "vue";
import {providerKey} from './keys'
import InsuranceCompany from './InsuranceCompany.vue'
import ProductName from "./ProductName.vue";
import InsuranceType from "./InsuranceType.vue";
const insuranceCompany = defineModel<string>('insuranceCompany', {default: ''})
const productName = defineModel<string>('productName', {default: ''})
const insuranceType = defineModel<string>('insuranceType', {default: ''})

provide(providerKey, {
    insuranceCompany, productName, insuranceType
})
</script>

<template>
    <view>
        <InsuranceCompany v-model="insuranceCompany" />
        <ProductName v-model="productName" />
        <InsuranceType v-model="insuranceType" />
    </view>
</template>

<style scoped>

</style>
