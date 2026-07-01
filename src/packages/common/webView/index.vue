<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from "@dcloudio/uni-app";

const url = ref("")

onLoad((options: any) => {
    if (options.url) {
        url.value = decodeURIComponent(options.url)
    }
})
</script>

<template>
    <web-view :src="url"></web-view>
</template>


