<script setup lang="ts">
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {wrapWithMemoryCache} from "@/services/common";

const props = defineProps<{
    fileType?: UniNamespace.OpenDocumentOptions['fileType']
    src: string
}>()

const downloadFile = wrapWithMemoryCache(wrapWithLoadingPrompt(uni.downloadFile.bind(uni)))

const previewDocument = wrapWithErrorMessage(async () => {
    const {src, fileType} = props
    const {tempFilePath} = await downloadFile({url: src})
    await uni.openDocument({filePath: tempFilePath, fileType, showMenu: true})
})
</script>

<template>
    <view class="documentLink" @click.stop="previewDocument">
        <slot />
    </view>
</template>

<style scoped>
.documentLink {
    color: rgba(6, 20, 37, 0.80);
    display: inline;
}
</style>