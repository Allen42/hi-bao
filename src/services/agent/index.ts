import TencentCloudChat from "@tencentcloud/chat";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime"
import "dayjs/locale/zh-cn.js"
import {
    APIError,
    tryToUploadFile,
    uploadFile,
    wrapWithErrorPropagation,
    wrapWithMemoryCache,
    wrapWithOverrideError,
    wrapWithRateLimitError,
    wrapWithSerialization,
    wrapWithStorageCache
} from '@/services/common'
import http from "@/services/agent/http";
import {
    AgentOnlineStatus,
    type API,
    AuthenticationAuditStatus,
    AuthenticationInfoType,
    AuthenticationStatus,
    CustomerClassification,
    type InsuranceProduct,
    type InsuranceProductsInShelfManagement,
    type OneOnOneCelebrityConsultationService,
    RefundApplyStatus,
    TradeType,
    type TypesOfInsuranceProduct,
    type TypesOfServiceProduct
} from '@/types/agent/http'
import numeral from "numeral";
import {wrapWithErrorMessage, wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {
    initTencentIMService,
    loginToTencentIMServiceFailed,
    readyForTencentIMService
} from "@/services/theTencentIMService";
import {
    CertificateType,
    type Location,
    type MembershipType,
    OrderStatus,
    OrderType,
    PaymentPurpose,
    UserType
} from "@/types/common";

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')
uni.onAppShow(wrapWithErrorMessage(async () => await updateAgentOnlineStatus(AgentOnlineStatus.Online)))
uni.onAppHide(wrapWithErrorMessage(async () => await updateAgentOnlineStatus(AgentOnlineStatus.Offline)))

const managerOfWechatMiniProgramPhoneNumberAuthentication = (function () {
    const registry: ((...args: any[]) => any)[] = []
    const requestAuthentication = wrapWithErrorPropagation(() => registry.slice().pop()?.())
    const register = (fn: typeof registry[number]) => registry.push(fn)
    const unregister = () => registry.pop()
    return {requestAuthentication, register, unregister}
})()

export const authenticationEventName = 'authentication'
managerOfWechatMiniProgramPhoneNumberAuthentication.register(async () => {
    const {eventChannel} = await uni.navigateTo({url: '/packages/agent-side/account/wechat-mini-program-phone-number-authentication/index'})
    const code = await new Promise<string | Error>(eventChannel.once.bind(eventChannel, authenticationEventName))
    if (code instanceof Error) throw code
    return code
})

export const {
    loginByWechatMiniProgramPhoneNumberAuthentication,
    logout,
    isWechatMiniProgramPhoneNumberAuthenticated,
    ensurePhoneNumberAuthenticated
} = (() => {
    const storageKey = 'agentUserInfo';

    const _login = wrapWithSerialization(wrapWithStorageCache(async function (params?: { externalPhoneCode?: string }) {
        let codeOfPhoneNumberAuthentication = params?.externalPhoneCode;
        return await wrapWithLoadingPrompt(async () => {
            const { code } = await uni.login();
            const shareUid = uni.getStorageSync('shareUid') || '';
            if (shareUid) uni.removeStorageSync('shareUid');

            const loginParams: any = { js_code: code, share_uid: shareUid };
            if (codeOfPhoneNumberAuthentication) {
                loginParams.phone_code = codeOfPhoneNumberAuthentication;
            }

            const {
                token: accessToken,
                im_user_id: userIdOfTencentInstantMessagingService,
                usersig: accessTokenOfTencentInstantMessagingService,
                a_id
            } = await http.post('/agent/login', loginParams, { withCredentials: false });

            return {
                accessToken,
                userIdOfTencentInstantMessagingService,
                accessTokenOfTencentInstantMessagingService,
                agentId: String(a_id)
            };
        }, { title: codeOfPhoneNumberAuthentication ? '登录中' : '加载中...' })();
    }, storageKey));

    const loginByWechatMiniProgramPhoneNumberAuthentication = Object.assign(_login, {
        getCachedUserInfo: () => {
            try {
                const cached = uni.getStorageSync(storageKey);
                if (cached) {
                    return cached
                }
            } catch (e) {}
            return null;
        },
        silent: () => _login()
    });

    async function logout() {
        uni.removeStorageSync(storageKey);
    }

    function isWechatMiniProgramPhoneNumberAuthenticated() {
        const cachedInfo = uni.getStorageSync('agentUserInfo')
        return Boolean(cachedInfo && cachedInfo.userIdOfTencentInstantMessagingService);
    }

    async function ensurePhoneNumberAuthenticated(): Promise<boolean> {
        if (isWechatMiniProgramPhoneNumberAuthenticated()) {
            return true;
        }

        try {
            const phoneCode = await managerOfWechatMiniProgramPhoneNumberAuthentication.requestAuthentication();
            await logout()
            await _login({ externalPhoneCode: phoneCode });
            return true;
        } catch (error) {
            console.error("Phone number authentication or login failed:", error);
            return false;
        }
    }

    return {
        loginByWechatMiniProgramPhoneNumberAuthentication,
        logout,
        isWechatMiniProgramPhoneNumberAuthenticated,
        ensurePhoneNumberAuthenticated
    };
})();

export const tryToLoginTencentIMService = wrapWithSerialization(async function () {
    const { userIdOfTencentInstantMessagingService } = await loginByWechatMiniProgramPhoneNumberAuthentication()
    if(!userIdOfTencentInstantMessagingService) return
    const chat = await initTencentIMService()
    const isAuthenticated = Boolean(chat.getLoginUser())
    if (isAuthenticated) return
    try {
        const timestamp = Date.now()
        const {userIdOfTencentInstantMessagingService, accessTokenOfTencentInstantMessagingService} = await loginByWechatMiniProgramPhoneNumberAuthentication()
        const isGetFromStorageCache = Date.now() - timestamp <= 2000
        try {
            await chat.login({userID: userIdOfTencentInstantMessagingService, userSig: accessTokenOfTencentInstantMessagingService})
        } catch (error) {
            if (!isGetFromStorageCache) throw error
            await logout()
            const {userIdOfTencentInstantMessagingService, accessTokenOfTencentInstantMessagingService} = await loginByWechatMiniProgramPhoneNumberAuthentication()
            await chat.login({userID: userIdOfTencentInstantMessagingService, userSig: accessTokenOfTencentInstantMessagingService})
        }
    } catch (error) {
        await loginToTencentIMServiceFailed(error)
    }
})

export const tryToIdentityAuthentication = wrapWithRateLimitError(async function (params: {
    realName: string
    identificationNumber: string
    certificateType: CertificateType
}) {
    const {realName, identificationNumber, certificateType} = params
    const idCard = identificationNumber.trim()
    const name = realName.trim()
    if (!idCard || !name) throw new APIError('证件号码或真实姓名不能为空')
    await http.post('/agent/realcheck', {idCard, name, id_card_type: certificateType})
})

export const fetchAgentInformation = wrapWithSerialization(wrapWithMemoryCache(async function () {
    const { agentId } = await loginByWechatMiniProgramPhoneNumberAuthentication()
    return http.post('/agent/cardInfo', {a_id: Number(agentId), takeProduct: false})
}))

export async function fetchAgentProfile() {
    const {userInfo} = await fetchAgentInformation()
    const {
        avatar, name, company, tags, user_type, bus_license_code,
        introduce, honor, a_id
    } = userInfo
    const isVIP = user_type !== UserType.NormalUser

    const individualHonours = honor?.map((individualHonour, index) => ({
        individualHonour, serialNumber: numeral(index + 1).format('00')
    })) || []

    return {
        avatar: avatar || '', realName: name || '', isAlreadyRealNameAuthentication: Boolean(name), practiceNumber: bus_license_code || '',
        personalizedSignature: introduce || '', subordinateCompany: company || '', individualHonours, individualLabels: tags || [], isVIP,
        agentId: String(a_id), userType: user_type
    }
}

export async function fetchClientEvaluation() {
    const { userInfo, impression } = await fetchAgentInformation()
    const { service_score, service_uv, work_year } = userInfo
    const impressions = impression.map(({id, impression, like_count}) => ({
        id, impressionDescription: impression, impressionAgreeCount: `×${like_count > 999 ? '999+' : like_count}`
    }))
    const evaluationCustomerCount = impression.reduce((sum, {like_count}) => sum + Number(like_count), 0)
    const evaluationCustomerCountText =  `${evaluationCustomerCount > 999 ? '999+' : evaluationCustomerCount}用户点评`
    const professionalScore = numeral(service_score).format('0.00')
    const [professionalScoreBeforeTheDecimalPoint, professionalScoreAfterTheDecimalPoint] = professionalScore.split('.')
    const clientCountText = Number(service_uv) > 9999 ? '9999+': String(service_uv || 0)
    return {
        professionalScoreBeforeTheDecimalPoint, professionalScoreAfterTheDecimalPoint,
        clientCountText, workYear: work_year || 0, impressions, evaluationCustomerCountText
    }
}

export async function fetchTopThreeProducts() {
    const { recommendProduct } = await fetchAgentInformation()
    return recommendProduct.map(({id, product_img_url, product_name}) => ({
        productImage: product_img_url[0] || '', productName: product_name, id
    }))
}

export async function fetchEvaluationDetail(params: Pick<API['/order/remarklist']['params'], 'pageSize'> & {
    currentPage: API['/order/remarklist']['params']['current']
}) {
    const { userInfo } = await fetchAgentInformation()
    const { service_score } = userInfo
    const { agentId } = await loginByWechatMiniProgramPhoneNumberAuthentication()

    const { currentPage, pageSize } = params
    const {list, pagination} = await http.post('/order/remarklist', {
        current: currentPage, pageSize, a_id: Number(agentId)
    })
    const evaluations = list.map(({order_id, remark, remark_time, nickname, avatar, is_hide_name, score}) => {
        const remarkTime = dayjs(remark_time).format('YYYY.M.D HH:MM')
        return {
            orderId: order_id, remarkContent: remark, remarkTime, nickname, profilePhoto: avatar || '',
            isAnonymousUser: is_hide_name, evaluationScore: score
        }
    })
    const isEmpty = Number(pagination.total) === 0
    const isAllDataLoaded = !isEmpty && list.length === 0

    return {
        professionalScore: numeral(service_score).format('0.00'), evaluations, totalCount: Number(pagination.total),
        isEmpty, isAllDataLoaded
    }
}

export async function fetchAllCompanies() {
    const companies = await http.post('/service/companylist')
    return companies.map(({company}) => ({
        label: company,
        value: company
    }))
}

export async function fetchOrdersOfAgent(params: API['/order/list']['params']) {
    const {list: orders, pagination} = await http.post('/order/list', params)
    const totalCount = Number(pagination.total)
    const isEmpty = totalCount === 0
    return {
        orders: orders.map(convertOrder), totalCount, isEmpty,
        noMoreToLoad: !isEmpty && (params.current * params.pageSize >= totalCount)
    }
}

export async function fetchOrderDetail(orderNumber: string) {
    return convertOrder(await http.post('/order/orderdetail', {order_id: orderNumber}))
}

function convertOrder(order: API['/order/orderdetail']['data']){
    const {
        order_id: orderNumber, product, user, insert_time,
        status: orderStatus, type: orderType, score, remark_time,
        remark: evaluationContent, insure_doc, insure_id: policyNumber,
        price, insure_doc_upload_time, p_id, insure_info, reference_id
    } = order
    const policyInfoArray = insure_info
        ? insure_info.map(item => {
            let parsedPolicyDocs: { name: string; path: string }[] | [] = [];
            if (item.insure_doc && typeof item.insure_doc === 'string') {
                try {
                    const parsed = JSON.parse(item.insure_doc);
                    if (Array.isArray(parsed)) {
                        parsedPolicyDocs = parsed.map(doc => ({ name: doc.name, path: doc.url }));
                    }
                } catch (error) {
                    parsedPolicyDocs = [];
                }
            } else if (Array.isArray(item.insure_doc)) {
                parsedPolicyDocs = item.insure_doc.map(doc => ({ name: doc.name, path: doc.url }));
            }
            return {
                policyId: item.id,
                policyNumber: item.insure_id,
                policyDocuments: parsedPolicyDocs,
                type: item.type || '',
                productName: item.product_name || '',
                price: item.price,
                policyDocumentUploadTime: parsedPolicyDocs.length > 0 ? item.insure_doc_upload_time : '',
                productId: item.p_id
            };
        })
        : [];
    const customerName = user?.nickname || ' '
    const isFinished = orderStatus === OrderStatus.Finished
    const isClosed = orderStatus === OrderStatus.Closed
    const isPendingPayment = orderStatus === OrderStatus.PendingPayment
    const isProcessing = orderStatus === OrderStatus.Processing
    const isPendingUploadedPolicy = orderStatus === OrderStatus.PendingUploadedPolicy
    const orderTypeText = ({
        [OrderType.Dialogue]: '对话订单',
        [OrderType.Service]: '服务订单',
        [OrderType.Purchase]: '购买订单'
    } as const)[orderType]
    const isDialogueOrder = orderType === OrderType.Dialogue
    const isServiceOrder = orderType === OrderType.Service
    const isPurchaseOrder = orderType === OrderType.Purchase
    const productName = isDialogueOrder ? `与${customerName}的咨询对话` : isServiceOrder ? (product?.product_name || `与${customerName}的服务订单`) : (product?.product_name || '')
    const statusText = (() => {
        if (isPurchaseOrder && !isPendingPayment && isProcessing) return '已支付，进行中'
        return ({
            [OrderStatus.PendingPayment]: '待支付',
            [OrderStatus.Processing]: '进行中',
            [OrderStatus.PendingUploadedPolicy]: '待上传保单',
            [OrderStatus.Finished]: '已完成',
            [OrderStatus.Closed]: '已关闭',
            [OrderStatus.Reviewed]: '已评价'
        } as const)[orderStatus]
    })()
    const createTime = dayjs(insert_time).format('YYYY/MM/DD HH:mm')
    const detailedCreateTime = dayjs(insert_time).format('YYYY/MM/DD HH:mm:ss')
    const evaluationTime = remark_time ? dayjs(remark_time).format('YYYY/MM/DD HH:mm') : ''
    // 目前产品购买数量固定为 1
    const productCount = 1
    const policyPrice = (price || 0) / 100
    const productAmount = productCount * ((product?.price || 0) / 100)
    const productAmountText = isDialogueOrder ? '该类型订单无金额' : `￥${productAmount}`
    const isUploadedPolicyDocument = insure_doc && insure_doc?.length > 0
    const policyDocuments = insure_doc?.map(({name, url}) => ({name, path: url})) || []
    const isUploadPolicyOperation = isPendingUploadedPolicy && isServiceOrder
    const isContactOperation = isFinished || !isPendingUploadedPolicy || (isProcessing && (isDialogueOrder || isServiceOrder))
    const evaluationScore = Number(score) || undefined
    const isEmptyEvaluation = !(evaluationScore && evaluationContent)
    const policyDocumentUploadTime = insure_doc_upload_time
    return {
        orderNumber, productName, customerName, productCover: product?.product_img_url[0] || '',
        userId: user?.im_user_id,createTime, statusText, orderType, evaluationTime, evaluationContent,
        policyDocuments, policyNumber, productAmount, productAmountText, evaluationScore,
        policyDocumentUploadTime, isUploadedPolicyDocument, isFinished, isClosed,
        isPendingPayment, isProcessing, isPendingUploadedPolicy, orderTypeText,
        isDialogueOrder, isServiceOrder, isPurchaseOrder, isUploadPolicyOperation,
        isContactOperation, detailedCreateTime, productCount,
        isEmptyEvaluation, productId: String(p_id), policyPrice, policyInfoArray, referenceId: reference_id
    }
}

export async function fetchArticles(params: Pick<API['/article/list']['params'], 'pageSize'> & {
    articleType: API['/article/list']['params']['type']
    currentPage: API['/article/list']['params']['current']
}) {
    const { currentPage, pageSize, articleType } = params
    const {list, pagination} = await http.post('/article/list', {type: articleType, current: currentPage, pageSize})

    const totalCount = Number(pagination.total)
    const isEmpty = Number(pagination.total) === 0
    const articles = list.map(convertArticle)
    return {articles, totalCount, isEmpty, firstLoad: false}
}

function convertArticle(article: API['/article/list']['data']['list'][number]) {
    const { article_id, article_url, pic_url, title, summary, publish_time } = article
    const publishDate = dayjs(publish_time).format('YYYY-MM-DD')

    return {
        id: article_id, articleLink: article_url, articleTitle: title, articleCover: pic_url, articleDescription: summary, publishDate
    }
}

export async function createOneOnOneCelebrityConsultationService({isFreeForLimitedTime, servicePicture, servicePrice}: {
    servicePicture: string
    isFreeForLimitedTime: boolean
    servicePrice: OneOnOneCelebrityConsultationService['price']
}) {
    const product_img_url = await uploadFile(servicePicture)
    const params = {
        product_name: '1V1明星咨询服务', product_img_url: [product_img_url], is_free_current: isFreeForLimitedTime ? 1 : 0,
        price: servicePrice * 100, type: '1V1明星咨询服务'
    } as Extract<API['/product/add']['params'], {type: '1V1明星咨询服务'}>
    await http.post('/product/add', params)
}

export async function fetchProductAssociationInfo({companyName = "", productName = "", productType = ""
}: {
    companyName?: string,
    productName?: string,
    productType?: string
}) {
    return (await http.post('/product/inventory', {
        companyName,
        productName,
        type: "",
        sub_type: productType
    })).map(({ insure_company_name, product_name, sub_type }) => {
        return {
            companyName: insure_company_name,
            productName: product_name,
            productType: sub_type
        };
    });
}
export async function createInsuranceProduct(params: {
    insuranceProductType: TypesOfInsuranceProduct
    insuranceCompanyName: InsuranceProduct['insure_company_name']
    terms?: InsuranceProduct['term_file_url']
    riskAdvisory: InsuranceProduct['risk_warn_content']
    productPrice: InsuranceProduct['price']
    productPicture?: InsuranceProduct['product_img_url']
    productName: InsuranceProduct['product_name']
    insuranceLiability: InsuranceProduct['insure_responsibility']
    isFreeInsurance?: boolean
}) {
    const {
        insuranceProductType, insuranceCompanyName,
        terms, riskAdvisory, productPicture, productPrice, productName,
        insuranceLiability, isFreeInsurance
    } = params
    const term_file_url = terms ? await uploadFile(terms) : ''
    const product_img_url = productPicture ? await Promise.all(productPicture.map(uploadFile)) : []

    await http.post('/product/add', {
        type: insuranceProductType, insure_company_name: insuranceCompanyName,
        term_file_url, risk_warn_content: riskAdvisory, price: productPrice, product_img_url,
        product_name: productName, insure_responsibility: insuranceLiability, is_free: isFreeInsurance ? 1 : 0
    })
}

type AgentUserInfo = Required<API['/agent/updateInfo']['params']>
export const completeProfessionalAccreditation = wrapWithRateLimitError(async function (params: Partial<{
    employingCompanyName: AgentUserInfo['company']
    hireDate: AgentUserInfo['entry_time']
    currentRank: AgentUserInfo['rank']
    authenticBusinessCard: AgentUserInfo['bus_card_url']
    professionalLicense: AgentUserInfo['bus_license_url']
    industryHonors: string[]
    industryHonorsOption: string
    specialQualifications: string[]
    educationBackground: string
    educationBackgroundOption: string
    retentionRate: string
    annualIncome: string
    annualIncomeOption: string
    whetherSellCarInsurance: string,
}>) {
    const {
        employingCompanyName, hireDate, currentRank, authenticBusinessCard,
        professionalLicense, industryHonors, specialQualifications, retentionRate,
        industryHonorsOption, educationBackground, educationBackgroundOption,
        annualIncome, annualIncomeOption, whetherSellCarInsurance
    } = params
    const entry_time = hireDate ? dayjs(hireDate).format('YYYY-MM-DD') : undefined
    const [
        bus_card_url, bus_license_url, retentionRateUrl, educationBackgroundUrl, annualIncomeUrl,
        industryHonorUrls, specialQualificationUrls
    ] = await Promise.all([
        ...[authenticBusinessCard, professionalLicense, retentionRate, educationBackground, annualIncome].map(item => item ? tryToUploadFile(item) : undefined),
        Promise.all(industryHonors?.map(tryToUploadFile) || []),
        Promise.all(specialQualifications?.map(tryToUploadFile) || [])
    ]) as [string, string, string, string, string, string[], string[]]
    const documents = [
        {type: AuthenticationInfoType.AnnualIncome, file_url: [annualIncomeUrl], sub_type: annualIncomeOption},
        {type: AuthenticationInfoType.EducationBackground, file_url: [educationBackgroundUrl], sub_type: educationBackgroundOption},
        {type: AuthenticationInfoType.RetentionRate, file_url: [retentionRateUrl]},
        {type: AuthenticationInfoType.ExternalHonor, file_url: industryHonorUrls, sub_type: industryHonorsOption},
        {type: AuthenticationInfoType.SpecialQualification, file_url: specialQualificationUrls}
    ].filter(({file_url}) => file_url.length > 0)
    await http.post('/agent/updateInfo', {
        company: employingCompanyName, entry_time, rank: currentRank,
        bus_card_url, bus_license_url, doc: documents.length > 0 ? documents : undefined,
        car_insurance: ({"未选": 0,"是": 1, "否": 2})[whetherSellCarInsurance!] as 0 | 1 | 2
    })
})

export const completeProfessionalAccreditationBase = wrapWithRateLimitError(async function (params: Partial<{
    employingCompanyName: AgentUserInfo['company']
    workYear: string
    currentRank: AgentUserInfo['rank']
    professionalLicense: AgentUserInfo['bus_license_url']
    professionalLicenseCode: string,
    industryHonors: string[]
    industryHonorsOption: string
    specialQualifications: string[]
    educationBackground: string
    educationBackgroundOption: string
    retentionRate: string
    retentionRateOption: string
    annualIncome: string
    annualIncomeOption: string
    whetherSellCarInsurance: string,
    whetherSellPetInsurance: string
}>) {
    const {
        employingCompanyName, workYear, currentRank, professionalLicense, professionalLicenseCode,
        retentionRateOption, industryHonorsOption, educationBackgroundOption,annualIncomeOption,
        whetherSellCarInsurance, whetherSellPetInsurance
    } = params
    const documents = [
        {type: AuthenticationInfoType.AnnualIncome,  sub_type: annualIncomeOption},
        {type: AuthenticationInfoType.EducationBackground, sub_type: educationBackgroundOption},
        {type: AuthenticationInfoType.RetentionRate, sub_type: retentionRateOption},
        {type: AuthenticationInfoType.ExternalHonor, sub_type: industryHonorsOption},
        {type: AuthenticationInfoType.SpecialQualification,}
    ]
    const [bus_license_url] = await Promise.all([...[ professionalLicense].map(item => item ? tryToUploadFile(item) : undefined)
    ]) as [string]
    await http.post('/agent/professional_step1_base', {
        company: employingCompanyName, work_year: workYear, rank: currentRank,
        bus_license_url, bus_license_code: professionalLicenseCode, doc: documents.length > 0 ? documents : undefined,
        car_insurance: ({"未选": 0,"是": 1, "否": 2})[whetherSellCarInsurance!] as  0 | 1 | 2,
        pet_insurance: ({"未选": 0,"是": 1, "否": 2})[whetherSellPetInsurance!] as  0 | 1 | 2
    })
})

export const completeProfessionalAccreditationDoc = wrapWithRateLimitError(async function (params: Partial<{
    employingCompanyName: AgentUserInfo['company']
    professionalLicense: AgentUserInfo['bus_license_url']
    professionalLicenseCode: string,
    industryHonors: string[]
    industryHonorsOption: string
    specialQualifications: string[]
    educationBackground: string
    educationBackgroundOption: string
    retentionRate: string
    retentionRateOption: string
    annualIncome: string
    annualIncomeOption: string,
    workYear: string,
    workYearOption: string,
    jobLevel: string,
    jobLevelOption: string,
    whetherSellCarInsurance: string,
    whetherSellPetInsurance: string,
}>) {
    const {
        retentionRate, retentionRateOption, industryHonors, industryHonorsOption, educationBackground, educationBackgroundOption,
        annualIncome, annualIncomeOption, specialQualifications, workYear, workYearOption, jobLevel, jobLevelOption,
        whetherSellCarInsurance, whetherSellPetInsurance = '否', employingCompanyName, professionalLicense, professionalLicenseCode,
    } = params
    const [
         retentionRateUrl, educationBackgroundUrl, annualIncomeUrl, workYearUrl, jobLevelUrl,
        industryHonorUrls, specialQualificationUrls,
    ] = await Promise.all([
        ...[ retentionRate, educationBackground, annualIncome, workYear, jobLevel].map(item => item ? tryToUploadFile(item) : undefined),
        Promise.all(industryHonors?.map(tryToUploadFile) || []),
        Promise.all(specialQualifications?.map(tryToUploadFile) || [])
    ]) as [string, string, string, string, string, string[], string[]]
    const documents = [
        {type: AuthenticationInfoType.AnnualIncome, file_url: annualIncomeUrl ?  [annualIncomeUrl] : [], sub_type: annualIncomeOption},
        {type: AuthenticationInfoType.EducationBackground, file_url: educationBackgroundUrl ? [educationBackgroundUrl] : [], sub_type: educationBackgroundOption},
        {type: AuthenticationInfoType.RetentionRate, file_url: retentionRateUrl ? [retentionRateUrl] : [], sub_type: retentionRateOption},
        {type: AuthenticationInfoType.ExternalHonor, file_url: industryHonorUrls, sub_type: industryHonorsOption},
        {type: AuthenticationInfoType.SpecialQualification, file_url: specialQualificationUrls},
        {type: AuthenticationInfoType.yearsOfExperience, file_url: workYearUrl ? [workYearUrl] : [], sub_type: workYearOption},
        {type: AuthenticationInfoType.currentJobLevel, file_url: jobLevelUrl ? [jobLevelUrl] : [], sub_type: jobLevelOption},
    ].filter(({file_url}) => file_url.length > 0)
    await http.post('/agent/professional_step2_doc', {
        doc: documents.length > 0 ? documents : [],
        car_insurance: ({"未选": 0,"是": 1, "否": 2})[whetherSellCarInsurance!] as 0 | 1 | 2,
        pet_insurance: ({"未选": 0,"是": 1, "否": 2})[whetherSellPetInsurance!] as 0 | 1 | 2,
        company: employingCompanyName, work_year: String(workYearOption), rank: jobLevelOption,
        bus_license_url: professionalLicense, bus_license_code: professionalLicenseCode,
    })
})

export async function fetchMyWalletByMonth(yearMonth: string) {
    const {info: walletInfo, list: incomeList, listWaitUserConfirm } =  await http.post('/agent/incomesummary', {month: yearMonth})
    const {list: expenditureList} =  await http.post('/agent/expenses', {current: 1, pageSize: 999, month: yearMonth})
    const expenditures = expenditureList.filter(({pay_time}) => pay_time !== null)
        .map(({pay_time, info, out_trade_no, deadline, price, refundApply}) => {
            return {
                orderNumber: out_trade_no,
                expenditureTime: dayjs(pay_time).format('YYYY.MM.DD HH:mm:ss'),
                expenditureProject: info.includes('会员') ? `开通${info}` : info,
                expenditureInfo: `会员有效期至${dayjs(deadline).format('YYYY.MM.DD HH:mm:ss')}`,
                expenditureAmount: `￥${price / 100}`,
                isBeingRefunded: refundApply?.status === RefundApplyStatus.PendingRefund,
                isRefundSuccessful: refundApply?.status === RefundApplyStatus.RefundSuccessful,
            }
    })
    const rewardIncome = Number(incomeList.find(({order_type}) => order_type === TradeType.Reward)?.total_price || 0)
    const expertConsultingIncome = Number(incomeList.find(({order_type}) => order_type === TradeType.OneToOneExpertConsultation)?.total_price || 0)
    return {
        totalAssets: numeral(walletInfo?.coin / 100).format('0.00'), rewardIncome: `￥${rewardIncome / 100}`,
        expertConsultingIncome: `￥${expertConsultingIncome / 100}`, expenditures, package_info:
            listWaitUserConfirm?.[0]?.package_info || '', mchId: listWaitUserConfirm?.[0]?.mchid || ''
    }
}

export async function applyRefund(orderNumber: string) {
    await http.post('/agent/refundApply', {out_trade_no: orderNumber})
}

export async function fetchIncomeDetailByMonth(params: {
    yearMonth: string,
    tradeType: TradeType
}) {
    const {yearMonth, tradeType} = params
    const {info: walletInfo, list, listWaitUserConfirm } =  await http.post('/agent/incomelist', {
        current: 1, pageSize: 999, month: yearMonth, order_type: tradeType
    })
    const incomesInfo = list.map(({out_trade_no, order_type, pay_time, price, pay_name}) => {
        return {
            incomeProject: order_type === TradeType.Reward ? `${pay_name}的打赏` : `${pay_name}的咨询`,
            incomeAmount: `￥${price / 100}`,
            orderNumber: out_trade_no, incomeTime: dayjs(pay_time).format('YYYY.MM.DD HH:mm:ss')
        }
    })
    return {
        totalAssets: numeral(walletInfo.coin / 100).format('0.00'), incomesInfo, package_info:
        listWaitUserConfirm?.[0]?.package_info || '', mchId: listWaitUserConfirm?.[0]?.mchid || ''

    }
}

const fetchModulesInHomePage = wrapWithSerialization(wrapWithMemoryCache(async () => {
    return await http.post('/agent/main')
}, {
    timeoutInMillisecond: 1000
}))

export async function fetchNotification () {
    const { notification } = await fetchModulesInHomePage()
    return {message: notification.msg, link: notification.link}
}

export async function fetchPersonalBasicInfo() {
    const {introduce, tags, avatar} = await fetchModulesInHomePage()
    return {
        introduction: introduce || '', personalTags: tags || [], profilePhoto: avatar || ''
    }
}

export async function fetchPersonalSettingInfo() {
    const {check_status, id_card_type, doc} = await fetchModulesInHomePage()
    const isSubmitted = doc.filter(file => file.type === AuthenticationInfoType.currentJobLevel ||
        file.type === AuthenticationInfoType.yearsOfExperience).length > 0
    return {auditStatus: check_status, realNameStatus: id_card_type, isSubmitted}
}

export async function fetchAuthenticationInfo() {
    const {check_status, id_card_type, user_type} = await fetchModulesInHomePage()
    return {
        isVip:  user_type !== UserType.NormalUser,
        authenticationStatus:
            (!id_card_type ? 0 : 1) +
            (check_status === 2 || check_status === 4 ? 2 : 0)
    } as { authenticationStatus: AuthenticationStatus, isVip: boolean }
}

export async function updatePersonalBasicInfo(params: Partial<{
    personalTags: API['/agent/updateInfo']['params']['tags']
    introduction: API['/agent/updateInfo']['params']['introduce']
}>) {
    const {personalTags, introduction} = params
    return await http.post('/agent/updateInfo', {tags: personalTags, introduce: introduction})
}

export async function fetchHeaderSectionInfo() {
    const {avatar} = await fetchModulesInHomePage()
    const backgroundImage = avatar || ''
    return {backgroundImage}
}

export async function fetchAgentProfileSummary() {
    const { avatar, name, user_type, tags, service_uv, visitInfo, introduce, a_id } = await fetchModulesInHomePage()
    const visitorCount = visitInfo.visit_uv
    const visitorCountText = `${Number(visitorCount) > 999 ? '999+' : visitorCount}人访问过你的主页`
    const isVisitorCountOverThree = Number(visitorCount) > 3
    const visitorAvatars = visitInfo.recent_visit.map(({avatar}) => avatar || '')
    const isIncompleteProfile = !Boolean(introduce?.length) && !Boolean(tags?.length)
    const userName = name ? name : `小苔花${a_id}`
    return {
        profilePhoto: avatar || '', name: userName, isVip: Boolean(user_type), personalTags: tags || [], customerCount: service_uv,
        visitorCountText, personalIntroduction: introduce, isVisitorCountOverThree, isIncompleteProfile,
        visitorAvatars: isVisitorCountOverThree ? visitorAvatars.slice(0, 2) : visitorAvatars.slice(0, 3), userType: user_type
    }
}

export async function fetchInsuranceProductsSummary(insuranceType?: TypesOfInsuranceProduct | TypesOfServiceProduct) {
    const { product } = await fetchModulesInHomePage()
    const insuranceProducts = Boolean(insuranceType) ? (
        product.filter(({type}) => type === insuranceType)
    ) : (
        product.filter(({type}) => type !== '1V1明星咨询服务')
    )
    return {
        insuranceProducts: insuranceProducts.map(convertInsuranceProductInShelfManagement),
        insuranceProductCount: `( ${insuranceProducts.length}个 )`,
        isEmpty: !insuranceProducts.length
    }
}

export async function fetchAgentAccountType() {
    const { user_type, excuting_order_num } = await fetchModulesInHomePage()
    const isNormalUser = user_type === UserType.NormalUser
    const isBasicMember = user_type === UserType.BasicMember
    const isAdvancedMember = user_type === UserType.AdvancedMember
    const isSuperMember = user_type === UserType.SuperMember

    return {isNormalUser, isBasicMember, isAdvancedMember, isSuperMember, processingOrderCount: excuting_order_num }
}

const fetchWholeInsuranceProducts = wrapWithSerialization(wrapWithMemoryCache(async () => {
    return await http.post('/product/list')
}, {
    timeoutInMillisecond: 1000
}))

export async function fetchInsuranceProducts(insuranceType?: TypesOfInsuranceProduct | TypesOfServiceProduct) {
    const products = await fetchWholeInsuranceProducts()
    const insuranceProductsFilterByType = Boolean(insuranceType) ? products.filter(({type}) => type === insuranceType) :
        products.filter(({type}) => type !== '1V1明星咨询服务')

    return {
        insuranceProducts: insuranceProductsFilterByType.map(convertInsuranceProductInShelfManagement),
        insuranceProductsCount: `( ${insuranceProductsFilterByType.length}个 )`,
        isEmpty: !insuranceProductsFilterByType.length,
        isNoMoreData: Boolean(insuranceProductsFilterByType.length)
    }
}

export function convertInsuranceProductInShelfManagement(insuranceProduct: InsuranceProductsInShelfManagement) {
    const { id, product_name, product_img_url, type, visit_uv, price, productIntroduction, is_on_sale} = insuranceProduct
    const productPrice = `￥${price} 起`
    const visitorCount = `${visit_uv > 999 ? '999+' : visit_uv}人`
    const productSale = is_on_sale ? '已上架' : '已下架'
    return {
        id: String(id), productName: product_name, productImageUrl: product_img_url[0], insuranceType: type, visitorCount, productPrice,
        productIntroduction, productSale
    }
}

export async function fetchCustomerClassification(customerClassification: CustomerClassification) {
    const customers = await http.post('/conversationgroup/customGroup', {group_type: customerClassification})
    return customers.map(({im_user_id, last_chat_time, nickname, avatar, u_id}) => {
        const token = dayjs(last_chat_time).isSame(dayjs(), 'date') ? 'HH:mm' : 'MM-DD'
        const lastSessionTime = last_chat_time ? dayjs(last_chat_time).format(token) : ''
        const avatarUrl = avatar || ''
        const userIdOfTencentInstantMessagingUserId = im_user_id
        const userId = String(u_id)
        return {nickname, lastSessionTime, avatarUrl, userIdOfTencentInstantMessagingUserId, userId}
    })
}

const fetchAddressAndUpdateLocation = wrapWithSerialization(wrapWithMemoryCache(async (params: Location) => {
    return await http.post('/agent/updatelocation', params)
}, {timeoutInMillisecond: 2000}))

export const updateAgentLocation = wrapWithOverrideError(async function (params: {
    longitude: number
    latitude: number
}) {
    const {longitude, latitude} = params
    const {province, city} = await fetchAddressAndUpdateLocation({longitude: String(longitude), latitude: String(latitude)})
    const hasAddress = Boolean(province) && Boolean(city)
    return hasAddress ? `${province.replace('省', '')}·${city.replace('市', '')}` : ''
}, new APIError('更新当前位置失败'))

export const fetchNearbyUnreceivedRequirements = wrapWithSerialization(wrapWithMemoryCache(async function () {
    const { list, can_unlock, agent: {regular_online_interval, radar_status} } = await wrapWithOverrideError(() => http.post('/userneed/list'), new APIError('获取附近待抢单需求失败'))()
    const isEmpty = list.length === 0
    const timeRange = (regular_online_interval?.split('-') || ['', '']) as [string, string]
    const hasRemainingTimesForAccelerateCooldown = can_unlock
    const isRadarOn = Boolean(radar_status)
    const requirements = list.sort((a, b) => {
        return dayjs(b.publish_time).toDate().getTime() - dayjs(a.publish_time).toDate().getTime()
    }).map((customer) => {
        const {
            need_id, avatar, post, insured_people, insure_type, nickname, publish_time,
            im_user_id, u_id, budget, other
        } = customer
        const requirementId = String(need_id)
        const profilePhoto = avatar || ''
        const customerName = nickname || ''
        const userId = im_user_id
        const timeSinceOrderPublish = `${dayjs(publish_time).fromNow()}发布`
        const insuranceType = insure_type?.split("|")?.join("、")
        const buyingFor = insured_people?.split("|")?.join("、")
        // TODO 需后端补充距离字段
        return {
            requirementId, profilePhoto, customerName, occupation: post, buyingFor, insuranceType,
            timeSinceOrderPublish, userId, userAccountId: u_id, distance: '1.5km', insuranceBudget: budget, other
        }
    })
    const customerMarkers = list.map(({u_id, longitude, latitude}) => {
        return {id: u_id, longitude: Number(longitude), latitude: Number(latitude)}
    })
    return {requirements, isEmpty, hasRemainingTimesForAccelerateCooldown, timeRange, customerMarkers, isRadarOn}
}, {timeoutInMillisecond: 1000}))

export async function fetchVisitorDataByDate(params:Pick<Extract<API['/agent/visitedRecord']['params'], { type: 1 }>, 'pageSize'> & {
    currentPage: API['/agent/visitedRecord']['params']['current']
}) {
    const { currentPage, pageSize} = params
    const {list, pagination} = await http.post('/agent/visitedRecord', {
        type: 1, pageSize, current: currentPage
    })
    const visitors = list.map(convertVisitorData)
    const totalCount = Number(pagination.total)

    return {visitors, totalCount}
}

export async function fetchWeeklyVisitorData(params: Pick<Extract<API['/agent/visitedRecord']['params'], { type: 1 }>, 'pageSize'> & {
    currentPage: API['/agent/visitedRecord']['params']['current']
}) {
    const { currentPage, pageSize} = params
    const startDate = dayjs().subtract(7, 'day').format('YYYY-MM-DD');
    const endDate = dayjs().format('YYYY-MM-DD');
    const {list, pagination} = await http.post('/agent/visitedRecord', {
        type: 1, pageSize, current: currentPage, date: [startDate, endDate]
    })

    const visitors = list.map(convertVisitorData)
    const totalCount = Number(pagination.total)

    return {visitors, totalCount}
}

export async function fetchVisitorDataByMonth(params:Pick<Extract<API['/agent/visitedRecord']['params'], { type: 2 }>, 'month' | 'pageSize'> & {
    currentPage: API['/agent/visitedRecord']['params']['current']
}) {
    const { month, currentPage, pageSize} = params
    const {list, pagination} = await http.post('/agent/visitedRecord', {
        type: 2, month, pageSize, current: currentPage
    })

    const visitors = list.map(({subkey, uv}) => {
        const [year, month] = subkey.split('-')
        const visitDate = `${year}年${month}月`
        return { visitDate, visitorCount: uv }
    })

    const totalCount = Number(pagination.total)

    return {visitors, totalCount}
}

function convertVisitorData(params: API['/agent/visitedRecord']['data']['list'][number]) {
    const {subkey, uv} = params
    const [ _, month, day] = subkey.split('-')
    const visitDate = `${month}月${day}日`
    return { visitDate, visitorCount: uv }
}

export async function fetchChatConversations() {
    const { userIdOfTencentInstantMessagingService } = await loginByWechatMiniProgramPhoneNumberAuthentication()
    if(!userIdOfTencentInstantMessagingService) return []
    const chat = await readyForTencentIMService()
    let conversationList: Awaited<ReturnType<typeof chat.getConversationList>>['data']['conversationList'] = []
    while (true) {
        let isSyncCompleted = false
        ;({data: {conversationList, isSyncCompleted}} = await chat.getConversationList({type: TencentCloudChat.TYPES.CONV_C2C}))
        if (isSyncCompleted) break
        await new Promise(resolve => setTimeout(resolve, 1000))
    }
    const userIds = conversationList.map(({userProfile: {userID}}) => userID)
    const userProfiles = await http.post('/conversationgroup/infolist', {im_user_ids: userIds})
    return conversationList.map(({lastMessage, conversationID, unreadCount: rawUnreadCount, userProfile: {userID: userId}}, index) => {
        const conversationId = conversationID
        const avatar = userProfiles[index]?.avatar || ''
        const nickname = userProfiles[index]?.nickname || ''
        const {lastTime, messageForShow} = lastMessage
        const token = dayjs(lastTime * 1000).isSame(dayjs(), 'date') ? 'HH:mm' : 'MM-DD'
        const recentMessage = messageForShow
        const recentMessageTime = dayjs(lastTime * 1000).format(token)
        const isStarCustomer = Boolean(userProfiles[index]?.is_star)
        const unreadCount = rawUnreadCount > 99 ? '99+' : String(rawUnreadCount)
        const hasUnreadMessages = rawUnreadCount > 0
        return {conversationId, avatar, nickname, userId, recentMessage, recentMessageTime, isStarCustomer, unreadCount, hasUnreadMessages}
    })
}

export async function fetchCustomerDetail(customerId: string) {
    const {
        birthday: rawBirthday, last_chat_time, phone,
        notes, visit_cot, gender: rawGender, intent_product,
        source: rawSource, address: rawAddress, family_size, deal_product,
        avatar: rawAvatar, nickname,
        is_star
    } = await http.post('/conversationgroup/customdetail', {u_id: Number(customerId)})
    const countOfVisitAgentHomepage = Number(visit_cot)
    const gender = typeof rawGender === 'number' ? (['女', '男'] as const)[rawGender] : ''
    const lastConversationDate = last_chat_time ? dayjs(last_chat_time).format('YYYY-MM-DD') : ''
    const birthday = rawBirthday ? dayjs(rawBirthday).format('YYYY-MM-DD') : ''
    const phoneNumber = phone ? phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1 $2 $3') : ''
    const [
        avatar, intentionalProduct, remark, source, address, finishedProduct
    ] = [rawAvatar, intent_product, notes, rawSource, rawAddress, deal_product].map((value) => value || '')
    const numberOfPeopleInFamily = typeof family_size === 'number' ? String(family_size) : ''
    const isStarCustomer = Boolean(is_star)
    return {
        lastConversationDate, birthday, phoneNumber, gender, countOfVisitAgentHomepage, intentionalProduct,
        customerId, remark, source, address, numberOfPeopleInFamily, finishedProduct, isStarCustomer,
        avatar, nickname
    }
}

export async function toggleStarOnCustomer(customerId: string) {
    await http.post('/conversationgroup/toggleStar', {u_id: Number(customerId)})
}

type CustomerInformation = API['/conversationgroup/updateCustomRecord']['params']
export async function updateCustomerInformation(customerId: string, params: Partial<Pick<CustomerInformation, 'address' | 'birthday'> & {
    remark: CustomerInformation['notes']
    gender: '女' | '男'
    numberOfPeopleInFamily: string
    intentionalProduct: CustomerInformation['intent_product']
}>) {
    const {
        address, birthday, gender, remark: notes, numberOfPeopleInFamily,
        intentionalProduct: intent_product
    } = params
    await http.post('/conversationgroup/updateCustomRecord', {
        u_id: Number(customerId), notes, address, birthday, family_size: numberOfPeopleInFamily ? Number(numberOfPeopleInFamily) : undefined,
        gender: typeof gender === 'string' ? ({'女': 0, '男': 1} as const)[gender] : gender, intent_product
    })
}

export async function updateAgentProfilePhoto(profilePhoto: NonNullable<API['/agent/updateInfo']['params']['avatar']>) {
    await http.post('/agent/updateInfo', {avatar: await uploadFile(profilePhoto)})
}

export async function fetchAgentAccountInformation() {
    const {
        name, company, doc, bus_license_url, bus_license_code, id_card,
        id_card_type, entry_time, rank, phone, bus_card_url,
        check_fail_reason, check_status, check_submit_time, work_year, car_insurance, pet_insurance, is_intermediary
    } = await http.post('/agent/info')
    const isRealNameAuthenticated = Boolean(id_card)
    const certificateType = id_card_type
    const hireDate = entry_time ? dayjs(entry_time).format('YYYY-MM-DD') : ''
    const [
        phoneNumber, realName, identificationNumber, employingCompanyName, currentRank,
        professionalLicense, professionalLicenseCode, authenticBusinessCard
    ] = ([phone, name, id_card, company, rank, bus_license_url, bus_license_code, bus_card_url] as const).map((value) => value || '')
    const industryHonors = doc.find(({type}) => type === AuthenticationInfoType.ExternalHonor)?.['file_url'] || []
    const specialQualifications = doc.find(({type}) => type === AuthenticationInfoType.SpecialQualification)?.['file_url'] || []
    const industryHonorsOption = doc.find(({type}) => type === AuthenticationInfoType.ExternalHonor)?.['sub_type'] || ""
    const educationBackground = doc.find(({type}) => type === AuthenticationInfoType.EducationBackground)?.['file_url']?.[0] || ""
    const educationBackgroundOption = doc.find(({type}) => type === AuthenticationInfoType.EducationBackground)?.['sub_type'] || ""
    const retentionRate = doc.find(({type}) => type === AuthenticationInfoType.RetentionRate)?.['file_url']?.[0] || ""
    const retentionRateOption = doc.find(({type}) => type === AuthenticationInfoType.RetentionRate)?.['sub_type'] || ""
    const annualIncome = doc.find(({type}) => type === AuthenticationInfoType.AnnualIncome)?.['file_url']?.[0] || ""
    const annualIncomeOption = doc.find(({type}) => type === AuthenticationInfoType.AnnualIncome)?.['sub_type'] || ""
    const workYear = doc.find(({type}) => type === AuthenticationInfoType.yearsOfExperience)?.['file_url']?.[0] || ""
    const workYearOption = doc.find(({type}) => type === AuthenticationInfoType.yearsOfExperience)?.['sub_type'] || work_year
    const jobLevel = doc.find(({type}) => type === AuthenticationInfoType.currentJobLevel)?.['file_url']?.[0] || ""
    const jobLevelOption = doc.find(({type}) => type === AuthenticationInfoType.currentJobLevel)?.['sub_type'] || currentRank
    const auditFailReason = check_fail_reason || ""
    const isAuditFail = check_status === AuthenticationAuditStatus.Rejected
    const isAuditPadding = check_status === AuthenticationAuditStatus.Pending
    const isRenewable = check_status === AuthenticationAuditStatus.Pending || check_status === AuthenticationAuditStatus.Rejected
    const isApproved = check_status === AuthenticationAuditStatus.Approved
    const sevenDaysLater = dayjs(check_submit_time).add(7, "day").format("MM月DD日")
    const isSubmitted = doc.filter(file => file.type === AuthenticationInfoType.currentJobLevel ||
        file.type === AuthenticationInfoType.yearsOfExperience).length > 0
    const isBeyondTime = dayjs().isAfter(dayjs(check_submit_time).add(7, "day"))
    const isPendingSupplementAndTimeExpired =
        check_status === AuthenticationAuditStatus.ReviewedPendingSupplements && isBeyondTime;
    const isCompleted = isPendingSupplementAndTimeExpired || isApproved
    const isFullySubmitted = doc.filter(v => v.type != 4).every(file => file.file_url && file.file_url.length > 0)
    return {
        auditFailReason, isAuditFail, isAuditPadding, isRenewable, isApproved, sevenDaysLater, isFullySubmitted, isSubmitted, isCompleted,
        isBeyondTime,
        accountInformation: {
            isRealNameAuthenticated, certificateType, phoneNumber, realName, identificationNumber, employingCompanyName,
            currentRank, professionalLicense, hireDate, authenticBusinessCard, industryHonors, specialQualifications,
            industryHonorsOption, educationBackground, educationBackgroundOption, retentionRate, retentionRateOption,
            annualIncome, annualIncomeOption, workYear, workYearOption, jobLevel, jobLevelOption, professionalLicenseCode,
            whetherSellCarInsurance: car_insurance === 1 ? '是' : car_insurance === 2 ? '否' : 0,
            whetherSellPetInsurance: pet_insurance === 1 ? '是' : pet_insurance === 2 ? '否' : 0,
            isIntermediary: is_intermediary === 1,
        }
    }
}

export async function appealCertificationResult() {
    await http.post('/agent/certificationRepresent')
}

export async function fetchChatC2CConversationProfile(userId: string) {
    const {userIdOfTencentInstantMessagingService} = await loginByWechatMiniProgramPhoneNumberAuthentication()
    const userProfiles = await http.post('/conversationgroup/infolist', {im_user_ids: [userIdOfTencentInstantMessagingService, userId]})
    const [from, to] = userProfiles.map((userProfile) => {
        const avatar = userProfile?.avatar || ''
        const nickname = userProfile?.nickname || ''
        const u_id = userProfile?.u_id || ''
        return {avatar, nickname, u_id}
    })
    return {from: {...from, userId: userIdOfTencentInstantMessagingService}, to: {...to, userId}}
}

export async function deleteProducts(productIds: string[]) {
    await http.post('/product/del', {ids: productIds})
}

export async function updateProductsToTop(productIds: string[]) {
    await http.post('/product/totop', {ids: productIds})
}

export async function accelerateCooldownOfReceiveOrder() {
    await http.post('/userneed/hourunlock')
}

export async function receiveCustomerRequirement(requirementId: string) {
    await http.post('/userneed/rob', {need_id: Number(requirementId)})
}

export async function queryCurrentDialogueOrder(userId: string) {
    const {userIdOfTencentInstantMessagingService} = await loginByWechatMiniProgramPhoneNumberAuthentication()
    const {order_id, type, need_id} = await http.post('/order/current', {a_im_user_id: userIdOfTencentInstantMessagingService, u_im_user_id: userId})
    const orderId = String(order_id)
    return {orderId, orderType: type, needId: need_id}
}

export async function finishCurrentDialogueOrder(userId: string) {
    const {userIdOfTencentInstantMessagingService} = await loginByWechatMiniProgramPhoneNumberAuthentication()
    await http.post('/order/finish', {a_im_user_id: userIdOfTencentInstantMessagingService, u_im_user_id: userId})
}

const fetchMembershipInfo = wrapWithSerialization(wrapWithMemoryCache(async () => {
    return http.post('/agent/vipcenter')
}, {timeoutInMillisecond: 1000}))

export async function fetchMembershipProfile() {
    const { info } = await fetchMembershipInfo()
    const { avatar, name, user_type } = info
    const isAdvancedMember = user_type === UserType.AdvancedMember
    const isSuperMember = user_type === UserType.SuperMember
    const tipText = {
        [UserType.NormalUser]: '暂未开通VIP，无法享受会员权益',
        [UserType.BasicMember]: '已开通初级会员，享五大会员权益',
        [UserType.AdvancedMember]: '已开通高级会员，享六大会员权益',
        [UserType.SuperMember]: '已开通超级会员，享十大会员权益'
    }[user_type]
    return { name, profilePhoto: avatar || '', tipText, isAdvancedMember, isSuperMember}
}

export async function fetchMembershipStatus() {
    const { info } = await fetchMembershipInfo()
    const { user_type } = info
    const isBasicMember = user_type === UserType.BasicMember
    const isAdvancedMember = user_type === UserType.AdvancedMember
    const isSuperMember = user_type === UserType.SuperMember
    const navigationBarHue = user_type === UserType.AdvancedMember ? 'black' : 'white' as 'black' | 'white'
    const initialMembershipType = {
        [UserType.NormalUser]: UserType.BasicMember,
        [UserType.BasicMember]: UserType.AdvancedMember,
        [UserType.AdvancedMember]: UserType.SuperMember,
        [UserType.SuperMember]: UserType.SuperMember,
    }[user_type] as MembershipType
    return {isAdvancedMember, isSuperMember, navigationBarHue, isBasicMember, initialMembershipType, membershipType: user_type}
}

export async function fetchMembershipPackages() {
    const { vipList, info } = await fetchMembershipInfo()
    const { user_type } = info
    const memberShipPackages = vipList.filter(({user_type: membershipPackageType}) => {
        if (user_type === UserType.SuperMember) return membershipPackageType === UserType.SuperMember
        if (user_type === UserType.AdvancedMember) return membershipPackageType !== UserType.BasicMember
        return true
    })
    return memberShipPackages.map(({good_id, good_name, price, user_type, discount}) => {
        const isAdvancedMembershipPackageType = user_type === UserType.AdvancedMember
        const isSuperMembershipPackageType = user_type === UserType.SuperMember
        return {
            id: good_id, membershipPackageTitle: good_name, price: price / 100, nowPrice: discount / 100, membershipPackageType: user_type, isAdvancedMembershipPackageType, isSuperMembershipPackageType
        }
    })
}

export async function fetchMembershipPackageId(membershipType: API['/agent/vipcenter']['data']['vipList'][number]['user_type']) {
    const {vipList} = await fetchMembershipInfo()
    return vipList.find(({user_type}) => user_type === membershipType)?.good_id
}

export async function updateCustomizeOnlineTime(timeRange: [string, string]) {
    await http.post('/agent/updateRegularOnlineInterval', {regular_online_interval: timeRange.join('-')})
}

export async function updateRadarSwitchStatus(switchStatus: boolean) {
    await http.post('/agent/updateRadarStatus', {radar_status: switchStatus ? 1 : 0})
}

export async function updateAgentOnlineStatus(onlineStatus: AgentOnlineStatus) {
    await http.post('/agent/updateOnlineStatus', {online_status: onlineStatus})
}

export async function fetchMembershipCardInfo() {
    const { info } = await fetchMembershipInfo()
    const { deadline, user_type } = info
    const isAdvancedMember = user_type === UserType.AdvancedMember
    const isSuperMember = user_type === UserType.SuperMember
    const memberExpiryDate = Boolean(deadline) ? dayjs(deadline).format('YYYY/MM/DD') : ''
    const membershipLevel = {
        [UserType.NormalUser]: '',
        [UserType.BasicMember]: '初级会员',
        [UserType.AdvancedMember]: '高级会员',
        [UserType.SuperMember]: '超级会员'
    }[user_type]
    const tipText = {
        [UserType.NormalUser]: '',
        [UserType.BasicMember]: '会员专享五大会员权益',
        [UserType.AdvancedMember]: '会员专享六大会员权益',
        [UserType.SuperMember]: '会员专享十大会员权益'
    }[user_type]
    return {memberExpiryDate, tipText, isAdvancedMember, isSuperMember, membershipLevel}
}

export async function createTradingOrderForMembershipActivation(membershipPackagesId: Extract<API['/pay/prepay']['params'], {order_type: PaymentPurpose.MembershipActivation}>['good_id']): Promise<UniApp.RequestPaymentOptions> {
    const paymentInfo = await http.post('/pay/prepay', {order_type: PaymentPurpose.MembershipActivation, good_id: membershipPackagesId})
    return {...paymentInfo, provider: 'wxpay', orderInfo: ''}
}

export async function updatePolicyDocumentsOfOrder(params: {
    productId: string
    orderId: string
    policyNumber: API['/order/updateinsureinfo']['params']['insure_id']
    policyDocuments: {name: string, path: string}[]
    price: API['/order/updateinsureinfo']['params']['price']
}) {
    const {productId, orderId, policyNumber, policyDocuments, price} = params
    const insure_doc = await Promise.all(policyDocuments.map(async ({name, path}) => ({name, url: await uploadFile(path)})))
    await http.post('/order/updateinsureinfo', {p_id: Number(productId), order_id: orderId, insure_id: policyNumber, insure_doc, price})
}

export async function addPolicyDocumentsOfOrder(params: {
    productId: string
    orderId: string
    policyNumber: API['/order/addinsureinfo']['params']['insure_id']
    policyDocuments: {name: string, path: string}[]
    price: API['/order/addinsureinfo']['params']['price']
    type: string
    productName: string
}) {
    const {productId, orderId, policyNumber, policyDocuments, price, type, productName} = params
    const insure_doc = await Promise.all(policyDocuments.map(async ({name, path}) => ({name, url: await uploadFile(path)})))
    await http.post('/order/addinsureinfo', {p_id: Number(productId), order_id: orderId, insure_id: policyNumber,
        insure_doc, price, type, product_name: productName})
}

export async function fetchProductDetail(productId: string) {
    const product = await http.post('/product/queryone', {id: Number(productId)})
    const { product_img_url, product_name,  } = product
    return {productImage: product_img_url || '', productName: product_name}
}

export async function fetchProductInfo(productId: string) {
    const product = await http.post('/product/queryone', {id: Number(productId)})
    const { product_img_url, product_name } = product
    const insuranceCompanyName = 'insure_company_name' in product ? product.insure_company_name : ''
    const insuranceLiability = 'insure_responsibility' in product ? product.insure_responsibility : ''
    const riskAdvisory = 'risk_warn_content' in product ? product.risk_warn_content : ''
    const terms = 'term_file_url' in product ? product.term_file_url : ''
    const insuranceProductType = 'type' in product ? product.type : ''
    const productPrice = 'price' in product ? product.price : ''
    const isFreeInsurance = 'is_free' in product ? !!product.is_free : false
    return {productImage: product_img_url[0] || '', productName: product_name, insuranceCompanyName, insuranceLiability, riskAdvisory, terms, insuranceProductType, productPicture: product_img_url, productPrice, isFreeInsurance}
}

export async function fetchTotalSales() {
    const totalSales = await http.post('/product/selfTotal')

    return {
        totalSalesAmount: (totalSales['总销售额'] / 100).toLocaleString(),
        policySalesTotalAmount: (totalSales['保单销售总金额'] / 100).toLocaleString(),
        oneOnOneSalesTotalAmount: (totalSales['1V1销售总金额' as const] / 100).toLocaleString()
    }
}

export async function fetchMonthlySales(params: API['/product/selfList']['params']) {
    const {month: time} = params
    const [year, month] = time[0].split('-')
    const daysInMonth = new Date(Number(year), Number(month), 0).getDate();
    const fullMonthSalesData = Array.from({length: daysInMonth}, (_, day) => {
        const date = `${year}-${String(month).padStart(2, '0')}-${String(day + 1).padStart(2, '0')}`;
        return {date, value: 0}
    })
    const sales = await http.post('/product/selfList', params)
    fullMonthSalesData.forEach((salesData) => {
        const index = sales.findIndex(({date}) => {
            return date === salesData.date
        })
        if (index !== -1) salesData.value = Number(sales[index].self_price)
    })
    return fullMonthSalesData.map(({date, value}) => ({date: dayjs(date).format('M月D日'), value: value / 100}))
}


export async function fetchWechatMiniProgramQRCode(params: Pick<API['/service/getQRCode']['params'], 'path'> & {
    codeParams?: API['/service/getQRCode']['params']['params'],
    platformType: API['/service/getQRCode']['params']['platform_type']
}) {
    const { userInfo } = await fetchAgentInformation()
    const { a_id } = userInfo
    const {codeParams = {}, path, platformType} = params
    return await http.post('/service/getQRCode', {params: {agentId: String(a_id), ...codeParams}, path, platform_type: platformType})
}

export async function applicationForWithdrawal(params: {
    agentName: API['/withdrawalApplication/apply']['params']['name']
    amount: API['/withdrawalApplication/apply']['params']['amount']
}) {
    const {agentName:name, amount} = params
    return await http.post('/withdrawalApplication/apply', {name, amount})
}

export async function updateProductSaleStatus(params: {
    id: API['/product/set_on_sale']['params']['id']
    saleOnOrOff: API['/product/set_on_sale']['params']['is_on_sale']
}) {
    const {id, saleOnOrOff: is_on_sale} = params
    await http.post('/product/set_on_sale', {is_on_sale, id})
}

export async function updateInsuranceProduct(params: {
    insuranceProductType: TypesOfInsuranceProduct
    insuranceCompanyName: InsuranceProduct['insure_company_name']
    terms?: InsuranceProduct['term_file_url']
    riskAdvisory?: InsuranceProduct['risk_warn_content']
    productPrice: InsuranceProduct['price']
    productPicture?: InsuranceProduct['product_img_url']
    productName: InsuranceProduct['product_name']
    insuranceLiability: InsuranceProduct['insure_responsibility']
    isFreeInsurance?: boolean,
    id: string
}) {
    const {
        insuranceProductType, insuranceCompanyName,
        terms, riskAdvisory, productPicture, productPrice, productName,
        insuranceLiability, isFreeInsurance, id
    } = params
    let term_file_url: string | undefined
    if (terms) {
        if (terms.startsWith('https')) {
            term_file_url = terms
        } else {
            term_file_url = await uploadFile(terms)
        }
    }
    let product_img_url: string[] = []
    if (productPicture && productPicture.length > 0) {
        const productPicturesUploadPromises = productPicture.map(pic =>
            pic.startsWith('https') ?
                Promise.resolve(pic) :
                uploadFile(pic)
        )
        product_img_url = await Promise.all(productPicturesUploadPromises)
    }
    const updateData: any = {
        type: insuranceProductType,
        insure_company_name: insuranceCompanyName,
        price: productPrice,
        product_name: productName,
        insure_responsibility: insuranceLiability,
        is_free: isFreeInsurance ? 1 : 0,
        id
    }
    if (term_file_url) updateData.term_file_url = term_file_url
    if (riskAdvisory) updateData.risk_warn_content = riskAdvisory
    if (product_img_url.length > 0) updateData.product_img_url = product_img_url

    await http.post('/product/update', updateData)
}

export async function getMiniAppQRCode(params: {
    platformType: 1 | 2,
    pagePath: string,
    sendData?: Record<string, any>
}): Promise<string> {
    const { userInfo } = await fetchAgentInformation()
    const { a_id } = userInfo
    const {platformType, pagePath, sendData} = params
    return http.post('/service/getQRCode', {platform_type: platformType, path: pagePath, params: {shareUid: String(a_id), ...sendData}})
}

export async function professionalLicenseOcr(licenseUrl: string) {
  return await http.post('/agent/professional_license_ocr', {url: licenseUrl})
}

export async  function deletePolicyDetail(params: {
    orderId: string,
    id: number
}) {
    const { orderId, id } = params
    return await http.post('/order/deleteInsureInfo', {order_id: orderId, id})
}

export async function updatePolicyDocumentsOfOrderV2(params: {
    policyId: number,
    productId: string
    orderId: string
    policyNumber: API['/order/updateInsureInfo_v2']['params']['insure_id']
    policyDocuments: {name: string, path: string}[]
    price: API['/order/updateInsureInfo_v2']['params']['price']
    type: string
    productName: string
}) {
    const {productId, orderId, policyNumber, policyDocuments, price, policyId, type, productName} = params
    const insure_doc = policyDocuments.some((item) => item.path.indexOf('http://tmp/') > -1) ? await Promise.all(policyDocuments.map(async ({name, path}) => ({name, url: await uploadFile(path)}))) : policyDocuments.map(({name, path}) => ({name, url: path}))
    await http.post('/order/updateInsureInfo_v2', {id: policyId, p_id: Number(productId), order_id: orderId, insure_id: policyNumber, insure_doc, price, type, product_name: productName})
}