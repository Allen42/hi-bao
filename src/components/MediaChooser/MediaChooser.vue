<script setup lang="ts">
import {computed} from "vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const modelValue = defineModel<string | string[]>()
const props = withDefaults(defineProps<{
    label: string
    camera?: 'back' | 'front'
    count?: number
    maxDuration?: number
    mediaType?: ('video' | 'image' | 'mix')[]
    sizeType?: string[]
    sourceType?: ('album' | 'camera')[]
    required?: boolean
    tips?: string
    disabled?: boolean
    isEmpty?: boolean
}>(), {
    count: 1
})
const emit = defineEmits<{
    'canceled': []
}>()

const isFull = computed(() => {
    if (Array.isArray(modelValue.value)) return modelValue.value.length >= props.count
    return Boolean(modelValue.value)
})

const thumbnails = computed(() => Array.isArray(modelValue.value) ? modelValue.value : [modelValue.value].filter(Boolean))

const appendMedias = wrapWithErrorMessage(async () => {
    const remainingCount = Array.isArray(modelValue.value) ? props.count - modelValue.value.length : 1
    const result = await new Promise<UniApp.ChooseMediaSuccessCallbackResult>((resolve, reject) => {
        uni.chooseMedia({...props, count: remainingCount, success: resolve, fail: reject})
    }).catch(reason => reason as UniApp.GeneralCallbackResult)

    if (result.errMsg.toLowerCase().includes('cancel')) return emit('canceled')
    if (!('tempFiles' in result)) throw new Error(result.errMsg)

    const tempFilePaths = result.tempFiles.map(({tempFilePath}) => tempFilePath)
    modelValue.value = Array.isArray(modelValue.value) ? modelValue.value.concat(tempFilePaths) : tempFilePaths.shift()
})

const removeMedia = (index: number) => {
    if(props.disabled) return
    modelValue.value = Array.isArray(modelValue.value) ? modelValue.value.filter((_, _index) => _index !== index) : ''
}

const previewThumbnails = async (index: number) => {
    const urls = Array.isArray(modelValue.value) ? modelValue.value : [modelValue.value!]
    await uni.previewImage({urls, current: index})
}
</script>

<template>
    <view :class="['mediaChooser', {required}]">
        <view class="header">
            <view class="labelView">
                <view class="label">{{label}}</view>
                <view class="isEmpty" v-if="isEmpty">无证明</view>
            </view>
            <view class="tips" :hidden="!tips">{{tips}}</view>
            <slot name="value" />
        </view>
        <view class="section">
            <slot />
        </view>
        <view class="medias" v-if="!isEmpty || thumbnails.length > 0">
            <view class="thumbnail" v-for="(thumbnail, index) in thumbnails" :key="index">
                <image class="image" :src="thumbnail" @click="previewThumbnails(index)" />
                <button class="remove" v-if="!props.disabled" @click="removeMedia(index)" />
            </view>
            <button class="trigger" :hidden="isFull" @click="appendMedias" />
        </view>
    </view>
</template>

<style scoped>
.mediaChooser {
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

.labelView {
    display: flex;
    align-items: center;
    gap: 10rpx;
}

.label {
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 48rpx;
}

.isEmpty {
    display: flex;
    align-items: center;
    padding: 10rpx 16rpx;
    border-radius: 20rpx;
    background: #FDEEDD;
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
    box-sizing: border-box;
    gap: 4rpx;
}

.isEmpty::before {
    content: '';
    width: 36rpx;
    height: 36rpx;
    flex-shrink: 0;
    background: url("./warn.svg") no-repeat center / contain;
}

.tips {
    font-size: 24rpx;
    line-height: 36rpx;
    color: rgba(6, 24, 37, 0.40);
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.tips[hidden],
.value[hidden] {
    display: none;
}

.tips::after {
    content: '';
    display: inline-block;
    width: 24rpx;
    height: 24rpx;
    background: url("./info.svg") center / contain no-repeat;
}

.value {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.mediaChooser.required .label::before {
    content: '*';
    color: #CC4242;
}

.medias {
    display: flex;
    flex-wrap: wrap;
    gap: 20rpx;
}

.mediaChooser.required .medias {
    padding-left: 14rpx;
}

.thumbnail,
.trigger {
    width: 120rpx;
    height: 120rpx;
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
    height: 100%;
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
    display: flex;
    align-items: center;
    justify-content: center;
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
