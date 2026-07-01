<script setup lang="ts">
import {computed, onMounted, reactive} from "vue";
import CustomerInformationSummary from "@/components/AgentSide/CustomerInformationSummary/CustomerInformationSummary.vue";
import {fetchCustomerDetail, updateCustomerInformation} from "@/services/agent";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import TextInput from "@/components/TextInput/TextInput.vue";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import NormalPicker from "@/components/NormalPicker/NormalPicker.vue";
import DatePicker from "@/components/DatePicker/DatePicker.vue";

const customer = reactive<Partial<Awaited<ReturnType<typeof fetchCustomerDetail>>>>({})

const props = defineProps<{
    customerId: string | null
}>()

const customerInformation = reactive<Parameters<typeof updateCustomerInformation>[1]>({})

const genders = ['男', '女']
const indexOfGender = computed({
    get: () => customerInformation.gender ? genders.indexOf(customerInformation.gender) : -1,
    set: (index) => customerInformation.gender = genders[index] as typeof customerInformation.gender
})

const isChanged = computed(() => {
    return Object.entries(customerInformation).some(([key, value]) => customer[key as keyof typeof customerInformation] !== value)
})

const save = wrapWithErrorMessage(async () => {
    await wrapWithLoadingPrompt(async () => {
        if (!props.customerId) throw new Error(`缺少客户ID。客户ID=${props.customerId}`)
        await updateCustomerInformation(props.customerId, customerInformation)
        await loadData()
    })()
    await uni.showToast({title: '保存成功'})
})

const loadData = async () => {
    if (!props.customerId) throw new Error(`缺少客户ID。客户ID=${props.customerId}`)
    Object.assign(customerInformation, Object.assign(customer, await fetchCustomerDetail(props.customerId)))
}

onMounted(wrapWithErrorMessage(loadData))
</script>

<template>
    <view class="customerInformationDetails">
        <scroll-view class="scrollView" scroll-y>
            <view class="main">
                <CustomerInformationSummary class="customerInformationSummary" :customer-information-summary="customer" />
                <view class="field">
                    <view class="label">客户联系方式</view>
                    <view class="value">{{customer.phoneNumber}}</view>
                </view>
                <view class="field">
                    <view class="label">客户来源</view>
                    <view class="value">{{customer.source}}</view>
                </view>
                <NormalPicker class="gender" label="性别" :range="genders" v-model="indexOfGender" />
                <DatePicker class="birthday" label="客户生日" v-model="customerInformation.birthday" />
                <TextInput class="numberOfPeopleInFamily" label="家庭人口数" placeholder="请输入客户的家庭人口数" type="digit" v-model="customerInformation.numberOfPeopleInFamily" />
                <TextInput class="address" label="地址" placeholder="请输入客户地址" v-model="customerInformation.address" />
                <TextInput class="intentionalProduct" label="意向产品" placeholder="请输入客户的意向产品名称" v-model="customerInformation.intentionalProduct" />
                <TextInput class="remark" label="备注" placeholder="不超过255字" v-model="customerInformation.remark" />
            </view>
        </scroll-view>
        <view class="footer">
            <StyledButton class="save" size="large" type="primary" block :disabled="!isChanged" @click="save">保存信息</StyledButton>
        </view>
    </view>
</template>

<style scoped>
.customerInformationDetails {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.main {

}

.customerInformationSummary {
    display: block;
    margin: 16rpx auto;
}

.field {
    display: flex;
    justify-content: space-between;
    height: 108rpx;
    padding: 0 32rpx;
    position: relative;
}

.gender,
.birthday,
.numberOfPeopleInFamily,
.address,
.intentionalProduct,
.remark {
    position: relative;
    display: block;
    padding: 0 4rpx;
}

.field::after,
.gender::after,
.birthday::after,
.numberOfPeopleInFamily::after,
.address::after,
.intentionalProduct::after,
.remark::after {
    content: '';
    display: block;
    position: absolute;
    bottom: 0;
    left: 32rpx;
    right: 32rpx;
    border-bottom: 1px solid rgba(6, 28, 37, 0.08);
}

.label,
.value {
    display: flex;
    align-items: center;
    font-size: 32rpx;
    line-height: 48rpx;
    color: rgba(6, 20, 37, 0.80);
}

.footer {
    padding: 24rpx 24rpx max(24rpx, env(safe-area-inset-bottom));
    background: white;
}

.save {

}
</style>