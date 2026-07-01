<script setup lang="ts">
import {ref} from "vue";
import {checkAndTriggerLogin, isWechatMiniProgramPhoneNumberAuthenticated} from "@/services/client";

withDefaults(defineProps<{
    label: string
    placeholder?: string
    disabled?: boolean
}>(), {
    placeholder: '请输入昵称',
})

const modelValue = defineModel<string>()
const inputting = ref(false)

const onfocus = async () => {
    try {
        await checkAndTriggerLogin();
        if (!isWechatMiniProgramPhoneNumberAuthenticated()) {
            return
        }
        inputting.value = true
    } catch (error) {
        console.error(error);
    }
}
</script>

<template>
    <label :class="['nicknameInput', {inputting}]">
        <view class="label">{{label}}</view>
        <input class="value" name="nickName" placeholder-class="placeholder"
            type="nickname" :placeholder="placeholder" adjust-position
            :disabled="disabled" :maxlength="18" @focus="onfocus" @blur="inputting = false" v-model="modelValue">
    </label>
</template>

<style scoped>
.nicknameInput {
    display: flex;
    align-items: center;
    height: 108rpx;
    padding: 0 24rpx;
    font-size: 32rpx;
}

.nicknameInput::after {
    content: '';
    display: block;
    width: 36rpx;
    height: 36rpx;
    background: url("arrow.svg") center / contain no-repeat;
    margin-left: 8rpx;
}

.nicknameInput.inputting::after {
    display: none;
}

.label,
.value {
    color: rgba(6, 20, 37, 0.80);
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
