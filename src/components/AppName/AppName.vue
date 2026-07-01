<script setup lang="ts">
const appUserSideType = import.meta.env.VITE_APPLICATION_USER_SIDE_TYPE
const appName = ({
    clientSide: '苔友汇',
    agentSide: '苔花伴',
})[appUserSideType]
</script>
<template>
    {{appName}}
</template>