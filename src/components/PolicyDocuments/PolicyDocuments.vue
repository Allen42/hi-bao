<script setup lang="ts">
import {computed} from "vue"
import dayjs from "dayjs";
import DocumentLink from "@/components/DocumentLink/DocumentLink.vue";

const props = withDefaults(defineProps<{
    label: string
    uploadTime?: string
    size: 'small' | 'normal'
}>(), {
    label: '保单文档',
    size: 'normal'
})
const documents = defineModel<Pick<UniApp.ChooseMessageFileSuccessCallbackResult['tempFiles'][number], 'name' | 'path'>[]>()
const rawUploadTime = computed(() => props.uploadTime ? dayjs(props.uploadTime).format('YYYY年M月D日 HH：mm分上传') : '')

const uploadPolicy = async () => {
    if (props.uploadTime) return
    const result = await new Promise<UniApp.ChooseMessageFileSuccessCallbackResult>((resolve, reject) => {
        uni.chooseMessageFile({count: 9, success: resolve, fail: reject, type: 'file', extension: ['docx','doc','pdf']})
    }).catch(reason => reason as UniApp.GeneralCallbackResult)

    if (result.errMsg.toLowerCase().includes('cancel')) return
    if (!('tempFiles' in result)) throw new Error(result.errMsg)

    documents.value = result.tempFiles.map(({name, path}) => ({name, path}))
}
</script>

<template>
    <view :class="['policyDocuments', size]" @click="uploadPolicy">
        <view class="trigger">
            <view class="label">{{label}}</view>
            <view class="upload" :hidden="uploadTime">上传保单</view>
            <view class="uploadTime" :hidden="!uploadTime">{{rawUploadTime}}</view>
        </view>
        <view class="documents" @click.stop>
            <DocumentLink v-for="({name, path}, index) in documents" :key="index" :src="path">
                <view :class="['document', name.toLowerCase().endsWith('pdf') ? 'pdf' : 'docx']">
                    <view class="documentName">{{name}}</view>
                </view>
            </DocumentLink>
        </view>
    </view>
</template>

<style scoped>
.policyDocuments {
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
}

.trigger {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.label,
.upload {
    font-size: 32rpx;
    line-height: 48rpx;
}

.policyDocuments.normal .label,
.policyDocuments.normal .upload {
    font-size: 32rpx;
    line-height: 48rpx;
}

.policyDocuments.small .label,
.policyDocuments.small .upload {
    font-size: 28rpx;
    line-height: 44rpx;
}

.label {
    color: rgba(6, 20, 37, 0.80);
}

.upload {
    color: #06C6D6;
    display: flex;
    align-items: center;
    column-gap: 8rpx;
}

.upload[hidden] {
    display: none;
}

.upload::before {
    content: '';
    display: inline-block;
    width: 42rpx;
    height: 42rpx;
    background: url("./upload.svg") no-repeat center / contain;
}

.uploadTime {
    font-size: 28rpx;
    line-height: 44rpx;
    color: rgba(6, 24, 37, 0.40);
}

.documents {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}

.document {
    height: 100rpx;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
    display: flex;
    align-items: center;
    column-gap: 8rpx;
    padding: 0 24rpx;
}

.documentName {
    font-size: 28rpx;
    color: rgba(6, 20, 37, 0.80);
    flex: 1;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.document::before {
    content: '';
    display: inline-block;
    width: 52rpx;
    height: 52rpx;
    background: center / contain no-repeat;
}

.document.docx::before {
    background-image: url("./docx.svg");
}

.document.pdf::before {
    background-image: url("./pdf.svg");
}

.document::after {
    content: '';
    display: inline-block;
    width: 42rpx;
    height: 42rpx;
    background: url("./download.svg") no-repeat center / contain;
}
</style>
