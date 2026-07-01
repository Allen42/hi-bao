<script setup lang="ts">
import ChatShareLink from "@/components/ChatShareLink/ChatShareLink.vue";
import type {createPayloadForShareLink} from "@/services/theTencentIMService";

defineProps<{
    payload: ReturnType<typeof createPayloadForShareLink>['payload']
}>()

</script>

<template>
    <ChatShareLink :title="payload.title" :cover="payload.cover" :link="payload.link" :width="500" :height="400" />
</template>

<style scoped>

</style>