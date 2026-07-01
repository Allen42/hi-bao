<script setup lang="ts">
import TheCanvas from "@/components/TheCanvas/TheCanvas.vue";
import {ref} from "vue";
import {
    fetchAgentProfile,
    fetchClientEvaluation,
    fetchTopThreeProducts,
    fetchWechatMiniProgramQRCode,
    fetchPersonalSettingInfo
} from "@/services/agent";
// 注意: 在ios系统上的canvas的绘制渲染不支持svg图像
import defaultAvatar from "./defaultAvatar.png"
import vipIcon from './vipIcon.png'
import VIP1 from './VIP1.png'
import VIP2 from './VIP2.png'
import VIP3 from './VIP3.png'
import logo from './logoNew.png'
import practiceNumberIcon from './practiceNumberIcon.png'
import realNameAuthenticationIcon from './realNameAuthenticationIcon.png'
import companiesIcon from './companiesIcon.png'
import personalizedSignatureIcon from './personalizedSignatureIcon.png'
import individualHonoursBackground from './individualHonoursBackground.png'
import individualHonoursIconBeforeTitle from './individualHonoursIconBeforeTitle.png'
import individualHonoursIconAfterTitle from './individualHonoursIconAfterTitle.png'
import warnIcon from './warn.png'
import passIcon from './pass.png'
import defaultProductImage from './isEmptyPicture.png'
import {AuthenticationAuditStatus} from "@/types/agent/http";

const theCanvas = ref<InstanceType<typeof TheCanvas>>()

const generateBusinessCard = async (options?: { withQRCode?: boolean }) => {
    const {ready, rpxToPx, loadImage} = theCanvas.value!
    const canvas = await ready()
    const agentProfile = await generateAgentProfile()
    const agentIndividualLabel = await generateAgentIndividualLabel()
    const personalizedSignature = await generatePersonalizedSignature()
    const individualHonours = await generateIndividualHonours()
    const clientEvaluation = await generateClientEvaluation()
    const customerImpression = await generateCustomerImpression()
    const topThreeProducts = await generateTopThreeProducts()
    const cardDividerLine = await generateCardDividerLine()
    const shareQRCode = options?.withQRCode ? await generateShareQRCode() : null

    const canvasImages = await Promise.all([
        agentProfile,
        agentIndividualLabel,
        personalizedSignature,
        individualHonours,
        clientEvaluation,
        customerImpression,
        topThreeProducts
    ].map(loadImage))

    const [cardDividerLineImage] = await Promise.all([cardDividerLine].map(loadImage))

    const shareQRCodeImage = options?.withQRCode ? await loadImage(shareQRCode!) : null
    const [width, rowGap, padding, paddingTop, borderRadius] = [686, 16, 24, 64, 20].map(rpxToPx)

    let totalCanvasImageHeight = canvasImages.reduce((previousHeight, {height}) => previousHeight + height, 0)
        + (canvasImages.length - 1) * rowGap

    if (options?.withQRCode && shareQRCodeImage) {
        totalCanvasImageHeight += shareQRCodeImage.height + rowGap
    }

    const height = totalCanvasImageHeight + paddingTop + padding
    Object.assign(canvas, {width, height})

    const context = canvas.getContext('2d')!
    context.clearRect(0, 0, width, height)
    {
        // 绘制渐变背景色 [[
        context.save()
        context.beginPath()
        context.moveTo(borderRadius, 0)
        context.lineTo(width - borderRadius, 0)
        context.arcTo(width, 0, width, borderRadius, borderRadius)
        context.lineTo(width, height - borderRadius)
        context.arcTo(width, height, width - borderRadius, height, borderRadius)
        context.lineTo(borderRadius, height)
        context.arcTo(0, height, 0, height - borderRadius, borderRadius)
        context.lineTo(0, borderRadius)
        context.arcTo(0, 0, borderRadius, 0, borderRadius)
        context.closePath()
        context.clip()

        const gradient = context.createLinearGradient(0, 0, 0, height)
        gradient.addColorStop(0, '#FFF')
        gradient.addColorStop(1, '#EEF9FF')
        context.fillStyle = gradient
        context.fill()
        context.restore()
        // 绘制渐变背景色 ]]
    }

    {
        // 顶部圆角矩形清除 [[
        context.save()
        const [areaWidth, areaHeight, marginTop] = [92, 28, 16].map(rpxToPx)
        const borderRadius = areaHeight / 2
        context.translate((width - areaWidth) / 2, marginTop)
        context.beginPath()

        context.moveTo(borderRadius, 0)
        context.arcTo(areaWidth, 0, areaWidth, areaHeight, borderRadius)
        context.arcTo(areaWidth, areaHeight, 0, areaHeight, borderRadius)
        context.arcTo(0, areaHeight, 0, 0, borderRadius)
        context.arcTo(0, 0, borderRadius, 0, borderRadius)

        context.closePath()
        context.clip()
        context.clearRect(0, 0, areaWidth, areaHeight)

        context.restore()
        // 顶部圆角矩形清除 ]]
    }

    // 绘制内容 [[
    context.save()
    context.translate(padding, paddingTop)
    for (let i = 0; i < canvasImages.length; i++) {
        context.drawImage(canvasImages[i], 0, 0, canvasImages[i].width, canvasImages[i].height)
        context.translate(0, canvasImages[i].height + rowGap)

        if (i === 5) {
            const halfGapPlusHalfDivider = (rowGap / 2) + (cardDividerLineImage.height / 2)
            context.save()
            context.translate(-padding, -halfGapPlusHalfDivider)

            // 左侧半圆清除
            const [radius] = [21].map(rpxToPx)
            context.save()
            context.beginPath()
            context.arc(0, cardDividerLineImage.height * 0.5, radius, 1.5 * Math.PI, 0.5 * Math.PI)
            context.lineTo(0, cardDividerLineImage.height)
            context.lineTo(0, 0)
            context.closePath()
            context.clip()
            context.clearRect(0, 0, radius * 2, cardDividerLineImage.height)
            context.restore()

            // 右侧半圆清除
            context.save()
            context.beginPath()
            context.arc(width, cardDividerLineImage.height * 0.5, radius, 1.5 * Math.PI, 0.5 * Math.PI, true)
            context.lineTo(width, cardDividerLineImage.height)
            context.lineTo(width, 0)
            context.closePath()
            context.clip()
            context.clearRect(width - radius, 0, radius, cardDividerLineImage.height)
            context.restore()

            // 画分割虚线
            context.drawImage(cardDividerLineImage, 0, 0, cardDividerLineImage.width, cardDividerLineImage.height)
            context.restore()
        }
    }
    if (options?.withQRCode && shareQRCodeImage) {
        context.translate(-padding, 0)
        context.save()
        context.translate(0, padding)
        context.drawImage(shareQRCodeImage, 0, 0, shareQRCodeImage.width, shareQRCodeImage.height)
        context.restore()
        context.translate(0, shareQRCodeImage.height + rowGap)
    }
    // 绘制内容 ]]

    return theCanvas.value!.save();
}

