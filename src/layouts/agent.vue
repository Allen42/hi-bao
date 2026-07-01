<script setup lang="ts">
// import TestPanel from "@/components/TestPanel/TestPanel.vue";
import {useNearbyUnreceivedRequirementsCountDecorationTabBar} from "@/components/AgentSide/NearbyUnreceivedRequirements/hooks";
import {useTotalMessageUnreadCountDecorationTabBar} from "@/pages/agent-side/conversations/hooks";
useNearbyUnreceivedRequirementsCountDecorationTabBar()
useTotalMessageUnreadCountDecorationTabBar()
</script>

<template>
    <slot />
<!--    <TestPanel />-->
</template>

<style scoped>

</style>
