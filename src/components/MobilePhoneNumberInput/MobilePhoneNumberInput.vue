<script setup lang="ts">
import {computed} from "vue";
import {checkAndTriggerLogin} from "@/services/client";

withDefaults(defineProps<{
    label: string
    placeholder?: string
    disabled?: boolean
}>(), {
    placeholder: '请输入手机号'
})

const modelValue = defineModel<string>()
const mobilePhoneNumber = computed({
    get: () => modelValue.value?.replace(/(\d{3})(\d{4})(\d{4})/, '$1 $2 $3'),
    set: (value) => modelValue.value = value?.replace(/\s/g, '')
})

const onfocus = async () => {
    try {
        await checkAndTriggerLogin();
    } catch (error) {
        console.error(error);
    }
}
</script>

<template>
    <label class="mobilePhoneNumberInput">
        <view class="label">{{label}}</view>
        <input
            class="value" placeholder-class="placeholder" type="number" :placeholder="placeholder"
            :disabled="disabled" :maxlength="13" v-model="mobilePhoneNumber" @focus="onfocus">
    </label>
</template>

<style scoped>
.mobilePhoneNumberInput {
    display: flex;
    align-items: center;
    height: 108rpx;
    padding: 0 24rpx;
}

.mobilePhoneNumberInput::after {
    content: '';
    display: block;
    width: 36rpx;
    height: 36rpx;
    background: url("arrow.svg") center / contain no-repeat;
    margin-left: 8rpx;
}

.label,
.value {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
}

.label {
    margin-right: 24rpx;
}

.value {
    flex: 1;
    height: 100%;
    text-align: right;
}

.value:deep(.placeholder) {
    color: rgba(6, 26, 37, 0.20);
}
</style>