const generateAgentProfile = async () => {
    const {avatar, realName, practiceNumber, isAlreadyRealNameAuthentication, subordinateCompany, isVIP, userType} = await fetchAgentProfile()
    const { auditStatus } = await fetchPersonalSettingInfo()
    const avatarUrl = Boolean(avatar) ? avatar : defaultAvatar
    const {ready, rpxToPx, loadImage} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!

    const [width, height] = [638, 129].map(rpxToPx)
    Object.assign(canvas, { width, height })
    const [
        avatarImage, vipImage, practiceNumberImage, realNameAuthenticationImage, companiesImage, warnImage, passImage,
        vip1Image, vip2Image, vip3Image
    ] = await Promise.all([
        avatarUrl, vipIcon, practiceNumberIcon, realNameAuthenticationIcon, companiesIcon, warnIcon, passIcon,
        VIP1, VIP2, VIP3
    ].map(loadImage))

    context.save()

    {
        // 绘制头像 [[
        const [radius, borderWidth, marginTop] = [62, 6, 2.5].map(rpxToPx)

        context.save()
        context.translate(0, marginTop)
        context.beginPath()
        context.arc(radius, radius, radius, 0, Math.PI * 2)
        context.closePath()
        context.clip()
        context.drawImage(avatarImage, 0, 0, radius * 2, radius * 2)
        context.restore()

        context.save()
        context.beginPath()
        context.arc(radius, radius, radius + (borderWidth / 2), 0, Math.PI * 2)
        context.lineWidth = borderWidth
        context.strokeStyle = '#fff'
        context.stroke()
        context.restore()

        if (auditStatus === AuthenticationAuditStatus.Approved) {
            const iconSize = rpxToPx(28)
            const centerX = radius
            const centerY = radius

            const offset = radius * Math.SQRT1_2
            const iconX = centerX + offset - iconSize / 2
            const iconY = centerY + offset - iconSize / 2
            context.drawImage(passImage, iconX, iconY, iconSize, iconSize)
        }

        context.translate(radius * 2, 0)
        // 绘制头像 ]]
    }

    {
        const [rowGap] = [4].map(rpxToPx)

        {
            const [marginLeft, fontSize, lineHeight, columnGap, iconWidth, iconHeight] = [16, 40, 54, 8, 35, 45].map(rpxToPx)

            context.translate(marginLeft, 0)

            // 绘制姓名 [[
            context.save()
            context.font = `${fontSize}px sans-serif`
            context.fillStyle = '#061225'
            context.textAlign = 'left'
            context.textBaseline = 'top'
            context.fillText(realName, 0, (lineHeight - fontSize) / 2)
            // 绘制姓名 ]]

            // 绘制会员图标 [[
            if(isVIP) {
                const textWidth = context.measureText(realName).width
                context.translate(textWidth + columnGap, 0)
                let currentVipImage = vipImage
                if (userType === 1) currentVipImage = vip1Image
                else if (userType === 2) currentVipImage = vip2Image
                else if (userType === 3) currentVipImage = vip3Image
                context.drawImage(currentVipImage, 0, (lineHeight - iconHeight) / 2, iconWidth, iconHeight)
            }
            // 绘制会员图标 ]]

            context.restore()

            context.translate(0, lineHeight)
        }

        context.translate(0, rowGap)

        {
            // 绘制执业编号 [[
            if(practiceNumber) {
              const [fontSize, lineHeight, columnGap, iconSize] = [20, 32, 4, 28].map(rpxToPx)
              context.save()
              context.drawImage(practiceNumberImage, 0, (lineHeight - iconSize) / 2, iconSize, iconSize)

              context.translate(columnGap + iconSize, 0)
              context.font = `${fontSize}px sans-serif`
              context.fillStyle = 'rgba(6, 24, 37, 0.40)'
              context.textAlign = 'left'
              context.textBaseline = 'top'
              context.fillText(`执业编号：${practiceNumber}`, 0, (lineHeight - fontSize) / 2)

              context.restore()

              context.translate(0, lineHeight)
            }
            // 绘制执业编号 ]]
        }

        context.translate(0, rowGap)

        {
            // 绘制实名信息 [[
            const [fontSize, lineHeight, columnGap, iconSize, marginRight] = [24, 36, 24, 28, 4].map(rpxToPx)
            context.save()

            context.font = `${fontSize}px sans-serif`
            context.fillStyle = 'rgba(6, 20, 37, 0.80)'
            context.textAlign = 'left'
            context.textBaseline = 'top'

            const realNameAuthenticationText = isAlreadyRealNameAuthentication ? '已实名' : '未实名'
            const realNameAuthenticationImageUrl = isAlreadyRealNameAuthentication ? realNameAuthenticationImage : warnImage
            context.drawImage(realNameAuthenticationImageUrl, 0, (lineHeight - iconSize) / 2, iconSize, iconSize)
            context.fillText(realNameAuthenticationText, iconSize + marginRight, (lineHeight - fontSize) / 2)
            // 绘制实名信息 ]]

            // 绘制专业认证状态 [[
            const authenticationAuditStatusText = auditStatus !== AuthenticationAuditStatus.ReviewedPendingSupplements
            && auditStatus !== AuthenticationAuditStatus.Approved ? '未专业认证' : '已专业认证'
            const authenticationAuditStatusImageUrl =  auditStatus !== AuthenticationAuditStatus.ReviewedPendingSupplements
            && auditStatus !== AuthenticationAuditStatus.Approved ? warnImage : passImage
            if(authenticationAuditStatusText == '未专业认证') {
                const textWidth = context.measureText(realNameAuthenticationText).width
                context.translate(iconSize + textWidth + columnGap, 0)
                context.drawImage(authenticationAuditStatusImageUrl, 0, (lineHeight - iconSize) / 2, iconSize, iconSize)
                context.fillText(authenticationAuditStatusText, iconSize + marginRight, (lineHeight - fontSize) / 2)
            }
            // 绘制专业认证状态 ]]

            // 绘制公司信息 [[
            if(authenticationAuditStatusText === '已专业认证') {
                const authenticationTextWidth = context.measureText(realNameAuthenticationText).width
                context.translate(iconSize + authenticationTextWidth + columnGap, 0)
                context.drawImage(companiesImage, 0, (lineHeight - iconSize) / 2, iconSize, iconSize)
                context.fillText(subordinateCompany, iconSize + marginRight, (lineHeight - fontSize) / 2)
            }
            // 绘制公司信息 ]]

            context.restore()
        }
    }

    context.restore()

    return canvas.toDataURL()
}


