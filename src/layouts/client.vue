<script setup lang="ts">
import PopupAgentOrderPickupNotification from "@/components/ClientSide/PopupAgentOrderPickupNotification/PopupAgentOrderPickupNotification.vue";
import GlobalBubble from "@/components/ClientSide/GlobalBubble/GlobalBubble.vue";
// import TestPanel from "@/components/TestPanel/TestPanel.vue";
import {useTotalMessageUnreadCountDecorationTabBar} from "@/pages/client-side/service-conversation/hooks";
useTotalMessageUnreadCountDecorationTabBar()
</script>

<template>
    <slot />
<!--    <TestPanel />-->
    <PopupAgentOrderPickupNotification />
    <GlobalBubble />
</template>

<style scoped>

</style>
