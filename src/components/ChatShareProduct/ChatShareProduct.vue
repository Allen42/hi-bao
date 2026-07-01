<script setup lang="ts">
import {computed} from "vue";
import qs from "qs"
import ChatShareLink from "@/components/ChatShareLink/ChatShareLink.vue";
import type {createPayloadForShareProduct} from "@/services/theTencentIMService";

const props = defineProps<{
    payload: ReturnType<typeof createPayloadForShareProduct>['payload']
}>()

const link = computed(() => ({
    clientSide: `/packages/client-side/session/product-detail/index?${qs.stringify({productId: props.payload.productId})}`,
    agentSide: `/packages/agent-side/product/product-detail/index?${qs.stringify({productId: props.payload.productId})}`
}[import.meta.env.VITE_APPLICATION_USER_SIDE_TYPE]))
</script>

<template>
    <ChatShareLink :title="payload.productName" :cover="payload.productImage" :link="link" />
</template>

<style scoped>

</style>