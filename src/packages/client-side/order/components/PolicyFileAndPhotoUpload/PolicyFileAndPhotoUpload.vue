<script setup lang="ts">
import {ref, computed} from 'vue'
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const modelValue = defineModel<string[]>({default: []})
const slideUp = ref<InstanceType<typeof SlideUp>>()
const removeMedia = (fileUrl: string) => {
    modelValue.value = modelValue.value.filter(item => item !== fileUrl)
}
const remainingCount = computed(() => 3 - modelValue.value.length)
const isFull = computed(() => remainingCount.value <= 0)
function getFileInfo(fileUrl: string) {
    const nameMatch = fileUrl.match(/[^/]+$/);
    const fileName = nameMatch ? nameMatch[0] : ''
    return {fileName, type: fileName.split('.').pop() || '', url: fileUrl}
}

const documentList = computed(() => {
    return modelValue.value.map(item => {
        const fileInfo = getFileInfo(item)
        return ['docx','doc','pdf'].includes(fileInfo.type) ? fileInfo : null
    }).filter(item => item !== null)
})

const imageList = computed(() => {
    return modelValue.value.filter(item => !['docx','doc','pdf'].includes(getFileInfo(item).type))
})

const shootOrAlbum = wrapWithErrorMessage(async () =>{
    const result = await new Promise<UniApp.ChooseMediaSuccessCallbackResult>((resolve, reject) =>
        uni.chooseMedia({count: remainingCount.value, success: resolve, fail: reject, mediaType: ['image']})
    ).catch(reason => reason as UniApp.GeneralCallbackResult)
    if (result.errMsg.toLowerCase().includes('cancel')) return
    if (!('tempFiles' in result)) throw new Error(result.errMsg)
    const tempFilePaths = result.tempFiles.map(({tempFilePath}) => tempFilePath)
    modelValue.value = modelValue.value.concat(tempFilePaths)
    slideUp.value?.hide()
})

const uploadPolicyFile = wrapWithErrorMessage(async () => {
    const result = await new Promise<UniApp.ChooseMessageFileSuccessCallbackResult>((resolve, reject) => {
        uni.chooseMessageFile({count: remainingCount.value, success: resolve, fail: reject, type: 'file', extension: ['docx','doc','pdf']})
    }).catch(reason => reason as UniApp.GeneralCallbackResult)
    if (result.errMsg.toLowerCase().includes('cancel')) return
    if (!('tempFiles' in result)) throw new Error(result.errMsg)
    const tempFilePaths = result.tempFiles.map(({path}) => path)
    modelValue.value = modelValue.value.concat(tempFilePaths)
    slideUp.value?.hide()
})
</script>

<template>
    <view class="policyFileAndPhotoUpload">
        <view class="mediaChooser">
            <view class="header">
                <view class="label">保单图片与文件</view>
            </view>
            <view :class="['documents', document.type]" v-for="document in documentList" :key="document.fileName">
                <view class="documentName">{{document?.fileName}}</view>
                <button class="removeDocument" @click="removeMedia(document.url)" />
            </view>
            <view class="images">
                <view class="thumbnail" v-for="(imageUrl) in imageList" :key="imageUrl">
                    <image class="image" :src="imageUrl"/>
                    <button class="removeImage" @click="removeMedia(imageUrl)" />
                </view>
                <button class="trigger" :hidden="isFull" @click="slideUp?.show()" />
            </view>
        </view>
        <SlideUp ref="slideUp">
            <PopupPanel title="添加方式" @close="slideUp?.hide()">
                <view class="popupAddPolicy">
                    <view class="option">
                        <button class="shootOrAlbum" @click="shootOrAlbum">拍照或相册选择</button>
                    </view>
                    <view class="option">
                        <button class="uploadPolicyFile" @click="uploadPolicyFile">上传文件</button>
                    </view>
                </view>
            </PopupPanel>
        </SlideUp>
    </view>
</template>

<style scoped>
.policyFileAndPhotoUpload {

}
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
.label {
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 48rpx;
}
.documents {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100rpx;
    padding: 0 24rpx;
    box-sizing: border-box;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
}
.documents::before {
    content: '';
    display: none;
    width: 52rpx;
    height: 52rpx;
    flex-shrink: 0;
    margin-right: 8rpx;
    background: no-repeat center / contain;
}
.documents.docx::before,
.documents.doc::before {
    display: inline-block;
    background-image: url("doc.svg");
}
.documents.pdf::before {
    display: inline-block;
    background-image: url("pdf.svg");
}
.documentName {
    flex: 1;
    font-size: 28rpx;
    line-height: 44rpx;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.removeDocument {
    width: 56rpx;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
}
.removeDocument::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    background: url("./remove.svg") center / contain no-repeat;
}
.images {
    display: flex;
    flex-wrap: wrap;
    gap: 20rpx;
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
.removeImage {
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
.removeImage::before {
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
.popupAddPolicy {
    background-color: #fff;
    display: flex;
    flex-direction: column;
    padding-bottom: 40rpx;
}
.option {
    height: 108rpx;
    margin: 0 40rpx;
    position: relative;
}
.option::after {
    content: '';
    display: inline-block;
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 1rpx;
    background-color: rgba(6, 28, 37, 0.08);
}
.option:last-child::after {
    display: none;
}
.shootOrAlbum,
.uploadPolicyFile{
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    color: rgba(6, 20, 37, 0.80);
}
</style>
