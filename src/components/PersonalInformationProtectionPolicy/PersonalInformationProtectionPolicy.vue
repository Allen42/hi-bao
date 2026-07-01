<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DocumentLink from "@/components/DocumentLink/DocumentLink.vue";
import agentUserPolicy from './agentUserPolicy.docx?url'
import clientUserPolicy from './clientUserPolicy.docx?url'
import agentUserService from './agentUserService.docx?url'
import clientUserService from './agentUserService.docx?url'

const props = defineProps<{
    type?: string
    from?: string
}>()

const fileUrl = ref('')

onMounted(() => {
    if(props.from === 'client') {
        fileUrl.value = props.type === 'policy' ? clientUserPolicy : clientUserService
    }else {
        fileUrl.value = props.type === 'policy' ? agentUserPolicy : agentUserService
    }
})
</script>

<template>
    <DocumentLink :src="fileUrl">
        {{type === 'policy' ? '《隐私政策》' : '《用户服务协议》'}}
    </DocumentLink>
</template>

<style scoped>

</style>