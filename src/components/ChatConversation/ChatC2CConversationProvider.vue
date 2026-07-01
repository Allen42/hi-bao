<script setup lang="ts">
import {provide} from "vue";
import Emittery from 'emittery'
import {providerKeyOfC2CConversation, providerKeyOfEventListener} from "@/components/ChatConversation/keys";
import type {UnwrapInjectionKey} from "@/types/common";

defineOptions({options: {virtualHost: true}})

const props = defineProps<{
    queryCurrentDialogueOrder: UnwrapInjectionKey<typeof providerKeyOfC2CConversation>['queryCurrentDialogueOrder']
    finishCurrentDialogueOrder: UnwrapInjectionKey<typeof providerKeyOfC2CConversation>['finishCurrentDialogueOrder']
    userProfiles: UnwrapInjectionKey<typeof providerKeyOfC2CConversation>['userProfiles']
}>()

provide(providerKeyOfC2CConversation, props)
provide(providerKeyOfEventListener, new Emittery())
</script>

<template>
    <slot />
</template>

<style scoped>

</style>