<script setup lang="ts">
import {computed} from "vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const modelValue = defineModel<string>({default: ''})
const props = defineProps<{
    label: string
    camera?: 'back' | 'front'
    maxDuration?: number
    mediaType?: ('video' | 'image' | 'mix')[]
    sizeType?: string[]
    sourceType?: ('album' | 'camera')[]
    required?: boolean
    tips?: string
}>()
const emit = defineEmits<{
    'canceled': []
}>()

const isEmpty = computed(() => !modelValue.value)

const chooseMedia = wrapWithErrorMessage(async () => {
    const result = await new Promise<UniApp.ChooseMediaSuccessCallbackResult>((resolve, reject) => {
        uni.chooseMedia({...props, count: 1, success: resolve, fail: reject})
    }).catch(reason => reason as UniApp.GeneralCallbackResult)

    if (result.errMsg.toLowerCase().includes('cancel')) return emit('canceled')
    if (!('tempFiles' in result)) throw new Error(result.errMsg)

    const {tempFiles: [{tempFilePath}]} = result
    modelValue.value = tempFilePath
})

const removeMedia = () => {
    modelValue.value = ''
}

const previewThumbnail = async () => {
    await uni.previewImage({urls: [modelValue.value]})
}
</script>

<template>
    <view :class="['singleMediaChooser', {required}]">
        <view class="header">
            <view class="label">{{label}}</view>
            <view class="tips" :hidden="!tips">{{tips}}</view>
        </view>
        <view class="main">
            <view class="thumbnail" :hidden="isEmpty">
                <image class="image" mode="widthFix" :src="modelValue" @click="previewThumbnail" />
                <button class="remove" @click="removeMedia" />
            </view>
            <button class="trigger" :hidden="!isEmpty" @click="chooseMedia">请上传带有服务内容的图片</button>
        </view>
    </view>
</template>

<style scoped>
.singleMediaChooser {
    background: white;
    border-radius: 20rpx;
    padding: 30rpx 24rpx;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.label {
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 48rpx;
}

.tips {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.tips[hidden] {
    display: none;
}

.tips::after {
    content: '';
    display: inline-block;
    width: 24rpx;
    height: 24rpx;
    background: url("./info.svg") center / contain no-repeat;
}

.singleMediaChooser.required .label::before {
    content: '*';
    color: #CC4242;
}

.thumbnail {
    position: relative;
}

.image,
.trigger {
    border-radius: 12rpx;
}

.image {
    width: 100%;
}

.remove {
    width: 56rpx;
    height: 56rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    right: -20rpx;
    top: -22rpx;
    z-index: 1;
}

.remove::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./remove.svg") center / contain no-repeat;
}

.trigger {
    height: 250rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
    font-size: 24rpx;
    color: rgba(6, 20, 37, 0.80);
    background: rgba(157, 185, 201, 0.15);
}

.trigger::before {
    content: '';
    display: inline-block;
    width: 42rpx;
    height: 42rpx;
    background: url("./append.svg") center / contain no-repeat;
}
</style>