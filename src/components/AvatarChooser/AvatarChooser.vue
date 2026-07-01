<script setup lang="ts">
import DefaultAvatarFallback from "@/components/DefaultAvatarFallback/DefaultAvatarFallback.vue";

defineProps<{
    label: string
    disabled?: boolean
}>()

const emit = defineEmits<{
    change: [avatarUrl: string]
}>()

const modelValue = defineModel<string>()

const uploadProfilePhoto = async () => {
    uni.chooseImage({
        count: 1,
        sizeType: ['original', 'compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
            const avatarUrl = res.tempFilePaths[0]
            modelValue.value = avatarUrl
            emit('change', avatarUrl)
        },
        fail: (err) => {
            console.error("选择图片失败", err)
        }
    })
}
</script>

<template>
    <view
        class="avatarChooser"
        :class="{ disabled }"
        @click="!disabled && uploadProfilePhoto()"
    >
        <view class="wrapper">
            <label :class="['label', {tips: label === '职业形象照'}]">{{ label }}</label>
            <DefaultAvatarFallback class="avatar" :src="modelValue" />
        </view>
    </view>
</template>

<style scoped>
.avatarChooser,
.avatarChooser.disabled {
    background: transparent;
}

.wrapper {
    display: flex;
    column-gap: 8rpx;
    align-items: center;
    height: 138rpx;
    padding: 0 24rpx;
}

.wrapper::after {
    content: '';
    display: block;
    width: 36rpx;
    height: 36rpx;
    background: url("arrow.svg") center / contain no-repeat;
}

.label {
    font-size: 32rpx;
    line-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
    display: flex;
    flex-direction: column;
}

.tips::after {
    content: '推荐比例1:1';
    font-size: 22rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: normal;
}

.avatar {
    width: 90rpx;
    height: 90rpx;
    border-radius: 100%;
    margin-left: auto;
    display: block;
}
</style>
