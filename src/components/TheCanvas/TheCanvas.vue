<script setup lang="ts">
import {getCurrentInstance, onMounted} from "vue";
import {wrapWithMemoryCache} from "@/services/common";

declare const uni: UniNamespace.Uni & { env: {USER_DATA_PATH: string} }

type WechatMiniProgramCanvas = HTMLCanvasElement & {
    createImage(): HTMLImageElement
}

const props = defineProps<{
    offscreen?: boolean
}>()
const instance = getCurrentInstance()
const canvasId = `theCanvas_${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`
const mounted = new Promise<void>(resolve => onMounted(resolve))

const ready = wrapWithMemoryCache(async () => {
    await mounted
    const query = uni.createSelectorQuery().in(instance?.proxy)
    const result = await new Promise(resolve => query.select(`#${canvasId}`).fields({node: true, size: true}, resolve).exec())
    const {node: canvas, width, height} = result as Required<Pick<UniNamespace.NodeInfo, 'width' | 'height'>> & {node: WechatMiniProgramCanvas}
    if (!canvas) throw new Error('当前环境暂不支持画布')
    const {pixelRatio} = uni.getWindowInfo()
    const {offscreen} = props
    if (!offscreen) Object.assign(canvas, {width: Math.floor(width * pixelRatio), height: Math.floor(height * pixelRatio)})
    return canvas
})

const rpxToPx = (rpx: number) => {
    const {windowWidth, pixelRatio} = uni.getWindowInfo()
    return Math.floor(windowWidth / 750 * rpx * pixelRatio)
}

const pxToRpx = (pixel: number) => {
    const {pixelRatio} = uni.getWindowInfo()
    return Math.floor(pixel * pixelRatio)
}

const loadImage = async (url: string) => {
    const canvas = await ready()
    const image = canvas.createImage()
    await new Promise<void>((resolve, reject) => Object.assign(image, { onload: resolve, onerror: () => reject(new Error('图片资源错误')), src: url }))
    return image
}

const save = async (...params: Parameters<WechatMiniProgramCanvas['toDataURL']>) => {
    const canvas = await ready()
    const dataURI = canvas.toDataURL(...params)
    const suffix = `.${dataURI.match(/image\/(\w+)/i)?.[1] || 'png'}`
    const fileName = `canvas_image_${Date.now()}_${Math.floor(Math.random() * 89999 + 10000)}`
    const filePath = `${uni.env.USER_DATA_PATH}/${fileName}${suffix}`
    const data = dataURI.split(',').pop()
    if (!data) throw new Error('Canvas 画布尺寸为空或超过上限')
    await new Promise((resolve, reject) => {
        uni.getFileSystemManager().writeFile({filePath, data, encoding: 'base64', success: resolve, fail: reject})
    })
    return filePath
}

defineExpose({ready, loadImage, rpxToPx, pxToRpx, save})
</script>

<template>
    <canvas :class="['theCanvas', {offscreen}]" :id="canvasId" type="2d" />
</template>

<style scoped>
.theCanvas {
    display: block;
}

.theCanvas.offscreen {
    width: 0;
    height: 0;
    position: fixed;
    z-index: -1;
    top: 0;
    right: 0;
    opacity: 0;
    visibility: hidden;
}
</style>
