<script setup lang="ts">
import { reactive, ref, computed } from "vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import StyledLabel from "@/components/StyledLabel/StyledLabel.vue";
import StyledRadioGroup from "@/components/StyledRadio/StyledRadioGroup.vue";
import StyledRadio from "@/components/StyledRadio/StyledRadio.vue";
import StyledCheckboxGroup from "@/components/StyledCheckbox/StyledCheckboxGroup.vue";
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import PopupToast from "@/components/PopupToast/PopupToast.vue";
import MediaChooser from "@/components/MediaChooser/MediaChooser.vue"; // 引入上传组件
import { wrapWithErrorMessage } from "@/components/ErrorMessage";
import { submitSuggestionAndFeedbackV2 } from "@/services/common";

const popupToast = ref<InstanceType<typeof PopupToast>>()

const feedbackTypes = [
    { id: '1', label: '系统使用问题', key: 'system_issues' },
    { id: '2', label: '客户来源/匹配问题', key: 'customer_matching' },
    { id: '3', label: '收费与会员权益问题', key: 'billing_membership' },
    { id: '4', label: '客服与平台服务问题', key: 'service_support' },
    { id: '5', label: '投诉或举报（含违规行为）', key: 'complaints_reports' },
    { id: '6', label: '平台改进建议', key: 'platform_suggestions' },
    { id: '7', label: '其他', key: 'other' }
];

const feedbackDetails = {
    system_issues: [
        { id: 'sys_1', label: '登录异常/页面卡顿' },
        { id: 'sys_2', label: '无法更新个人资料或认证信息' },
        { id: 'sys_3', label: '无法查看客户评价/订单记录' },
        { id: 'sys_4', label: '功能操作不流畅（如报价、推送）' },
        { id: 'sys_5', label: '通知推送延迟或未收到' },
        { id: 'sys_6', label: '其他（请说明）' },
    ],
    customer_matching: [
        { id: 'cm_1', label: '客户信息不真实/空号/虚假线索' },
        { id: 'cm_2', label: '匹配客户与意向不符' },
        { id: 'cm_3', label: '客户重复分配' },
        { id: 'cm_4', label: '希望优化客户匹配逻辑' },
        { id: 'cm_5', label: '其他（请说明）' },
    ],
    billing_membership: [
        { id: 'bm_1', label: '支付后未开通对应功能' },
        { id: 'bm_2', label: '会员权益说明与实际不符' },
        { id: 'bm_3', label: '收费标准不透明' },
        { id: 'bm_4', label: '想了解退费/升级规则' },
        { id: 'bm_5', label: '对会员权益内容有建议' },
        { id: 'bm_6', label: '其他（请说明）' },
    ],
    service_support: [
        { id: 'ss_1', label: '平台客服响应慢/沟通不畅' },
        { id: 'ss_2', label: '问题处理结果不满意' },
        { id: 'ss_3', label: '客服态度不佳' },
        { id: 'ss_4', label: '未能得到明确答复' },
        { id: 'ss_5', label: '希望改进代理人支持服务' },
        { id: 'ss_6', label: '其他（请说明）' },
    ],
    complaints_reports: [
        { id: 'cr_1', label: '其他代理人虚假宣传/恶意竞争' },
        { id: 'cr_2', label: '客户恶意投诉/侮辱行为' },
        { id: 'cr_3', label: '数据泄露或信息安全问题' },
        { id: 'cr_4', label: '平台内部操作不公' },
        { id: 'cr_5', label: '其他（请说明）' },
    ],
    platform_suggestions: [
        { id: 'ps_1', label: '希望优化界面/操作流程' },
        { id: 'ps_2', label: '想增加新功能（请具体说明）' },
        { id: 'ps_3', label: '希望平台提供更多展业工具' },
        { id: 'ps_4', label: '想要更多曝光或客户资源支持' },
        { id: 'ps_5', label: '对苔花伴品牌宣传/代理人评价体系的建议' },
        { id: 'ps_6', label: '其他（请说明）' },
    ],
    other: [
        { id: 'ot_1', label: '其他（请说明）' }
    ]
};

const resolutionOptions = [
    { id: '希望平台调查并反馈结果', label: '希望平台调查并反馈结果' },
    { id: '希望沟通协商解决', label: '希望沟通协商解决' },
    { id: '仅作建议反馈，无需回复', label: '仅作建议反馈，无需回复' }
];

const form = reactive({
    selectedTypeIds: [] as string[],
    selectedDetailIds: [] as string[],
    description: '',
    attachments: [] as string[], // 上传的附件
    contact: '',
    phone: '',
    resolutionPreference: '',
    otherDetailText: {} as Record<string, string>,
    otherTypeDescription: '',
});

const currentDetailOptions = computed(() => {
    const selectedKeys = feedbackTypes
        .filter(type => form.selectedTypeIds.includes(type.id) && type.id !== '7')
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
        .filter(type => form.selectedTypeIds.includes(type.id) && type.id !== '7')
        .map(type => type.key);
    return selectedKeys.map(key => {
        const type = feedbackTypes.find(t => t.key === key);
        return type ? { key, label: type.label } : null;
    }).filter(Boolean) as { key: string; label: string }[];
});

const hasSelectedOtherType = computed(() => {
    return form.selectedTypeIds.includes('7');
});

const submit = wrapWithErrorMessage(async () => {
    // 表单验证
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

    const selectedNonOtherTypeIds = form.selectedTypeIds.filter(id => id !== '7');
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
        const typeInfo = feedbackTypes.find(t => t.id === '7'); // '7' 对应 '其他'
        if (typeInfo) {
            // 对于“其他”类型，直接使用 textarea 的内容作为 sec_type，不作为细项处理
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
                <view class="introTitle">我们重视每一位 保险顾问 的声音。</view>
                <view class="introSubtitle">您的反馈，将帮助我们共同打造更高效、公正、温暖的职业平台。</view>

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
                    <view class="sectionTitle">问题细项</view>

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
                    <view class="sectionSubtitle">请描述您的问题或建议：<br>（建议说明时间、场景、涉及账号或截图）</view>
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
                    <view class="sectionSubtitle">可上传图片、聊天记录或其他证据（最多3张）</view>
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
                        placeholder="手机号 / 微信号"
                        v-model="form.phone"
                    />
                    <input
                        class="inputField"
                        placeholder="所属机构或团队"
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

                <view class="thanks">感谢您的反馈<br>苔花伴，链接信任，让优秀发光。<br>每一条反馈， 都是我们共同成长的土壤。</view>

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