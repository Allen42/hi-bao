<script setup lang="ts">
import {provide, ref} from "vue";
import {keyOfKeyword} from "@/components/AgentSide/CustomerSearchBox/keys";

const keyword = ref<string>()

provide(keyOfKeyword, keyword)

defineOptions({
    options: {
        virtualHost: true
    }
})
</script>

<template>
    <slot />
</template>

<style scoped>

</style>