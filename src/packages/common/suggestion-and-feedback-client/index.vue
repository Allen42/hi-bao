<script setup lang="ts">
import { reactive, ref, computed } from "vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import StyledLabel from "@/components/StyledLabel/StyledLabel.vue";
import StyledRadioGroup from "@/components/StyledRadio/StyledRadioGroup.vue";
import StyledRadio from "@/components/StyledRadio/StyledRadio.vue";
import StyledCheckboxGroup from "@/components/StyledCheckbox/StyledCheckboxGroup.vue";
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import PopupToast from "@/components/PopupToast/PopupToast.vue";
import MediaChooser from "@/components/MediaChooser/MediaChooser.vue";
import { wrapWithErrorMessage } from "@/components/ErrorMessage";
import { submitSuggestionAndFeedbackV2 } from "@/services/common";

const popupToast = ref<InstanceType<typeof PopupToast>>()

const feedbackTypes = [
    { id: '1', label: '服务体验问题', key: 'service_experience' },
    { id: '2', label: '顾问行为投诉', key: 'advisor_complaints' },
    { id: '3', label: '系统/功能使用问题', key: 'system_issues' },
    { id: '4', label: '评价与建议', key: 'evaluation_suggestions' },
    { id: '5', label: '其他', key: 'other' }
];

const feedbackDetails = {
    service_experience: [
        { id: 'se_1', label: '响应不及时/沟通体验差' },
        { id: 'se_2', label: '咨询过程复杂/找不到入口' },
        { id: 'se_3', label: '售后问题未得到解决' },
        { id: 'se_4', label: '平台客服态度不佳' },
        { id: 'se_5', label: '其他（请说明）' },
    ],
    advisor_complaints: [
        { id: 'ac_1', label: '顾问虚假宣传/夸大收益' },
        { id: 'ac_2', label: '顾问违规代签/代办保单' },
        { id: 'ac_3', label: '顾问态度恶劣/言语冒犯' },
        { id: 'ac_4', label: '顾问售后失联' },
        { id: 'ac_5', label: '顾问泄露隐私/滥用信息' },
        { id: 'ac_6', label: '其他（请说明）' },
    ],
    system_issues: [
        { id: 'si_1', label: '无法登录/页面卡顿' },
        { id: 'si_2', label: '无法提交订单或反馈' },
        { id: 'si_3', label: '评价功能异常' },
        { id: 'si_4', label: '支付或退款问题' },
        { id: 'si_5', label: '推送/提醒异常' },
        { id: 'si_6', label: '其他（请说明）' },
    ],
    evaluation_suggestions: [
        { id: 'es_1', label: '希望优化顾问评价机制' },
        { id: 'es_2', label: '希望平台提供更多保险知识内容' },
        { id: 'es_3', label: '平台视觉/交互体验优化建议' },
        { id: 'es_4', label: '其他（请说明）' },
    ],
    other: [
        { id: 'ot_1', label: '其他（请说明）' }
    ]
};

const resolutionOptions = [
    { id: '希望平台调查处理并反馈结果', label: '希望平台调查处理并反馈结果' },
    { id: '希望顾问致歉或沟通解释', label: '希望顾问致歉或沟通解释' },
    { id: '仅作意见反馈，无需回复', label: '仅作意见反馈，无需回复' }
];

const form = reactive({
    selectedTypeIds: [] as string[],
    selectedDetailIds: [] as string[],
    description: '',
    attachments: [] as string[],
    phone: '',
    contact: '',
    resolutionPreference: '',
    otherDetailText: {} as Record<string, string>,
    otherTypeDescription: '',
});

const currentDetailOptions = computed(() => {
    const selectedKeys = feedbackTypes
        .filter(type => form.selectedTypeIds.includes(type.id) && type.id !== '5')
        .map(type => type.key);
    let options: { id: string; label: string; typeKey: string }[] = [];
    selectedKeys.forEach(key => {
        if (feedbackDetails[key as keyof typeof feedbackDetails]) {
            const details = feedbackDetails[key as keyof typeof feedbackDetails].map(d => ({...d, typeKey: key}));
            options = options.concat(details);
        }
    });
    return options;
});

const currentDetailTypeTitles = computed(() => {
    const selectedKeys = feedbackTypes
        .filter(type => form.selectedTypeIds.includes(type.id) && type.id !== '5')
        .map(type => type.key);
    return selectedKeys.map(key => {
        const type = feedbackTypes.find(t => t.key === key);
        return type ? { key, label: type.label } : null;
    }).filter(Boolean) as { key: string; label: string }[];
});

const hasSelectedOtherType = computed(() => {
    return form.selectedTypeIds.includes('5');
});

