<script setup lang="ts">
import CustomerSearchBox from "@/components/AgentSide/CustomerSearchBox/CustomerSearchBox.vue";
import CustomerClassifications from "@/components/AgentSide/CustomerClassifications/CustomerClassifications.vue";
import StarCustomers from "@/components/AgentSide/CustomerClassifications/StarCustomers.vue";
import PotentialCustomers from "@/components/AgentSide/CustomerClassifications/PotentialCustomers.vue";
import TradedCustomers from "@/components/AgentSide/CustomerClassifications/TradedCustomers.vue";
import AssociatedCustomers from "@/components/AgentSide/CustomerClassifications/AssociatedCustomers.vue";
import CustomerSearchBoxProvider from "@/components/AgentSide/CustomerSearchBox/CustomerSearchBoxProvider.vue";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue"

</script>

<template>
    <view class="customerList">
        <NavigationBar disabled>客户列表</NavigationBar>
        <CustomerSearchBoxProvider>
            <CustomerSearchBox class="customerSearchBox" />
            <CustomerClassifications>
                <StarCustomers />
                <PotentialCustomers />
                <TradedCustomers />
                <AssociatedCustomers />
            </CustomerClassifications>
        </CustomerSearchBoxProvider>
    </view>
</template>

<style scoped>
.customerList {
    height: 100%;
    background: url("./background.png") top center / 100% auto no-repeat;
    display: flex;
    flex-direction: column;
}

.customerSearchBox {
    display: block;
    padding: 16rpx 32rpx 0;
}
</style>