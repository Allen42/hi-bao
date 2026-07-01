<script setup lang="ts">
import TheCanvas from "@/components/TheCanvas/TheCanvas.vue";
import {getCurrentInstance, reactive, ref, type UnwrapRef} from "vue";
import {wrapWithThrottleFirst} from "@/services/common";

const theCanvas = ref<InstanceType<typeof TheCanvas>>()
const instance = getCurrentInstance()

const dataPointsWidthPosition = reactive<{
    x: number
    y: number
    date: string
    value: number
}[]>([])
const props = withDefaults(defineProps<{
    xAxisTitle: string
    data: {
        date: string
        value: number
    }[]
}>(), {
    xAxisTitle: ''
})

const wrapperNodeInfo = reactive<Pick<UniNamespace.NodeInfo, 'left' | 'width'>>({
    left: 0,
    width: 0
})

const drawAxes = async () => {
    const {ready, rpxToPx} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!

    context.clearRect(0, 0, canvas.width, canvas.height)
    context.strokeStyle = '#e1e4e5'
    context.lineWidth = 2

    const [paddingLeft, paddingRight, paddingTop, paddingBottom, fontSize, rowGap, columnGap, lineDash] = [80, 16, 50, 70, 24, 20, 10, 4].map(rpxToPx)
    const xAxisStart = paddingLeft
    const xAxisEnd = canvas.width - paddingRight
    const yAxisStart = canvas.height - paddingTop
    const yAxisEnd = paddingBottom

    context.beginPath()
    context.moveTo(xAxisStart, yAxisStart)
    context.lineTo(xAxisEnd, yAxisStart)
    context.stroke()

    const xAxisTitle = props.xAxisTitle
    context.font = `${fontSize}px sans-serif`
    context.fillStyle = 'rgba(6, 20, 37, 0.80)'
    const xAxisTitleX = canvas.width
    const xAxisTitleY = yAxisStart + rowGap
    context.textAlign = 'right'
    context.textBaseline = 'top'
    context.fillText(xAxisTitle, xAxisTitleX, xAxisTitleY)

    const yAxisTitle = '销售额（元）'
    context.textAlign = 'left'
    context.textBaseline = 'top'
    context.fillText(yAxisTitle, 0, 0)
    const yMaxValue = 1400
    const yMinValue = 0
    const yDivisionCount = 5
    const yAxisHeight = yAxisStart - yAxisEnd
    const yDivisionHeight = yAxisHeight / yDivisionCount
    const valueStep = (yMaxValue - yMinValue) / yDivisionCount
    context.fillStyle = 'rgba(6, 24, 37, 0.40)'

    context.strokeStyle = 'rgba(6, 28, 37, 0.12)'
    for (let i = 0; i <= yDivisionCount; i++) {
        const yPosition = yAxisStart - i * yDivisionHeight
        const value = yMinValue + i * valueStep

        context.beginPath()
        context.setLineDash([lineDash, lineDash])
        context.moveTo(xAxisStart, yPosition)
        context.lineTo(xAxisEnd, yPosition)
        context.stroke()

        context.setLineDash([])
        context.textAlign = 'right'
        context.textBaseline = 'middle'
        context.fillText(`${value}`, xAxisStart - columnGap, yPosition)
    }
}

const drawData = async () => {
    const {ready, rpxToPx} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!

    const [paddingLeft, paddingRight, paddingTop, paddingBottom] = [80, 16, 50, 70].map(rpxToPx)
    const xAxisStart = paddingLeft
    const xAxisEnd = canvas.width - paddingRight
    const yAxisStart = canvas.height - paddingTop
    const yAxisEnd = paddingBottom

    const yMaxValue = 1400
    const yMinValue = 0
    const yAxisHeight = yAxisStart - yAxisEnd

    const xDivisionWidth = (xAxisEnd - xAxisStart) / (props.data.length - 1)

    context.beginPath()
    for (let i = 0; i < props.data.length; i++) {
        const data = props.data[i]
        const xPosition = xAxisStart + i * xDivisionWidth
        const yPosition = yAxisStart - ((data.value - yMinValue) / (yMaxValue - yMinValue)) * yAxisHeight

        if (i === 0) {
            context.moveTo(xPosition, yPosition)
        } else {
            context.lineTo(xPosition, yPosition)
        }
        context.strokeStyle = '#06C6D6'
        context.lineWidth = 3
        context.stroke()
        dataPointsWidthPosition.push({x:xPosition, y:yPosition, ...data})
    }

    context.lineTo(xAxisEnd, yAxisStart)
    context.lineTo(xAxisStart, yAxisStart)
    context.closePath()

    const gradient = context.createLinearGradient(0, yAxisEnd, 0, yAxisStart)
    gradient.addColorStop(0, 'rgba(6, 198, 214, 0.12)')
    gradient.addColorStop(1, 'rgba(6, 198, 214, 0.00)')
    context.fillStyle = gradient
    context.fill()
}

const drawLineChart = async () => {
    await resetLineChart()

    const query = uni.createSelectorQuery().in(instance?.proxy)
    const result = await new Promise(resolve => query.select(`#lineChart`).fields({rect: true, size: true}, resolve).exec())
    const {left, width} = result as Required<Pick<UniNamespace.NodeInfo,'left' | 'width'>>
    Object.assign(wrapperNodeInfo, {left, width})
}