const submit = wrapWithErrorMessage(async () => {
    if (form.selectedTypeIds.length === 0) {
        throw new Error('请选择反馈类型');
    }
    if (!form.description.trim()) {
        throw new Error('请输入详细描述');
    }
    if (!form.resolutionPreference) {
        throw new Error('请选择期望的处理方式');
    }

    const masData: { type: string; sec_type: string }[] = [];

    const selectedNonOtherTypeIds = form.selectedTypeIds.filter(id => id !== '5');
    for (const typeId of selectedNonOtherTypeIds) {
        const typeInfo = feedbackTypes.find(t => t.id === typeId);
        if (typeInfo) {
            const typeDetails = feedbackDetails[typeInfo.key as keyof typeof feedbackDetails];
            const selectedTypeDetails = form.selectedDetailIds.filter(detailId => {
                const detail = typeDetails.find(d => d.id === detailId);
                return detail !== undefined;
            });

            if (selectedTypeDetails.length === 0) {
                masData.push({ type: typeInfo.label, sec_type: '未选择具体细项' });
            } else {
                for (const detailId of selectedTypeDetails) {
                    const detailInfo = typeDetails.find(d => d.id === detailId);
                    if (detailInfo) {
                        if (detailInfo.label.includes('其他（请说明）')) {
                            const userText = form.otherDetailText[detailId]?.trim();
                            if (userText) {
                                masData.push({ type: typeInfo.label, sec_type: userText });
                            } else {
                                masData.push({ type: typeInfo.label, sec_type: '未提供具体说明' });
                            }
                        } else {
                            masData.push({ type: typeInfo.label, sec_type: detailInfo.label });
                        }
                    }
                }
            }
        }
    }

    if (hasSelectedOtherType.value) {
        const typeInfo = feedbackTypes.find(t => t.id === '5');
        if (typeInfo) {
            if (form.otherTypeDescription.trim()) {
                masData.push({ type: typeInfo.label, sec_type: form.otherTypeDescription.trim() });
            } else {
                masData.push({ type: typeInfo.label, sec_type: '未提供具体说明' });
            }
        }
    }

    const submitData = {
        msg: masData,
        description: form.description,
        imgs: form.attachments.join(';'),
        contact: form.contact,
        phone: form.phone,
        process_mode: form.resolutionPreference,
    };

    console.log('Submitting feedback:', submitData);

    await submitSuggestionAndFeedbackV2(submitData);
    await popupToast.value?.show({ title: '提交成功！', icon: 'success' });
    await uni.navigateBack();
});
</script>

<template>
    <view class="suggestionAndFeedback">
        <NavigationBar>意见反馈</NavigationBar>
        <scroll-view class="scrollView" scroll-y>
            <view class="container">
                <view class="introTitle">您的每一句反馈，都是我们前进的方向。</view>
                <view class="introSubtitle">欢迎来到苔友汇客户意见与投诉中心，<br>无论是建议、疑问，还是不愉快的体验，<br>请告诉我们，我们在倾听，也在改进。</view>

                <view class="section">
                    <view class="sectionTitle">反馈类型<text class="required-star">*</text></view>
                    <view class="sectionSubtitle">请选择您要反馈的内容类型：</view>
                    <StyledCheckboxGroup v-model="form.selectedTypeIds">
                        <view class="optionsGrid">
                            <StyledLabel v-for="type in feedbackTypes" :key="type.id">
                                <view class="optionItem">
                                    <text class="labelText">{{ type.label }}</text>
                                    <StyledCheckbox :value="type.id" />
                                </view>
                            </StyledLabel>
                        </view>
                    </StyledCheckboxGroup>
                    <view v-if="hasSelectedOtherType">
                        <textarea
                            class="inputTextarea"
                            placeholder="请说明关于“其他”类型的其他情况"
                            v-model="form.otherTypeDescription"
                        />
                    </view>
                </view>

                <view class="section" v-if="currentDetailOptions.length > 0">
                    <view class="sectionTitle">问题分类</view>

                    <view v-for="typeTitle in currentDetailTypeTitles" :key="typeTitle.key">
                        <view class="subSectionTitle">{{ typeTitle.label }}</view>
                        <StyledCheckboxGroup v-model="form.selectedDetailIds">
                            <view class="optionsGrid">
                                <StyledLabel v-for="detail in currentDetailOptions.filter(d => d.typeKey === typeTitle.key)" :key="detail.id">
                                    <view class="optionItem">
                                        <text class="labelText">{{ detail.label }}</text>
                                        <StyledCheckbox :value="detail.id" />
                                    </view>
                                </StyledLabel>
                            </view>
                        </StyledCheckboxGroup>
                        <view v-for="detail in currentDetailOptions.filter(d => d.typeKey === typeTitle.key)" :key="`textarea-${detail.id}`">
                            <textarea
                                v-if="form.selectedDetailIds.includes(detail.id) && detail.label.includes('其他（请说明）')"
                                class="inputTextarea"
                                :placeholder="`请说明其他情况`"
                                v-model="form.otherDetailText[detail.id]"
                            />
                        </view>
                    </view>
                </view>

                <view class="section">
                    <view class="sectionTitle">详细描述<text class="required-star">*</text></view>
                    <view class="sectionSubtitle">请描述您的问题或建议（建议提供时间、顾问昵称或相关截图）：</view>
                    <view class="inputWrapper">
                        <textarea
                            class="inputTextarea"
                            placeholder="请输入详细描述..."
                            v-model="form.description"
                        />
                    </view>
                </view>

                <view class="section">
                    <view class="sectionTitle">上传凭证</view>
                    <view class="sectionSubtitle">可上传截图相关文件（最多3张图片）</view>
                    <MediaChooser
                        v-model="form.attachments"
                        :count="3"
                        label=""
                        :media-type="['image']"
                        style="margin-top: 16rpx;"
                    />
                </view>

                <view class="section">
                    <view class="sectionTitle">联系方式</view>
                    <input
                        class="inputField"
                        placeholder="手机号"
                        v-model="form.phone"
                    />
                    <input
                        class="inputField"
                        placeholder="微信号/邮箱"
                        v-model="form.contact"
                        style="margin-top: 16rpx;"
                    />
                </view>

                <view class="section">
                    <view class="sectionTitle">您期望的处理方式<text class="required-star">*</text></view>
                    <StyledRadioGroup v-model="form.resolutionPreference">
                        <view class="optionsGrid">
                            <StyledLabel v-for="opt in resolutionOptions" :key="opt.id">
                                <view class="optionItem">
                                    <text class="labelText">{{ opt.label }}</text>
                                    <StyledRadio :value="opt.id" />
                                </view>
                            </StyledLabel>
                        </view>
                    </StyledRadioGroup>
                </view>

                <view class="thanks">感谢您的反馈<br>苔友汇致力于让信任被看见<br>您的反馈，是我们不断变好的力量。</view>

                <view class="footer">
                    <StyledButton class="save" size="large" type="primary" block @click="submit">提交反馈</StyledButton>
                </view>
            </view>
        </scroll-view>
        <PopupToast ref="popupToast" />
    </view>
