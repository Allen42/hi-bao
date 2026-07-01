<script setup lang="ts">
import {ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import {StarAgentSortType} from "@/types/client/http";
import OptionSelector from "@/components/OptionSelector/OptionSelector.vue";

defineProps<{
    options: {label: string, value: StarAgentSortType}[]
}>()
const slideUp = ref<InstanceType<typeof SlideUp>>()
const sortType = defineModel<StarAgentSortType>()

const show = async () => {
    await slideUp.value?.show()
}

defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp">
        <PopupPanel title="排序" isCloseIconHide>
            <OptionSelector :options="options" v-model="sortType" @select="slideUp?.hide()" />
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>

</style>