const generateAgentIndividualLabel = async () => {
    const {individualLabels} = await fetchAgentProfile()

    const {ready, rpxToPx} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!
    const [width, fontSize, lineHeight, borderRadius, paddingX, tagColumnGap, rowGap] = [638, 24, 36, 12, 12, 8, 8].map(rpxToPx)
    const lineCount = Math.ceil(individualLabels.join('   ').length / Math.floor(width / fontSize))
    const height = lineCount === 0 ? lineHeight : lineHeight * lineCount + rowGap * (lineCount - 1)
    Object.assign(canvas, {width, height})

    context.save()
    // 绘制个人标签标题文本 [[
    context.font = `${fontSize}px sans-serif`
    context.fillStyle = 'rgba(6, 20, 37, 0.80)'
    context.textAlign = 'left'
    context.textBaseline = 'top'
    context.fillText('#个人标签', 0, (lineHeight - fontSize) / 2)
    const titleWidth = context.measureText('#个人标签').width + rpxToPx(16)
    context.translate(titleWidth, 0)
    let textAreaWidth = width - titleWidth
    let currentX = 0
    // 绘制个人标签标题文本 ]]

    // 绘制个人标签 [[
    if(individualLabels.length > 0) {
      for (let i = 0; i < individualLabels.length; i++) {
        const tagWidth = context.measureText(individualLabels[i]).width + paddingX * 2

        if(textAreaWidth - currentX < tagWidth) {
          context.translate(0, rowGap + lineHeight)
          currentX = 0
        }
        context.save()
        context.translate(currentX, 0)
        context.beginPath()
        context.moveTo(borderRadius + currentX, 0)
        context.arcTo(tagWidth, 0, tagWidth, lineHeight, borderRadius)
        context.arcTo(tagWidth, lineHeight, 0, lineHeight, borderRadius)
        context.arcTo(0, lineHeight, 0, 0, borderRadius)
        context.arcTo(0, 0, tagWidth, 0, borderRadius)
        context.fillStyle = '#DDF1FF'
        context.fill()
        context.restore()
        context.closePath()

        context.font = `${fontSize}px sans-serif`
        context.textBaseline = 'middle'
        context.fillStyle = '#4688B8'
        context.fillText(individualLabels[i], currentX + paddingX, lineHeight * .5)
        currentX += (tagColumnGap + tagWidth)
      }
    } else {
      context.font = `${fontSize}px sans-serif`
      context.fillStyle = 'rgba(6, 24, 37, 0.40)'
      context.textBaseline = 'top'
      context.fillText('暂无', 0, (lineHeight - fontSize) / 2)
    }

    // 绘制个人标签 ]]
    context.restore()

    return canvas.toDataURL()
}