</template>

<style scoped>
.suggestionAndFeedback {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #f6f7fa;
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.container {
    display: flex;
    flex-direction: column;
    padding: 0 24rpx 24rpx;
    box-sizing: border-box;
    row-gap: 24rpx;
}

.introTitle {
    color: rgba(6, 20, 37, 0.8);
    font-size: 32rpx;
    line-height: 48rpx;
    margin-top: 32rpx;
    margin-bottom: 8rpx;
    text-align: left;
    padding: 0 24rpx;
    box-sizing: border-box;
}

.introSubtitle {
    color: rgba(6, 20, 37, 0.6);
    font-size: 28rpx;
    line-height: 40rpx;
    margin-bottom: 24rpx;
    text-align: left;
    padding: 0 24rpx;
    box-sizing: border-box;
}

.section {
    width: 100%;
    border-radius: 20rpx;
    background-color: #ffffff;
    padding: 24rpx;
    box-sizing: border-box;
}

.sectionTitle {
    color: rgba(6, 20, 37, 0.8);
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 16rpx;
    display: flex;
    align-items: center;
}

.required-star {
    color: red;
    margin-left: 4rpx;
}

.subSectionTitle {
    color: rgba(6, 20, 37, 0.8);
    font-size: 28rpx;
    font-weight: bold;
    margin: 16rpx 0 8rpx 0;
    padding-left: 20rpx;
    position: relative;
}

.subSectionTitle::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 8rpx;
    height: 8rpx;
    border-radius: 50%;
    background-color: #06c6d6;
}

.sectionSubtitle {
    color: rgba(6, 20, 37, 0.6);
    font-size: 28rpx;
    line-height: 40rpx;
    margin-bottom: 16rpx;
}

.optionsGrid {
    display: flex;
    flex-direction: column;
    width: 654rpx;
    margin-bottom: 16rpx;
}

.optionItem {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: 96rpx;
    padding: 0 12rpx;
    box-sizing: border-box;
    border-bottom: 1rpx solid #eee;
}

.optionItem:last-child {
    border-bottom: none;
}

.labelText {
    color: rgba(6, 20, 37, 0.8);
    font-size: 28rpx;
    flex: 1;
    word-break: break-word;
    padding-right: 12rpx;
}

.inputWrapper {
    width: 100%;
    box-sizing: border-box;
}

.inputTextarea {
    width: 100%;
    min-height: 160rpx;
    margin-top: 16rpx;
    box-sizing: border-box;
    padding: 24rpx;
    border-radius: 12rpx;
    background: #f8f9fa;
    font-size: 28rpx;
    line-height: 40rpx;
    color: rgba(6, 20, 37, 0.8);
}

.inputTextarea:deep(.textarea-placeholder) {
    color: rgba(6, 26, 37, 0.2);
}

.inputField {
    width: 100%;
    height: 80rpx;
    box-sizing: border-box;
    padding: 0 24rpx;
    border-radius: 12rpx;
    background: #f8f9fa;
    font-size: 28rpx;
    color: rgba(6, 20, 37, 0.8);
}

.thanks {
    color: rgba(6, 20, 37, 0.8);
    font-size: 28rpx;
    line-height: 40rpx;
    text-align: center;
    padding: 16rpx 0;
    box-sizing: border-box;
}

.footer {
    padding: 24rpx 0 max(24rpx, env(safe-area-inset-bottom));
}
</style>