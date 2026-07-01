<script setup lang="ts">
import {onMounted, reactive, computed} from "vue"
import {fetchProductAssociationInfo} from "@/services/agent";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

type ProductInfoArray = Awaited<ReturnType<typeof fetchProductAssociationInfo>>
type ProductInfo = ProductInfoArray[number]

const companies = reactive<ProductInfo['companyName'][]>([])
const products = reactive<ProductInfo['productName'][]>([])
const productTypes = reactive<string[]>([])

const companyName = defineModel<string>("companyName")
const productName = defineModel<string>("productName")
const productType = defineModel<string>("productType")

const loadProducts = wrapWithErrorMessage(async (company: string) => {
    products.splice(0)
    productTypes.splice(0)
    const result = await fetchProductAssociationInfo({companyName: company})
    const uniqueProducts = [...new Set(result.map(({productName}) => productName))]
    products.push(...uniqueProducts)
})

const loadProductTypes = wrapWithErrorMessage(async (company: string, product: string) => {
    productTypes.splice(0)
    const result = await fetchProductAssociationInfo({companyName: company, productName: product})

    const allTypes: string[] = []
    result.forEach(item => {
        if (Array.isArray(item.productType)) {
            allTypes.push(...item.productType)
        } else if (item.productType) {
            allTypes.push(item.productType)
        }
    })
    const uniqueTypes = [...new Set(allTypes.filter(Boolean))]
    productTypes.push(...uniqueTypes)
    if (productTypes.length === 1) {
        productType.value = productTypes[0]
    } else if (productTypes.length > 1 && !productType.value) {
        productType.value = ''
    }
})

const indexOfInsuranceCompanyName = computed(() => companies.indexOf(companyName.value!))

const indexOfInsuranceProductName = computed(() => products.indexOf(productName.value!))

const indexOfInsuranceProductType = computed({
    get: () => productTypes.indexOf(productType.value!),
    set: (index) => {
        if (index >= 0 && productType.value !== productTypes[index]) {
            productType.value = productTypes[index]
        }
    }
})

const setCompanyName = async (newCompanyName: string) => {
    if (companyName.value !== newCompanyName) {
        companyName.value = newCompanyName
        productName.value = ''
        productType.value = ''
        products.splice(0)
        productTypes.splice(0)
        await loadProducts(newCompanyName)
    }
}

const setProductName = async (newProductName: string) => {
    if (productName.value !== newProductName && companyName.value) {
        productName.value = newProductName
        productType.value = ''
        productTypes.splice(0)
        await loadProductTypes(companyName.value, newProductName)
    }
}

const setProductType = (value: number) => indexOfInsuranceProductType.value = value

onMounted(wrapWithErrorMessage(async () => {
    const result = await fetchProductAssociationInfo({})
    const uniqueCompanies = [...new Set(result.map(({companyName}) => companyName))]
    companies.push(...uniqueCompanies)
    if (companyName.value) {
        await loadProducts(companyName.value)
        if (productName.value && companyName.value) {
            await loadProductTypes(companyName.value, productName.value)
        }
    }
}))
</script>

<template>
    <slot name="companyName" :range="companies" :value="indexOfInsuranceCompanyName" :update="setCompanyName" />
    <slot name="productName" :range="products" :value="indexOfInsuranceProductName" :update="setProductName" />
    <slot name="productType" :range="productTypes" :value="indexOfInsuranceProductType" :update="setProductType" />
</template>