const resetLineChart = async () => {
    await drawAxes()
    await drawData()
}

const onTouch = wrapWithThrottleFirst(async (event: TouchEventInit) => {
    const {rpxToPx} = theCanvas.value!
    const touch = event.touches?.[0]
    if (!touch) return
    const { clientX } = touch
    const {width, left} = wrapperNodeInfo
    const clickX = clientX - Number(left)
    const x = clickX / width! * rpxToPx(670)
    const closestPoint = dataPointsWidthPosition.reduce((prev, curr) => {
        const prevDiff = Math.abs(prev.x - x)
        const currDiff = Math.abs(curr.x - x)
        return currDiff < prevDiff ? curr : prev
    })
    await drawTooltip(closestPoint)
    await new Promise(resolve => setTimeout(resolve, 16))
})

const drawTooltip = async (closestPoint: UnwrapRef<typeof dataPointsWidthPosition>[number]) => {
    const {ready, rpxToPx} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!

    context.clearRect(0, 0, canvas.width, canvas.height)
    await resetLineChart()

    const {x, y, date, value} = closestPoint
    const [paddingX, paddingY, borderRadius, fontSize, lineHeight, rowGap] = [20, 8, 12, 24, 36, 4].map(rpxToPx)
    context.save()
    context.font = `${fontSize}px sans-serif`
    const tooltipWidth = context.measureText(`销售额: ${value}元`).width + 2 * paddingX
    const tooltipHeight = 2 * (lineHeight + paddingY) + rowGap
    let tooltipX = x - tooltipWidth / 2
    let tooltipY = y - tooltipHeight - rpxToPx(10)
    if (tooltipX < 0) tooltipX = 0
    if (tooltipX + tooltipWidth > canvas.width) tooltipX = canvas.width - tooltipWidth
    if (tooltipY < 0) tooltipY = 0
    {
        // 绘制浮窗背景 [[
        context.save()
        context.fillStyle = 'rgba(6, 20, 37, 0.80)'
        context.beginPath()
        context.moveTo(tooltipX + borderRadius, tooltipY)
        context.arcTo(tooltipX + tooltipWidth, tooltipY, tooltipX + tooltipWidth, tooltipY + tooltipHeight, borderRadius)
        context.arcTo(tooltipX + tooltipWidth, tooltipY + tooltipHeight, tooltipX, tooltipY + tooltipHeight, borderRadius)
        context.arcTo(tooltipX, tooltipY + tooltipHeight, tooltipX, tooltipY, borderRadius)
        context.arcTo(tooltipX, tooltipY, tooltipX + tooltipWidth, tooltipY, borderRadius)
        context.closePath()
        context.fill()
        context.restore()
        // 绘制浮窗背景 ]]
    }

    {
        // 绘制浮窗文本 [[
        context.save()
        context.font = `${fontSize}px sans-serif`
        context.fillStyle = '#fff'
        context.textAlign = 'center'
        context.textBaseline = 'top'
        const textX = tooltipX + tooltipWidth / 2
        context.translate(0, paddingY)
        const [] = date.split('-')
        context.fillText(`${date}`, textX, tooltipY + (lineHeight - fontSize) / 2)
        context.translate(0, lineHeight + rowGap)
        context.fillText(`销售额： ${value}元`, textX, tooltipY + (lineHeight - fontSize) / 2)
        context.restore()
        // 绘制浮窗文本 ]]
    }

    {
        // 绘制选中点样式 [[
        {
            // 绘制带边框圆形标记 [[
            const [radius, borderWidth] = [32, 2].map(rpxToPx)
            context.save()
            context.beginPath()
            context.arc(x, y, radius / 2, 0, 2 * Math.PI)
            context.fillStyle = '#06C6D6'
            context.fill()
            context.lineWidth = borderWidth
            context.strokeStyle = '#fff'
            context.stroke()
            context.restore()
            // 绘制带边框圆形标记 ]]
        }

        {
            // 绘制标识选中点位置的轴线 [[
            const [lineDash, paddingTop, paddingBottom, paddingRight] = [4, 50, 70, 16].map(rpxToPx)
            context.save()
            context.setLineDash([lineDash, lineDash]) // 设置虚线样式
            context.strokeStyle = 'rgba(0, 0, 0, 0.5)'
            context.lineWidth = 1
            context.beginPath()
            context.moveTo(0, y)
            context.lineTo(canvas.width - paddingRight, y)
            context.stroke()
            context.moveTo(x, paddingBottom)
            context.lineTo(x, canvas.height - paddingTop)
            context.stroke()
            context.restore()
            // 绘制标识选中点位置的轴线 ]]
        }
        // 绘制选中点样式 ]]
    }
    context.restore()
}

defineExpose({drawLineChart})
</script>

<template>
    <view id="lineChart" @touchstart="onTouch" @touchmove="onTouch" @touchend="resetLineChart">
        <TheCanvas class="theCanvas" ref="theCanvas"/>
    </view>
</template>

<style scoped>
.theCanvas.theCanvas :deep(canvas) {
    width: 670rpx;
    height: 607rpx;
}
</style>