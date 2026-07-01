<script setup lang="ts">
import {onMounted} from "vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError} from "@/services/common";

const props = defineProps<{
    articleLink: string | null
}>()

onMounted(wrapWithErrorMessage(() => {
    if(!props.articleLink) throw new APIError('缺少文章ID')
}))
</script>

<template>
    <web-view :src="articleLink" />
</template>

<style scoped>

</style>