const generatePersonalizedSignature = async () => {
    const {personalizedSignature} = await fetchAgentProfile()
    const {ready, rpxToPx, loadImage} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!
    const personalizedSignatureImage = await loadImage(personalizedSignatureIcon)
    const [width, maxHeight, paddingLeft, paddingRight, paddingY, borderRadius, minHeight] = [638, 148, 36, 20, 20, 24, 76].map(rpxToPx)
    const backgroundHeight = personalizedSignature ? maxHeight : minHeight
    Object.assign(canvas, {width, height: backgroundHeight})
    const textAreaWidth = width - paddingLeft - paddingRight

    context.save()

    {
        // 绘制圆角背景 [[

        context.save()
        context.beginPath()
        context.moveTo(borderRadius, 0)
        context.arcTo(width, 0, width, backgroundHeight, borderRadius)
        context.arcTo(width, backgroundHeight, 0, backgroundHeight, borderRadius)
        context.arcTo(0, backgroundHeight, 0, 0, borderRadius)
        context.arcTo(0, 0, width, 0, borderRadius)
        context.closePath()
        context.fillStyle = 'rgba(0, 130, 204, 0.03)'
        context.fill()
        context.restore()
        // 绘制圆角背景 ]]
    }

    {
        // 绘制个人介绍左上角图标 [[
        const [marginLeft, marginTop, width, height] = [6, 16, 24, 18].map(rpxToPx)
        context.save()
        context.translate(marginLeft, marginTop)

        context.drawImage(personalizedSignatureImage, 0, 0, width, height)
        context.restore()
        // 绘制个人介绍左上角图标 ]]
    }

    {
        // 绘制个人介绍 [[
        const [fontSize, lineHeight, textPaddingX] = [24, 36, 24].map(rpxToPx)
        context.save()

        const personalizedSignatureText = personalizedSignature ? personalizedSignature : '暂无个人简介'

        if (personalizedSignature) {
          // 有个人简介时左对齐多行显示
          context.translate(textPaddingX, paddingY)
          context.font = `${fontSize}px sans-serif`
          context.fillStyle = 'rgba(6, 20, 37, 0.80)'
          context.textAlign = 'left'
          context.textBaseline = 'top'

          const words = personalizedSignatureText.split('')
          let currentLine = ''
          let lines = 1

          words.forEach((char) => {
            const metrics = context.measureText(currentLine + char)
            if (metrics.width > textAreaWidth && currentLine !== '') {
              context.fillText(currentLine, 0, (lineHeight - fontSize) / 2)
              currentLine = char
              context.translate(0, lineHeight)
              lines += 1
            } else {
              currentLine = currentLine + char
            }
          })

          if (currentLine) {
            context.fillText(currentLine, 0, (lineHeight - fontSize) / 2)
          }

          const currentCanvasImage = context.getImageData(0, 0, canvas.width, canvas.height)
          Object.assign(canvas, {height: lines * lineHeight + paddingY * 2})
          context.putImageData(currentCanvasImage, 0, 0)
        } else {
          // 没有个人简介时靠左并垂直居中
          context.font = `${fontSize}px sans-serif`
          context.fillStyle = 'rgba(6, 24, 37, 0.40)'
          context.textAlign = 'left'
          context.textBaseline = 'middle'
          context.fillText(personalizedSignatureText, textPaddingX, backgroundHeight / 2)
        }

        // 绘制个人介绍左上角图标 ]]

        context.restore()
    }

    context.restore()

    return canvas.toDataURL()
}

