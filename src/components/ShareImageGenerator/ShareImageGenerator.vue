<script setup lang="ts">
import { ref } from 'vue'
import TheCanvas from '@/components/TheCanvas/TheCanvas.vue'
import defaultAvatar from './defaultAvatar.png'
import vipIcon1 from './VIP1.png'
import vipIcon2 from './VIP2.png'
import vipIcon3 from './VIP3.png'
import realNameAuthenticationIcon from './realNameAuthenticationIcon.png'
import companiesIcon from './companiesIcon.png'
import passIcon from './pass.png'
import { fetchAgentProfile, fetchClientEvaluation } from '@/services/agent'

const canvasRef = ref<InstanceType<typeof TheCanvas>>()

// 绘制圆角矩形
const drawRoundedRect = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) => {
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.arcTo(x + width, y, x + width, y + radius, radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius)
    ctx.lineTo(x + radius, y + height)
    ctx.arcTo(x, y + height, x, y + height - radius, radius)
    ctx.lineTo(x, y + radius)
    ctx.arcTo(x, y, x + radius, y, radius)
    ctx.closePath()
}

// 生成名片图片
const generateSimpleCard = async (): Promise<string> => {
    const agentData = await fetchAgentProfile()
    const evaluationData = await fetchClientEvaluation()

    const name = agentData.realName
    const userType = agentData.userType
    const isRealNameAuth = agentData.isAlreadyRealNameAuthentication
    const company = agentData.subordinateCompany
    const individualLabels = agentData.individualLabels
    const score = `${evaluationData.professionalScoreBeforeTheDecimalPoint}.${evaluationData.professionalScoreAfterTheDecimalPoint}`
    const clientCount = evaluationData.clientCountText
    const workYear = evaluationData.workYear

    const { ready, rpxToPx, loadImage } = canvasRef.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!

    const [
        canvasWidth, canvasHeight, avatarTop, nameTop, avatarSize, avatarRightSpacing,
        nameFontSize, vipWidth, vipHeight, nameIconSpacing,
        authIconSize, authFontSize, authIconTextSpacing, authItemSpacing, authTopSpacing,
        tagTopSpacing, tagHeight, tagBorderRadius, tagPaddingX, tagSpacing,
        infoTopSpacing, infoHeight, infoBorderRadius, infoItemSpacing, infoHorizontalPadding,
        infoValueFontSize, infoLabelFontSize, infoValueLabelSpacing, paddingX
    ] = [
        500, 400, 61, 51, 90, 12, 30, 25, 32, 8, 20, 18, 8, 18, 15, 30, 26, 8, 8, 6, 30, 106, 14, 75, 35, 30, 18, 15, 20
    ].map(rpxToPx)

    Object.assign(canvas, { width: canvasWidth, height: canvasHeight })
    context.clearRect(0, 0, canvasWidth, canvasHeight)

    // 背景渐变
    const gradient = context.createLinearGradient(0, 0, 0, canvasHeight)
    gradient.addColorStop(0, '#FFFFFF')
    gradient.addColorStop(1, '#F5FBFF')
    context.fillStyle = gradient
    context.fillRect(0, 0, canvasWidth, canvasHeight)

    // 头像区域
    const avatarX = paddingX
    const avatarY = avatarTop
    const avatarImg = await loadImage(agentData.avatar || defaultAvatar)

    context.save()
    context.beginPath()
    context.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2)
    context.clip()
    context.drawImage(avatarImg, avatarX, avatarY, avatarSize, avatarSize)
    context.restore()

    const rightContentX = avatarX + avatarSize + avatarRightSpacing

    // 名字
    context.font = `${nameFontSize}px sans-serif`
    context.fillStyle = '#061225'
    context.textBaseline = 'middle'
    const nameY = nameTop + avatarSize / 2
    context.fillText(name, rightContentX, nameY)

    let currentNameEndX = rightContentX + context.measureText(name).width

    let vipImg;
    if (userType === 1) {
        vipImg = await loadImage(vipIcon1)
    } else if (userType === 2) {
        vipImg = await loadImage(vipIcon2)
    } else if (userType === 3) {
        vipImg = await loadImage(vipIcon3)
    }

    if (vipImg) {
        const vipX = currentNameEndX + nameIconSpacing
        const vipY = nameY - vipHeight / 2
        context.drawImage(vipImg, vipX, vipY, vipWidth, vipHeight)
        currentNameEndX = vipX + vipWidth
    }

    // 认证信息（增加间距）
    const authStartY = nameY + authTopSpacing + 25 // 增加垂直间距
    const statusItems = [
        { text: '已实名', icon: realNameAuthenticationIcon, condition: isRealNameAuth },
        { text: company, icon: companiesIcon, condition: true }
    ]

    let currentAuthX = rightContentX
    let currentAuthY = authStartY

    context.font = `${authFontSize}px sans-serif`
    context.textBaseline = 'middle'

    for (const item of statusItems) {
        if (!item.condition) continue
        const iconImg = await loadImage(item.icon)
        const iconY = currentAuthY - authIconSize / 2
        context.drawImage(iconImg, currentAuthX, iconY, authIconSize, authIconSize)
        context.fillStyle = 'rgba(6, 20, 37, 0.80)'
        context.fillText(item.text, currentAuthX + authIconSize + authIconTextSpacing, currentAuthY)
        currentAuthX += authIconSize + authIconTextSpacing + context.measureText(item.text).width + authItemSpacing
    }

    const passIconImg = await loadImage(passIcon)
    const passIconX = avatarX + avatarSize - authIconSize - 5
    const passIconY = avatarY + avatarSize - authIconSize - 5
    context.drawImage(passIconImg, passIconX, passIconY, authIconSize, authIconSize)

    // 标签、评分、客户、年限区域的绘制
    const tagY = authStartY + authIconSize + tagTopSpacing
    let currentTagY = tagY
    let currentTagX = paddingX

    context.textBaseline = 'middle'
    for (const label of individualLabels) {
        const textWidth = context.measureText(label).width
        if (currentTagX + textWidth > canvasWidth - paddingX) {
            currentTagX = paddingX
            currentTagY += tagHeight + tagSpacing
        }

        // 绘制背景框
        context.fillStyle = '#DDF1FF'
        drawRoundedRect(context, currentTagX, currentTagY, textWidth + tagPaddingX * 2, tagHeight, tagBorderRadius)
        context.fill()

        // 绘制文字（垂直居中）
        context.fillStyle = '#4688B8'
        context.font = `${authFontSize}px sans-serif`
        context.fillText(label, currentTagX + tagPaddingX, currentTagY + tagHeight / 2)
        currentTagX += textWidth + tagPaddingX * 2 + tagSpacing
    }

    // 评分、客户、年限区域
    const infoY = currentTagY + tagHeight + infoTopSpacing
    const infoWidth = canvasWidth - paddingX * 2
    const contentWidth = infoWidth - infoHorizontalPadding * 2
    const itemWidth = (contentWidth - infoItemSpacing * 2) / 3

    context.fillStyle = 'rgba(0, 130, 204, 0.03)'
    drawRoundedRect(context, paddingX, infoY, infoWidth, infoHeight, infoBorderRadius)
    context.fill()

    const infoItems = [
        { value: score, label: '专业评分' },
        { value: clientCount, label: '服务客户' },
        { value: workYear, label: '从业年限' }
    ]

    const itemXs = [
        paddingX + infoHorizontalPadding,
        paddingX + infoHorizontalPadding + itemWidth + infoItemSpacing,
        paddingX + infoHorizontalPadding + (itemWidth + infoItemSpacing) * 2
    ]

    context.textAlign = 'center'
    context.textBaseline = 'middle'

    for (let i = 0; i < infoItems.length; i++) {
        const itemX = itemXs[i]
        const itemCenterX = itemX + itemWidth / 2
        const v = infoItems[i]

        context.font = `bold ${infoValueFontSize}px HONORSansCN-Regular-digitsAndLetters, sans-serif`
        context.fillStyle = '#B89149'
        context.fillText(`${v.value}`, itemCenterX, infoY + infoHeight / 2 - infoValueLabelSpacing)

        context.font = `${infoLabelFontSize}px sans-serif`
        context.fillStyle = '#061225'
        context.fillText(v.label, itemCenterX, infoY + infoHeight / 2 + infoValueLabelSpacing)
    }

    return await canvasRef?.value!.save()
}

defineExpose({
    generateSimpleCard
})
</script>

<template>
    <TheCanvas ref="canvasRef" offscreen />
</template>

<style scoped>
</style>
