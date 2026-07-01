<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import {debounce} from "@/services/common";

defineProps<{
    searchLabel: string
}>()
const searchContent = defineModel<string>()
const immediateKeyword = ref(searchContent?.value)

const isEmpty = computed(() => !immediateKeyword.value)

const cancel = () => {
    immediateKeyword.value = ''
    searchContent.value = ''
}
watch(immediateKeyword, debounce(() => {
    searchContent.value = immediateKeyword.value
}, {intervalInMilliseconds: 300}))
</script>

<template>
    <view :class="['searchInput', {empty: isEmpty}]">
        <input
            class="input" type="text" v-model="immediateKeyword" cursor-spacing="550rpx"
            :placeholder="`输入${searchLabel}进行搜索`" placeholder-class="placeholder"
        />
        <button class="cancel" @click="cancel">取消</button>
    </view>
</template>

<style scoped>
.searchInput {
    display: flex;
    align-items: center;
    height: 68rpx;
}
.input {
    display: flex;
    align-items: center;
    column-gap: 12rpx;
    padding: 0 24rpx;
    border-radius: 34rpx;
    height: 100%;
    flex: 1;
    min-width: 0;
    font-size: 28rpx;
    line-height: 44rpx;
    color: rgba(6, 20, 37, 0.80);
    background-color: rgba(157, 185, 201, 0.16);
}
.input:deep(.placeholder) {
    color: rgba(6, 26, 37, 0.20);
}
.input::before {
    content: '';
    display: inline-block;
    width: 32rpx;
    height: 32rpx;
    background: url("./search.svg") no-repeat center / contain;
}
.cancel {
    display: flex;
    align-items: center;
    height: 100%;
    width: 60rpx;
    margin-left: 24rpx;
    white-space:nowrap;
    font-size: 28rpx;
    line-height: 44rpx;
    transition: all .3s;
}
.searchInput.empty .cancel{
    width: 0;
}
</style>