const generateIndividualHonours = async () => {
    const {individualHonours} = await fetchAgentProfile()
    const isEmpty = !individualHonours || individualHonours.length === 0
    const {ready, rpxToPx, loadImage} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!
    const [width, height, borderRadius, padding, rowGap] = [638, 244, 20, 24, 16].map(rpxToPx)
    Object.assign(canvas, {width, height})
    const [
        individualHonoursBackgroundImage,
        individualHonoursIconBeforeTitleImage,
        individualHonoursIconAfterTitleImage
    ] = await Promise.all([
        individualHonoursBackground,
        individualHonoursIconBeforeTitle,
        individualHonoursIconAfterTitle
    ].map(loadImage))

    context.save()

    {
        // 绘制背景 [[
        context.save()
        context.beginPath()
        context.moveTo(borderRadius, 0)
        context.arcTo(width, 0, width, height, borderRadius)
        context.arcTo(width, height, 0, height, borderRadius)
        context.arcTo(0, height, 0, 0, borderRadius)
        context.arcTo(0, 0, width, 0, borderRadius)
        context.closePath()
        context.clip()
        context.drawImage(individualHonoursBackgroundImage, 0, 0, width, height)
        context.restore()
        // 绘制背景 ]]
    }

    context.translate(padding, padding)

    {
        // 绘制标题 [[
        const [iconWidth, iconHeight, columnGap, fontSize, lineHeight] = [17, 25, 4, 32, 48].map(rpxToPx)
        context.save()
        context.drawImage(individualHonoursIconBeforeTitleImage, 0, (lineHeight - iconHeight) / 2, iconWidth, iconHeight)

        context.translate(iconWidth + columnGap, 0)
        context.font = `bold ${fontSize}px sans-serif`
        context.fillStyle = '#B89149'
        context.textAlign = 'left'
        context.textBaseline = 'top'
        context.fillText('荣誉', 0,(lineHeight - fontSize) / 2)

        context.translate(context.measureText('荣誉').width + columnGap, 0)
        context.drawImage(individualHonoursIconAfterTitleImage, 0, (lineHeight - iconHeight) / 2, iconWidth, iconHeight)
        context.restore()
        // 绘制标题 ]]
        context.translate(0, lineHeight + rowGap)
    }

    {
        // 绘制荣誉内容 [[
        const [fontSize, lineHeight, columnGap, rowGap] = [24, 36, 12, 12].map(rpxToPx)
        context.save()

        if(isEmpty) {
          // 绘制暂无荣誉 [[
          const [fontSize] = [24].map(rpxToPx)
          context.save()
          context.font = `${fontSize}px sans-serif`
          context.fillStyle = 'rgba(6, 24, 37, 0.40)'
          context.textAlign = 'left'
          context.textBaseline = 'top'
          context.fillText('暂无荣誉', 0, 0)
          context.restore()
          // 绘制暂无荣誉 ]]
        } else {
          for(let i = 0; i < individualHonours.length; i++) {
            context.save()
            context.font = `bold ${fontSize}px HONORSansCN-Regular-digitsAndLetters, sans-serif`
            context.fillStyle = 'rgba(184, 145, 73, 0.6)'
            context.textAlign = 'left'
            context.textBaseline = 'top'
            context.fillText(individualHonours[i].serialNumber, 0, (lineHeight - fontSize) / 2)
            const serialNumberWidth = context.measureText(individualHonours[i].serialNumber).width

            context.translate(serialNumberWidth + columnGap, 0)
            context.font = `${fontSize}px sans-serif`
            context.fillStyle = 'rgba(6, 20, 37, 0.80)'
            context.fillText(individualHonours[i].individualHonour, 0, (lineHeight - fontSize) / 2)
            context.restore()
            context.translate(0, lineHeight + rowGap)
          }
        }


        context.restore()
        // 绘制荣誉内容 ]]
    }

    context.restore()

    return canvas.toDataURL()
}

