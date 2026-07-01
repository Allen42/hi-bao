<script setup lang="ts">
import {provide} from "vue";
import {providerKey} from "@/components/StyledLabel/keys";
import type {UnwrapInjectionKey} from "@/types/common";

const widget: UnwrapInjectionKey<typeof providerKey> = {}
provide(providerKey, widget)
</script>

<template>
    <label class="styledLabel" @click="widget.click?.()">
        <slot />
    </label>
</template>

<style scoped>

</style>