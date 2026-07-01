<script setup lang="ts">
import DocumentLink from "@/components/DocumentLink/DocumentLink.vue";
import agreement from './agreement.docx?url'
</script>

<template>
    <DocumentLink :src="agreement">《用户协议》</DocumentLink>
</template>

<style scoped>

</style>