const generateClientEvaluation = async () => {
    const {professionalScoreBeforeTheDecimalPoint, professionalScoreAfterTheDecimalPoint, clientCountText, workYear} = await fetchClientEvaluation()
    const {ready, rpxToPx} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!
    const [
        width, height, paddingX, paddingY, elementWidth, rowGap, labelFontSize, labelLineHeight, valueFontSize, valueLineHeight, borderRadius
    ] = [
        638, 145, 48, 24, 124, 8, 24, 36, 40, 53, 20
    ].map(rpxToPx)
    Object.assign(canvas, { width, height })
    const textAreaWidth = width - paddingX * 2
    const columnGap = (textAreaWidth - elementWidth * 3) / 2

    context.save()

    {
        // 绘制背景圆角 [[
        context.save()
        context.beginPath()
        context.moveTo(borderRadius, 0)
        context.arcTo(width, 0, width, height, borderRadius)
        context.arcTo(width, height, 0, height, borderRadius)
        context.arcTo(0, height, 0, 0, borderRadius)
        context.arcTo(0, 0, width, 0, borderRadius)
        context.closePath()
        context.fillStyle = 'rgba(0, 130, 204, 0.03)'
        context.fill()
        context.restore()
        // 绘制背景圆角 ]]
    }

    context.translate(paddingX, paddingY)

    {
        // 绘制专业评分 [[
        context.save()

        // 统一使用相同的字体大小
        const professionalScoreText = `${professionalScoreBeforeTheDecimalPoint}.${professionalScoreAfterTheDecimalPoint}`

        context.font = `bold ${valueFontSize}px HONORSansCN-Regular-digitsAndLetters, sans-serif`
        context.fillStyle = '#B89149'
        context.textAlign = 'center'
        context.textBaseline = 'middle'

        context.fillText(professionalScoreText, elementWidth / 2, valueLineHeight / 2)

        context.translate(0, valueLineHeight + rowGap)

        // 去除箭头图标，只显示文字
        context.font = `${labelFontSize}px sans-serif`
        context.fillStyle = 'rgba(6, 20, 37, 0.80)'
        context.textAlign = 'center'
        context.textBaseline = 'middle'

        const labelText = '专业评分'
        context.fillText(labelText, elementWidth / 2, labelLineHeight / 2)

        context.restore()
        // 绘制专业评分 ]]
    }

    context.translate(columnGap + elementWidth, 0)

    {
        // 绘制服务客户 [[
        context.save()

        context.font = `bold ${valueFontSize}px HONORSansCN-Regular-digitsAndLetters, sans-serif`
        context.fillStyle = '#B89149'
        context.textAlign = 'left'
        context.textBaseline = 'top'
        const valueWidth = context.measureText(clientCountText).width
        context.fillText(clientCountText, (elementWidth - valueWidth) / 2, (valueLineHeight - valueFontSize) / 2)

        context.translate(0, rowGap + valueLineHeight)
        context.font = `${labelFontSize}px sans-serif`
        context.fillStyle = 'rgba(6, 20, 37, 0.80)'
        const labelWidth = context.measureText('服务客户').width
        context.fillText('服务客户', (elementWidth - labelWidth) / 2, (labelLineHeight - labelFontSize) / 2)

        context.restore()
        // 绘制服务客户 ]]
    }

    context.translate(columnGap + elementWidth, 0)

    {
        // 绘制从业年限 [[
        context.save()

        context.font = `bold ${valueFontSize}px HONORSansCN-Regular-digitsAndLetters, sans-serif`
        context.fillStyle = '#B89149'
        context.textAlign = 'left'
        context.textBaseline = 'top'
        const valueWidth = context.measureText(String(workYear)).width
        context.fillText(String(workYear), (elementWidth - valueWidth) / 2, (valueLineHeight - valueFontSize) / 2)

        context.translate(0, rowGap + valueLineHeight)
        context.font = `${labelFontSize}px sans-serif`
        context.fillStyle = 'rgba(6, 20, 37, 0.80)'
        const labelWidth = context.measureText('从业年限').width
        context.fillText('从业年限', (elementWidth - labelWidth) / 2, (labelLineHeight - labelFontSize) / 2)

        context.restore()
        // 绘制从业年限 ]]
    }

    context.restore()

    return canvas.toDataURL()
}

