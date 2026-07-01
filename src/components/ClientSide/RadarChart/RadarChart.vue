<script setup lang="ts">
import {ref} from 'vue'
import TheCanvas from '@/components/TheCanvas/TheCanvas.vue'
import numeral from "numeral"

type RadarProps = {
    /** 雷达图数据*/
    datasets: {
        /** 顶点文本*/
        label: string
        /** 数值*/
        value: number
        /** 当前顶点最大数值*/
        maxValue: number
    }[]
    /** 雷达图宽度，不包含文本，单位为rpx*/
    width: number
    /** 雷达图高度，不包含文本，单位为rpx*/
    height: number
}

const props = defineProps<RadarProps>()
const theCanvas = ref<InstanceType<typeof TheCanvas>>()

async function calculatePoint(angle: number, radiusX: number, radiusY: number) {
    const {ready} = theCanvas.value!
    const canvas = await ready()
    const {width, height} = canvas
    const centerX = width / 2
    const centerY = height / 2
    const x = centerX + radiusX * Math.cos(angle - Math.PI / 2)
    const y = centerY + radiusY * Math.sin(angle - Math.PI / 2)
    return { x, y }
}

async function generateRadarChart() {
    const {rpxToPx, ready} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!
    const [fontSize, lineHeight, gap] = [24, 36, 10].map(rpxToPx)
    context.save()

    context.font = `${fontSize}px sans-serif`
    const longestString = props.datasets.reduce((a, b) => a.label.length >= b.label.length ? a : b).label
    const longestTextWidth = context.measureText(`${longestString} 未补充`).width
    const canvasWidth = rpxToPx(props.width) + 2 * (longestTextWidth + gap)
    const canvasHeight = rpxToPx(props.height) + 2 * (lineHeight + gap)
    Object.assign(canvas, {width: canvasWidth, height: canvasHeight})

    context.clearRect(0, 0, canvas.width, canvas.height)
    context.restore()

    const radiusX = rpxToPx(props.width) / 2
    const radiusY = rpxToPx(props.height) / 2
    const centerX = canvasWidth / 2
    const centerY = canvasHeight / 2
    const numSides = props.datasets.length

    context.save()

    {
        context.save()
        // 绘制雷达图背景 [[
        context.strokeStyle = 'rgba(255, 255, 255, 0.28)'
        context.lineWidth = rpxToPx(2)

        for (let level = 5; level > 0; level--) {
            const levelRadiusX = (radiusX / 5) * level
            const levelRadiusY = (radiusY / 5) * level
            context.fillStyle = 'rgba(255, 255, 255, 0.1)'
            context.beginPath()
            for (let i = 0; i <= numSides; i++) {
                const angle = (Math.PI * 2 / numSides) * i
                const { x, y } = await calculatePoint(angle, levelRadiusX, levelRadiusY)
                if (i === 0) {
                    context.moveTo(x, y)
                } else {
                    context.lineTo(x, y)
                }
            }
            context.closePath()
            context.fill()
            context.stroke()
        }

        for (let i = 0; i < numSides; i++) {
            const angle = (Math.PI * 2 / numSides) * i
            const { x, y } = await calculatePoint(angle, radiusX, radiusY)
            context.beginPath()
            context.moveTo(centerX, centerY)
            context.lineTo(x, y)
            context.stroke()
        }

        context.fillStyle = '#B8B8B8'
        context.beginPath()
        context.arc(centerX, centerY, rpxToPx(2), 0, Math.PI * 2)
        context.fill()
        context.restore()
    }

    {
        //绘制雷达图数据 [[
        context.save()

        context.strokeStyle = 'rgba(255, 215, 0, 0.5)'
        context.lineWidth = rpxToPx(3)
        context.fillStyle = 'rgba(255, 241, 41, 0.8)'
        context.beginPath()

        for (let i = 0; i < numSides; i++) {
            const value = props.datasets[i].value
            const maxValue = props.datasets[i].maxValue
            const ratio = value / maxValue
            const angle = (Math.PI * 2 / numSides) * i
            const { x, y } = await calculatePoint(angle, radiusX * ratio, radiusY * ratio)
            context.arc(x, y, rpxToPx(3), 0, Math.PI * 2)

            if (i === 0) {
                context.moveTo(x, y)
            } else {
                context.lineTo(x, y)
            }
        }

        context.closePath()
        context.stroke()
        context.fill()
        context.restore()
    }

    {
        //绘制雷达图顶点文本 [[
        const [fontSize] = [24].map(rpxToPx)
        context.save()
        context.font = `${fontSize}px sans-serif`

        for (let i = 0; i < numSides; i++) {
            const angle = (Math.PI * 2 / numSides) * i
            let { x, y } = await calculatePoint(angle, radiusX, radiusY)
            let offsetX = Math.cos(angle - Math.PI / 2) * gap
            let offsetY = Math.sin(angle - Math.PI / 2) * gap

            const textAlign = (() => {
                if (Math.floor(x) > Math.floor(centerX)) return 'left'
                if (Math.floor(x) < Math.floor(centerX)) return 'right'
                return 'center'
            })()

            const {label, value} = props.datasets[i]
            const fillText = Number(value) > 0 ? `${label} ${numeral(value).format('0.0')}` : `${label} 未补充`

            context.fillStyle = value > 3 ? '#000000' : '#FF1115'
            context.textAlign = textAlign
            context.textBaseline = Math.floor(x) !== Math.floor(centerX) ? 'top' : 'bottom'
            context.fillText(fillText, x + offsetX, y + offsetY)
        }
        context.restore()
    }

    context.restore()

    return canvas.toDataURL()
}

defineExpose({generateRadarChart})
</script>

<template>
    <TheCanvas ref="theCanvas" offscreen />
</template>

<style scoped>
</style>