const generateCustomerImpression = async () => {
    const {impressions, clientCountText} = await fetchClientEvaluation()
    const {ready, rpxToPx} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!
    const [width, height, padding, rowGap] = [638, 216, 24, 20].map(rpxToPx)
    Object.assign(canvas, { width, height })
    context.save()
    // 绘制"印象"外框 [[
    {
        const [width, height, borderRadius] = [638, 216, 20].map(rpxToPx)
        context.save()
        context.beginPath()
        context.moveTo(borderRadius, 0)
        context.arcTo(width, 0, width, height, borderRadius)
        context.arcTo(width, height, 0, height, borderRadius)
        context.arcTo(0, height, 0, 0, borderRadius)
        context.arcTo(0, 0, width, 0, borderRadius)
        context.fillStyle = 'rgba(0, 130, 204, 0.03)'
        context.fill()
        context.closePath()
        context.restore()
    }
    // 绘制"印象"外框 ]]
    context.translate(padding, padding)
    {
        // 绘制header首行 [[
        {
            // 绘制"印象" 标题 [[
            const [titleFontSize, titleLineHeight] = [32, 48].map(rpxToPx)
            context.save()
            context.font = `bold ${titleFontSize}px sans-serif`
            context.textAlign = 'left'
            context.textBaseline = 'top'
            context.fillStyle = 'rgba(6, 20, 37, 0.80)'
            context.fillText('印象', 0, (titleLineHeight - titleFontSize) * .5)
            context.restore()
            // 绘制"印象" 标题 ]]
            // 绘制"用户点评" [[
            {
                const [fontSize, lineHeight] = [24, 36].map(rpxToPx)
                context.save()
                context.font = `${fontSize}px sans-serif`
                context.textAlign = 'right'
                context.textBaseline = 'top'
                context.fillStyle = 'rgba(6, 24, 37, 0.40)'
                context.fillText(`${clientCountText}用户点评`, width - padding * 2, (lineHeight - fontSize) * .5)
                context.restore()
            }
            // 绘制"用户点评" ]]
            context.translate(0, titleLineHeight)
        }
        // 绘制header首行 ]]
    }
    context.translate(0, rowGap)
    // 绘制"用户印象Tag" [[
    {
        const [height, paddingX, padding, columnGap, borderRadius, fontSize] = [
            44, 16, 24, 12, 22, 24
        ].map(rpxToPx)
        context.save()
        const lineWidth = width - padding * 2
        let drawWidth = 0
        for (let i = 0; i < impressions.length; i++) {
            context.font = `${fontSize}px sans-serif`
            const {width: textWidth} = context.measureText(impressions[i].impressionDescription + impressions[i].impressionAgreeCount)
            const tagWidth = textWidth + paddingX * 2
            if(lineWidth - drawWidth < tagWidth) {
                context.restore()
                context.translate(0, columnGap + height)
                drawWidth = 0
            }
            context.beginPath()
            context.moveTo(borderRadius, 0)
            context.arcTo(tagWidth, 0, tagWidth, height, borderRadius)
            context.arcTo(tagWidth, height, 0, height, borderRadius)
            context.arcTo(0, height, 0, 0, borderRadius)
            context.arcTo(0, 0, tagWidth, 0, borderRadius)
            context.fillStyle = 'rgba(157, 185, 201, 0.10)'
            context.fill()
            context.closePath()
            context.font = `${fontSize}px sans-serif`
            context.textBaseline = 'middle'
            context.fillStyle = 'rgba(6, 24, 37, 0.40)'
            context.fillText(impressions[i].impressionDescription, paddingX, height * .5)
            context.font = `${fontSize}px HONORSansCN-Regular-digitsAndLetters, sans-serif`
            context.fillStyle = 'rgba(6, 20, 37, 0.80)'
            context.fillText(impressions[i].impressionAgreeCount, context.measureText(impressions[i].impressionDescription).width + paddingX, height * .5)
            drawWidth += (columnGap + tagWidth)
            context.translate(columnGap + tagWidth, 0)
        }
        context.restore()
    }
    // 绘制"用户印象Tag" ]]
    context.restore()
    return canvas.toDataURL()
}

const generateTopThreeProducts = async () => {
    const recommendProduct = await fetchTopThreeProducts()
    const isEmpty = !recommendProduct || recommendProduct.length === 0
    const {ready, rpxToPx, loadImage} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!
    const [width, height, padding] = [638, 264, 24].map(rpxToPx)
    Object.assign(canvas, { width, height })
    context.save()
    // 绘制"前三名产品"外框 [[
    {
        const [width, height, borderRadius] = [638, 264, 20].map(rpxToPx)
        context.save()
        context.beginPath()
        context.moveTo(borderRadius, 0)
        context.arcTo(width, 0, width, height, borderRadius)
        context.arcTo(width, height, 0, height, borderRadius)
        context.arcTo(0, height, 0, 0, borderRadius)
        context.arcTo(0, 0, width, 0, borderRadius)
        context.fillStyle = 'rgba(0, 130, 204, 0.03)'
        context.fill()
        context.closePath()
        context.restore()
    }
    // 绘制"前三名产品"外框 ]]
    if(isEmpty) {
      // 绘制暂无产品 [[
      const [fontSize] = [24].map(rpxToPx)
      context.save()
      context.font = `${fontSize}px sans-serif`
      context.fillStyle = 'rgba(6, 24, 37, 0.40)'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText('还没有任何产品', width / 2, height / 2)
      context.restore()
      // 绘制暂无产品 ]]
    } else {
      context.translate(padding, padding)
      // 绘制"产品" [[
      const [width, columnGap] = [171, 12].map(rpxToPx)
      context.save()
      {
        const [imageWidth, imageHeight, padding, borderRadius, rowGap] = [128, 128, 21, 12, 16].map(rpxToPx)
        context.save()
        for(let i = 0; i < recommendProduct.length; i++) {
          // 绘制"产品封面" [[
          const productImageUrl = recommendProduct[i].productImage || defaultProductImage
          const productImage = await loadImage(productImageUrl)
          context.save()
          context.translate(padding, 0)
          context.beginPath()
          context.moveTo(borderRadius, 0)
          context.arcTo(imageWidth, 0, imageWidth, imageHeight, borderRadius)
          context.arcTo(imageWidth, imageHeight, 0, imageHeight, borderRadius)
          context.arcTo(0, imageHeight, 0, 0, borderRadius)
          context.arcTo(0, 0, imageWidth, 0, borderRadius)
          context.closePath()
          context.clip()
          context.drawImage(productImage, 0, 0, imageWidth, imageHeight)
          context.restore()
          context.save()
          context.translate(0, imageHeight + rowGap)
          // 绘制"产品封面" ]]
          // 绘制"产品标题" [[
          const [fontSize, lineHeight] = [24, 36].map(rpxToPx)
          const productName = recommendProduct[i].productName
          context.font = `${fontSize}px sans-serif`
          context.textAlign = 'center'
          context.textBaseline = 'top'
          context.fillStyle = 'rgba(6, 20, 37, 0.80)'
          const multilineText = ((totalText: string) => {
            const lineCount = 2
            const result:string[] = []
            let remaining = totalText
            const divisionByWidth = (text: string) => {
              const lineWrapIndex = text.split('').findIndex((_, index) => {
                return context.measureText(productName.substring(0, index + 1)).width >= width
              })
              const lineText = lineWrapIndex === -1 ? text : text.substring(0, lineWrapIndex)
              return { lineText, remaining: text.substring(text.indexOf(lineText) + lineText.length)}
            }
            while (result.length < lineCount){
              const division = divisionByWidth(remaining)
              const isExceeded = division.remaining.length > 0 && result.length === lineCount - 1
              const lineText = isExceeded ? division.lineText.slice(0, -2) + '...' : division.lineText
              result.push(lineText)
              remaining = division.remaining
            }
            return result
          })(productName)
          for(let k = 0; k < multilineText.length; k++){
            context.fillText(multilineText[k], width * 0.5, (lineHeight - fontSize) * .5 + lineHeight * k)
          }
          context.restore()
          // 绘制"产品标题" ]]
          context.translate(width + columnGap, 0)
        }
      }
    }

    // 绘制"产品" ]]
    context.restore()
    return canvas.toDataURL()
}

const generateCardDividerLine = async () => {
    const {ready, rpxToPx} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!
    const [width, height] = [686, 48].map(rpxToPx)
    Object.assign(canvas, { width, height })
    context.save()
    // 绘制虚线 [[
    {
        const [lineDash, lineWidth] = [15, 1].map(rpxToPx)
        context.translate(0, height * .5)
        context.setLineDash([lineDash, lineDash])
        context.beginPath()
        context.moveTo(0, 0)
        context.lineTo(width, 0)
        context.strokeStyle = 'rgba(6, 26, 37, 0.12)'
        context.lineWidth = lineWidth
        context.stroke()
        context.restore()
    }
    // 绘制虚线 ]]

    context.restore()
    return canvas.toDataURL()
}

const generateShareQRCode = async () => {
    const wechatMiniProgramQRCode = await fetchWechatMiniProgramQRCode({path: `packages/client-side/session/contact-information/index`, platformType: 2})
    const {ready, rpxToPx, loadImage} = theCanvas.value!
    const canvas = await ready()
    const context = canvas.getContext('2d')!
    const [width, height, padding] = [686, 178, 24].map(rpxToPx)
    Object.assign(canvas, { width, height })
    const [logoImage] = await Promise.all([logo].map(loadImage))
    context.save()

    context.save()
    context.fillStyle = '#FFFFFF'
    context.fillRect(0, 0, width, height)
    context.restore()

    const logoImageSize = rpxToPx(48)
    const rowGap = rpxToPx(8)
    const textLineHeight = rpxToPx(24)
    const totalContentHeight = logoImageSize + rowGap + textLineHeight
    const startY = (height - totalContentHeight) / 2

    context.translate(padding, startY)

    {
        const [rowGap] = [16].map(rpxToPx)
        context.save()

        {
            context.save()
            // 绘制LOGO
            context.drawImage(logoImage, 0, 0, logoImageSize, logoImageSize)

            const [fontSize] = [40].map(rpxToPx)
            context.font = `bold ${fontSize}px sans-serif`
            context.textAlign = 'left'
            context.textBaseline = 'middle'
            context.fillStyle = 'rgba(6, 20, 37, 0.80)'
            context.fillText('小苔花', logoImageSize + rowGap, logoImageSize / 2)
            context.restore()
        }

        context.translate(0, logoImageSize + rowGap / 2)
        {
            const [fontSize] = [24].map(rpxToPx)
            context.save()
            context.font = `${fontSize}px sans-serif`
            context.textAlign = 'left'
            context.textBaseline = 'top'
            context.fillStyle = 'rgba(6, 20, 37, 0.80)'
            context.fillText('不是你在找客户，是客户在找你', 0, 0)
            context.restore()
        }

        context.restore()

        try {
            const wechatMiniProgramQRCodeImage = await loadImage(wechatMiniProgramQRCode)
            if(wechatMiniProgramQRCodeImage) {
                const [imageSize] = [120].map(rpxToPx)
                context.save()
                const qrCodeY = (totalContentHeight - imageSize) / 2
                context.translate(width - padding * 2 - imageSize, qrCodeY)
                context.drawImage(wechatMiniProgramQRCodeImage, 0, 0, imageSize, imageSize)
                context.restore()
            }
        } catch (_){}
    }

    context.restore()
    return canvas.toDataURL()
}

defineExpose({generateBusinessCard})
</script>

<template>
    <TheCanvas ref="theCanvas" offscreen/>
</template>

<style scoped>

</style>
