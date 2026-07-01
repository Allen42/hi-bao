import {
    type AxiosInstanceWithAPI as CommonAxiosInstanceWithAPI,
    CertificateType,
    type Location, type MembershipType, type NonNullableMembers, type NullableMembers,
    type Pageable,
    type Pagination, UserType, type CommonAPI
} from "@/types/common";

export type API = CommonAPI & {
    '/agent/login': {
        params: {
            /** 微信小程序手机号认证的临时凭证 */
            phone_code?: string
            /** 微信小程序临时登录凭证 */
            js_code: string
            /** 通过邀请二维码或者链接进入小程序的 */
            share_uid?: string
        }
        data: {
            /** 数据接口的请求凭证 */
            token: string
            /** 腾讯云即时通信用户ID */
            im_user_id: string
            /** 腾讯云即时通信临时凭证 */
            usersig: string
            /** 代理人ID*/
            a_id: number
        }
    }
    /** 代理人实名认证。“3号”验证：手机号（通过手机号认证提前获取到）、真实姓名、证件号码（身份证或居住证） */
    '/agent/realcheck': {
        params: {
            /** 真实姓名 */
            name: string
            /** 证件号码（身份证或居住证） */
            idCard: string
            /** 证件类型。1 = 身份证；2 = 居住证 */
            id_card_type: CertificateType
        }
        data: void
    }
    /** 获取代理人专业认证中的所属公司选项列表 */
    '/service/companylist': {
        params: void
        /** 所属公司选项列表 */
        data: {
            /** 公司序号 */
            number: number
            /** 公司名称 */
            company: string
        }[]
    }
    /** 获取获客好文列表 */
    '/article/list': {
        params: Pagination<{
            type: ArticleType
        }>
        data: Pageable<{
            /** 文章ID*/
            article_id: number
            /** 文章链接*/
            article_url: string
            /** 文章图片*/
            pic_url: string
            /** 文章概要*/
            summary: string
            /** 文章标题*/
            title: string
            /** 发布时间*/
            publish_time: string
        }>
    }
    /** 代理人创建服务或产品 */
    '/product/add': {
        params: Omit<OneOnOneCelebrityConsultationService, 'id'> | Omit<InsuranceProduct, 'id'>
        data: void
    }
    /** 获取保险产品信息 */
    '/product/inventory': {
        params: {
            /** 公司名称 */
            companyName: string
            /** 产品名称 */
            productName: string
            /** 产品类型 暂时传空 */
            type: string
            /** 产品子类型 */
            sub_type: string
        }
        data: {
            /** 公司名称 */
            insure_company_name: string
            /** 产品名称 */
            product_name: string
            /** 产品状态 */
            status: string
            /** 产品子类型 */
            sub_type: string
            /** 产品子类型 */
            type: string
        }[]
    }
    /** 更新代理人个人信息 */
    '/agent/updateInfo': {
        params: Partial<{
            /** 代理人所属公司名 */
            company: string
            /** 入职时间。例：“2024-10-11” */
            entry_time: string
            /** 职级 */
            rank: string
            /** 个人标签 */
            tags: string[]
            /** 个人简介/自我介绍 */
            introduce: string | null
            /** 真实名片图片地址 */
            bus_card_url: string
            /** 从业执照 */
            bus_license_url: string
            /** 是否可以销售车险 0未选 1是 2否 */
            car_insurance: 0 | 1 | 2
            /** 是否可以宠物险 0未选 1是 2否 */
            pet_insurance: 0 | 1 | 2
            doc: {
                /** 文档类型 */
                type: AuthenticationInfoType
                /** 该信息项选中的值 */
                sub_type?: string
                /** 图片或文档的网络地址 */
                file_url: string[]
            }[]
            /** 代理人头像*/
            avatar: string
        }>
        data: void
    }
    /** 我的钱包 获取收入合计 */
    '/agent/incomesummary': {
        params: {
            /** 筛选的年月时间 例：2024-09 */
            month: string
        }
        data: {
            info: {
                /** 总资产 单位：分*/
                coin: number
            }
            listWaitUserConfirm?: {
                package_info: string,
                mchid: string
            }[]
            list: {
                /** 收入类型 */
                order_type: TradeType
                /** 该收入项的金额汇总 单位：分*/
                total_price: string
            }[]
        }
    }
    /** 我的钱包 获取收入明细 */
    '/agent/incomelist': {
        params: Pagination<{
            /** 筛选的年月时间 例：2024-09 */
            month: string
            /** 查询的收入类型 2是1v1咨询服务，3是打赏收入 */
            order_type: TradeType
        }>
        data: {
            info: {
                /** 总资产 单位：分*/
                coin: number
            },
            listWaitUserConfirm?: {
                package_info: string,
                mchid: string
            }[]
        } & Pageable<{
            /** 该支出项的类型 */
            order_type: TradeType
            /** 该支出项的订单号*/
            out_trade_no: string
            /** 交易日期 例：2024-09-11T07:54:19.000Z*/
            pay_time: string
            /** 收入金额 单位：分*/
            price: number
            /** 打赏/购买产品的用户的昵称 */
            pay_name: string
        }>
    }
    /** 我的钱包 获取支出明细 */
    '/agent/expenses': {
        params: Pagination<{
            /** 筛选的年月时间 例：2024-09 */
            month: string
        }>
        data: {
            info: {
                /** 总资产 单位：分*/
                coin: number
            }
        } & Pageable<{
            /** 该支出项的类型 */
            order_type: TradeType
            /** 该支出项的订单号*/
            out_trade_no: string
            /** 该支出项的名称 例：初级会员*/
            info: string
            /** 交易日期 例：2024-09-11T07:54:19.000Z， null表示没有充值该会员*/
            pay_time: string | null
            /** 会员到期日期 例：2024-09-11T07:54:19.000Z*/
            deadline: string | null
            /** 支出金额 单位：分*/
            price: number
            /** 退款申请相关信息 当该订单没有申请退款时为null*/
            refundApply: {
                /** 退款申请的状态 0代表退款中 2代表退款完成*/
                status: RefundApplyStatus
            } | null
        }>
    }
    /** 对订单申请退款 */
    '/agent/refundApply': {
        params: {
            /** 订单号 */
            out_trade_no: string
        }
        data: void
    }
    /** 获取首页相关信息*/
    '/agent/main': {
        params: void
        data: {
            /** 代理人Id */
            a_id: number
            /** 首页顶部的背景图*/
            bus_card_url: string
            /** 代理人头像*/
            avatar: string | null
            /** 代理人姓名*/
            name: string
            user_type: UserType
            /** 个人标签*/
            tags: string[] | null
            /** 获客数量*/
            service_uv: number
            /** 进行中的订单数*/
            excuting_order_num: number
            /** 访客列表*/
            visitInfo: {
                /** 访客数量*/
                visit_uv: string
                /** 访客信息*/
                recent_visit: {
                    avatar: string | null
                }[]
            }
            /** 个人简介*/
            introduce: string | null
            /** 判断时是否实名认证 */
            id_card_type: number | null
            /** 货架管理的产品信息*/
            product: InsuranceProductsInShelfManagement[]
            /** 专业认证材料数据 */
            doc: {
                /** 文档类型 */
                type: AuthenticationInfoType
                /** 该信息项选中的值 */
                sub_type?: string,
                /** 图片或文档的网络地址 */
                file_url: string[]
            }[]
            /** 系统通知 */
            notification: {
                /** 系统消息 */
                msg: string
                /** 系统消息链接 */
                link: string
            }

        } & Pick<API['/agent/info']['data'], 'check_status' | 'check_fail_reason'>
    }
    /** 获取产品列表*/
    '/product/list': {
        params: void
        data: InsuranceProductsInShelfManagement[]
    }
    /** 更新用户位置信息*/
    '/agent/updatelocation': {
        params: Location
        data: {
            /** 用户所在省份*/
            province: string
            /** 用户所在城市*/
            city: string
        }
    }
    /** 获取客户列表 */
    '/conversationgroup/customGroup': {
        params: {
            group_type: CustomerClassification
        }
        data: {
            /** 用户ID */
            u_id: number
            /** 即时通信用户ID */
            im_user_id: string
            /** 用户昵称 */
            nickname: string | null
            /** 用户头像 */
            avatar: string | null
            /** 最近一次会话时间 */
            last_chat_time?: string
        }[]
    }
    /** 获取待抢单需求相关数据*/
    '/userneed/list': {
        params: void
        data: {
            agent: {
                /** 代理人之前设置的定时上线时间范围。null 表示从未设置过 */
                regular_online_interval: string | null
                /** 雷达开关状态 0关闭 1开启 */
                radar_status: 0 | 1
            }
            /** 是否可加速冷却 */
            can_unlock: boolean
            list: (Pick<Location, 'longitude' | 'latitude'> & {
                /** 订单用户的账号Id*/
                u_id: number
                /** 待抢订单ID*/
                need_id: number
                /** 发布待抢订单用户的昵称*/
                nickname: string | null
                /** 发布待抢订单用户的头像*/
                avatar: string | null
                /** 待抢订单发布时间*/
                publish_time: string
                /** 待抢订单需求产品*/
                insure_type: string
                /** 待抢订单保障对象*/
                insured_people: string
                /** 发布待抢订单用户的职业*/
                post: string
                /** 腾讯云即时通信用户ID */
                im_user_id: string
                /** 保险预算 */
                budget: string | null
                /** 其他补充需求 */
                other: string | null
            })[]
        }
    }
    /** 获取访客数据*/
    '/agent/visitedRecord': {
        params: Pagination<{
            /** 查询类型， 1按天查询*/
            type: 1
            /** 查询日期， type=1时可填，格式: ["YYYY-MM-DD","YYYY-MM-DD"], 例如：["2024-07-14","2024-07-18"]，不传筛选全部数据*/
            date?: string[]
        } | {
            /** 查询类型， 2按月查询*/
            type: 2
            /** 查询月份， type=2时可填，格式: ["YYYY-MM","YYYY-MM"]， 例如：["2024-06","2024-07"]，不传筛选全部数据*/
            month?: string[]
        }>
        data: Pageable<{
            /** 访问日期*/
            subkey: string
            /** 访问人数*/
            uv: number
            /** 访问次数*/
            pv: number
        }>
    }
    /** 获取专家资料（我的名片）数据*/
    '/agent/cardInfo': {
        params: {
            /** 代理人ID*/
            a_id: number
            /** 返回值是否包括专家的全部产品信息，为true时返回值会存在product字段*/
            takeProduct: boolean
        }
        data: {
            userInfo: Agent
            /** 用户印象评价*/
            impression: {
                /** 印象评价ID*/
                id: number
                /** 印象评价文本*/
                impression: string
                /** 印象评价次数*/
                like_count: number
                /** 当前账号是否已点赞该印象*/
                is_like: boolean
            }[]
            /** 代理人推荐产品*/
            recommendProduct: (InsuranceProduct | OneOnOneCelebrityConsultationService)[]
            /** 代理人全部产品*/
            product?: (InsuranceProduct | OneOnOneCelebrityConsultationService)[]
        }
    }
    /** 获取客户信息详情 */
    '/conversationgroup/customdetail': {
        params: {
            /** 客户的用户ID */
            u_id: number
        }
        data: {
            avatar: string | null
            nickname: string | null
            phone: string | null
            /** 客户来源。例：“1V1咨询” */
            source?: string | null
            /** 客户性别。0 = 女，1 = 男 */
            gender: 0 | 1 | null
            /** 客户生日。例：1999-07-24 */
            birthday: string | null
            /** 该客户的家庭成员数量 */
            family_size?: number | null
            address: string | null
            /** 有意向的产品名称 */
            intent_product?: string | null
            /** 成交的产品名称 */
            deal_product: string | null
            /** 代理人对客户的备注信息 */
            notes?: string | null
            /** 该客户与代理人的最后对话时间。例："2024-07-31T11:13:47.000Z" */
            last_chat_time?: string
            /** 该客户访问代理人首页的次数。例：“1”、“2” */
            visit_cot: string
            /** 是否星标分组下的客户 */
            is_star: 0 | 1
        }
    }
    /** 切换指定客户的星标状态 */
    '/conversationgroup/toggleStar': {
        params: {
            /** 客户的用户ID */
            u_id: number
        }
        data: void
    }
    /** 修改客户的备注信息 */
    '/conversationgroup/updateCustomRecord': {
        params: {
            /** 客户的用户ID */
            u_id: number
        } & Partial<NonNullableMembers<Pick<API['/conversationgroup/customdetail']['data'], 'notes' | 'gender' | 'family_size' | 'address' | 'birthday' | 'intent_product'>>>
        data: void
    }
    /** 获取我的名片页面用户评价列表*/
    '/order/remarklist': {
        params: Pagination<{
            /** 代理人ID*/
            a_id: number
        }>
        data: Pageable<{
            /** 评价对应的订单ID*/
            order_id: string
            /** 评价内容*/
            remark: string
            /** 评价时间*/
            remark_time: string
            /** 评价用户昵称*/
            nickname: string
            /** 是否匿名, 0为非匿名， 1为匿名*/
            is_hide_name: 0 | 1
            /** 评价用户头像*/
            avatar: string | null
            /** 评价评分*/
            score: string
        }>
    }
    /** 获取代理人的账号信息 */
    '/agent/info': {
        params: void
        data: NullableMembers<{
            phone: string
            /** 证件号码 */
            id_card: string
        } & Pick<API['/agent/realcheck']['params'], 'name' | 'id_card_type'>
            & Required<Pick<API['/agent/updateInfo']['params'], 'company' | 'entry_time' | 'rank' | 'bus_license_url' | 'bus_card_url'>>
        > & Required<Pick<API['/agent/updateInfo']['params'], 'doc'>> & {
            /** 审核状态 */
            check_status: AuthenticationAuditStatus
            /** 审核结果 */
            check_fail_reason: string | null
            /** 审核提交时间 */
            check_submit_time: string | null
            /** 工作年限 */
            work_year: string | null
            /** 执照编号 */
            bus_license_code: string | null
            /** 是否车险销售 0未选 1是 2否 */
            car_insurance: 0 | 1 | 2
            /** 是否宠物保险销售 0未选 1是 2否 */
            pet_insurance: 0 | 1 | 2
            /** 是否中介保险公司 1是 0否 */
            is_intermediary: 0 | 1
        }
    }
    /** 批量查询代理人或客户的腾讯云IM即时通信账号相关信息 */
    '/conversationgroup/infolist': {
        params: {
            /** 要批量查询的代理人或客户的腾讯云IM即时通信用户ID */
            im_user_ids: string[]
        }
        data: ({
            nickname: string | null
            avatar: string | null
            /** 是否为代理人的星标客户，或是否为明星代理人 */
            is_star: 0 | 1
            u_id?: number
            a_id?: number
        } | null)[]
    }
    /** 删除产品*/
    '/product/del': {
        params: {
            /** 删除的产品ID*/
            ids: string[]
        }
        data: void
    }
    /** 置顶产品*/
    '/product/totop': {
        params: {
            /** 置顶的产品ID*/
            ids: string[]
        }
        data: void
    }
    /** 加速冷却抢单功能 */
    '/userneed/hourunlock': {
        params: void
        data: void
    }
    /** 代理人抢单 */
    '/userneed/rob': {
        params: Pick<API['/userneed/list']['data']['list'][number], 'need_id'>
        data: void
    }
    /** 获取用户会员状态*/
    '/agent/vipcenter': {
        params: void
        data: {
            /** 用户信息*/
            info: {
                /** 用户ID*/
                a_id: number
                /** 用户头像*/
                avatar: string | null
                /** 会员到期时间*/
                deadline: string | null
                /** 用户姓名*/
                name: string | null
                /** 用户类型*/
                user_type: UserType
            }
            /** 不同等级会员套餐开通信息*/
            vipList: {
                /** 套餐ID*/
                good_id: number
                /** 套餐名称*/
                good_name: string
                /** 套餐价格，单位分（原来的价格）*/
                price: number
                /** 套餐价格，单位分（现在的价格）*/
                discount: number
                /** 套餐对应会员类型*/
                user_type: MembershipType
            }[]
        }
    }
    /** 更新定时上线时间范围 */
    '/agent/updateRegularOnlineInterval': {
        params: {
            /** 上线时间范围。例："08:00-24:00"，表示上午8时到下午12时 */
            regular_online_interval: string
        }
        data: void
    }
    /** 更新代理人当前的在线状态 */
    '/agent/updateOnlineStatus': {
        params: {
            /** 在线状态 */
            online_status: AgentOnlineStatus
        }
        data: void
    }
    /** 更新订单的保单信息 */
    '/order/updateinsureinfo': {
        params: {
            order_id: string
            /** 订单包含的保单号 */
            insure_id: string
            /** 订单包含的产品ID */
            p_id: number
            /** 订单价格。单位：分（人民币） */
            price: number
            /** 保单文档列表 */
            insure_doc: {
                /** 保单文档的文件名 */
                name: string
                /** 保单文档的资源链接 */
                url: string
            }[]
        }
        data: void
    }
    /** 更新订单的保单信息 */
    '/order/updateInsureInfo_v2': {
        params: {
            id: number
            order_id: string
            /** 订单包含的保单号 */
            insure_id: string
            /** 订单包含的产品ID */
            p_id: number
            /** 订单价格。单位：分（人民币） */
            price: number
            /** 保单文档列表 */
            insure_doc: {
                /** 保单文档的文件名 */
                name: string
                /** 保单文档的资源链接 */
                url: string
            }[]
            type: string
            product_name: string
        }
        data: void
    }
    /** 添加订单的保单信息 */
    '/order/addinsureinfo': {
        params: {
            order_id: string
            /** 订单包含的保单号 */
            insure_id: string
            /** 订单包含的产品ID */
            p_id: number
            /** 订单价格。单位：分（人民币） */
            price: number
            /** 保单文档列表 */
            insure_doc: {
                /** 保单文档的文件名 */
                name: string
                /** 保单文档的资源链接 */
                url: string
            }[]
            /** 保险的类型 */
            type: string
            product_name: string
        }
        data: void
    }
    /** 刪除加订单的保单信息 */
    '/order/deleteInsureInfo': {
        params: {
            id: number
            order_id: string
        }
        data: void
    }
    /** 获取产品详情*/
    '/product/queryone': {
        params: {
            /** 产品ID*/
            id: number
        }
        data: (InsuranceProduct | OneOnOneCelebrityConsultationService) & {
            agent: Agent
        }
    }
    /** 获取总销售额交易数据*/
    '/product/selfTotal': {
        params: void
        /** 3个销售金额单位都是 分(人民币) */
        data: Record<"总销售额" | "保单销售总金额" | "1V1销售总金额", number>
    }
    /** 获取月销售额交易数据*/
    '/product/selfList': {
        params: {
            /** 销售额类型*/
            type: SalesType
            /** 销售额时间段，例：["2024-07"]*/
            month: string[]
        }
        data: {
            /** 日期，例："2024-08-29"*/
            date: string
            /** 当日销售额，单位 分，例：20000*/
            self_price: string
        }[]
    }
    /** 钱包-提现申请*/
    '/withdrawalApplication/apply': {
        params: {
            /** 代理人姓名*/
            name: string,
            /** 提现金额 单位：分 人民币*/
            amount: number
        }
        data: {
            package_info: string,
            mchid: string
        }
    }
    /** 设置雷达开关*/
    '/agent/updateRadarStatus': {
        params: {
            /** 雷达开关 0关闭，1开启*/
            radar_status: 0 | 1
        }
        data: void
    }
    /** 专业认证审核不通过时 进行申诉*/
    '/agent/certificationRepresent': {
        params: void
        data: void
    }
    /** 上下架产品 */
    '/product/set_on_sale': {
        params: {
            id: number,
            /** 上架或下架 0下架，1上架*/
            is_on_sale: 0 | 1
        }
        data: void
    }
    /** 代理人修改服务或产品 */
    '/product/update': {
        params: Omit<OneOnOneCelebrityConsultationService, 'id'> | Omit<InsuranceProduct, 'id'> & {id: string}
        data: void
    }
    /** 专业认证-基础 */
    '/agent/professional_step1_base': {
        params: Partial<{
            /** 代理人所属公司名 */
            company: string
            /** 工作年限 */
            work_year: string
            /** 职级 */
            rank: string
            /** 从业执照 */
            bus_license_url: string
            /** 从业执照编号 */
            bus_license_code: string
            /** 是否可以销售车险 0未选 1是 2否 */
            car_insurance: 0 | 1 | 2
            /** 是否可以宠物险 0未选 1是 2否 */
            pet_insurance: 0 | 1 | 2
            doc: {
                /** 文档类型 */
                type: AuthenticationInfoType
                /** 该信息项选中的值 */
                sub_type?: string
            }[]
        }>
        data: void
    }
    /** 从业执照ocr识别 */
    '/agent/professional_license_ocr': {
        params: {
            url: string
        }
        data: string
    }
    /** 专业认证 补充材料 */
    '/agent/professional_step2_doc': {
        params: {
            /** 代理人所属公司名 */
            company?: string
            /** 工作年限 */
            work_year?: string
            /** 职级 */
            rank?: string
            /** 从业执照 */
            bus_license_url?: string
            /** 从业执照编号 */
            bus_license_code?: string
            /** 是否可以销售车险 0未选 1是 2否 */
            car_insurance?: 0 | 1 | 2
            /** 是否可以宠物险 0未选 1是 2否 */
            pet_insurance?: 0 | 1 | 2
            doc: {
                /** 文档类型 */
                type: AuthenticationInfoType
                /** 该信息项选中的值 */
                sub_type?: string,
                /** 图片或文档的网络地址 */
                file_url: string[]
            }[]
        }
        data: void
    }
}

export enum AgentOnlineStatus {
    Offline = 0,
    Online = 1
}

export type OneOnOneCelebrityConsultationService = {
    /** 产品ID*/
    id: number
    type: '1V1明星咨询服务'
    /** 代理人ID */
    a_id: number
    /** 产品ID*/
    p_id: number
    /** 代理人 */
    agent: {
        /** 专业评分 */
        service_score: string
        /** 代理人腾讯im账号 */
        im_user_id: string
        /** 代理人标签 */
        tags: string[]
    }
    /** 产品或服务的名称 */
    product_name: string
    /** 产品或服务的封面图 */
    product_img_url: string[]
    /** 产品或服务的单价。单位：分 */
    price: number
    /** 是否限时免费。0：付费；1：免费 免费的咨询无需支付但需要创建【限免订单】*/
    is_free_current: 0 | 1
    /** 该咨询是否已购买过 */
    is_excuting: boolean
    /** 保险公司名称 */
    insure_company_name?: string
    /** 保险责任 */
    insure_responsibility?: string
    /** 风险提示 */
    risk_warn_content?: string
    /** 条款 */
    term_file_url?: string
    /** 是否赠险。0 = 否；1 = 是 */
    is_free?: 0 | 1
}

export type InsuranceProduct = Pick<OneOnOneCelebrityConsultationService, 'id' | 'product_name' | 'price' | 'product_img_url'> & {
    type: TypesOfInsuranceProduct
    /** 保险公司名称 */
    insure_company_name: string
    /** 条款 */
    term_file_url: string
    /** 风险提示 */
    risk_warn_content: string
    /** 保险责任 */
    insure_responsibility: string
    /** 是否赠险。0 = 否；1 = 是 */
    is_free: 0 | 1
}

export type InsuranceProductsInShelfManagement = Pick<InsuranceProduct, 'product_name' | 'product_img_url' | 'price'> & {
    /** 产品类型*/
    type: TypesOfInsuranceProduct | TypesOfServiceProduct
    /** 产品ID*/
    id: number
    /** 浏览过产品的人数*/
    visit_uv: number
    /** 产品介绍*/
    productIntroduction: string
    /** 是否上架 1为上架 0为下架 */
    is_on_sale: 0 | 1
}

type Agent = {
    /** 代理人ID*/
    a_id: number
    /** 腾讯云即时通信用户ID */
    im_user_id: string
    /** 手机号码*/
    phone: string
    /** 代理人姓名*/
    name: string | null
    /** 代理人头像*/
    avatar: string | null
    /** 代理人公司*/
    company: string | null
    /** 代理人个人标签*/
    tags: string[] | null
    /** 代理人个人评分*/
    service_score: string
    /** 代理人服务客户数量*/
    service_uv: string | null
    /** 代理人从业年限*/
    work_year: number
    /** 用户类型*/
    user_type: UserType
    /** 代理人执业编号*/
    bus_license_code: string | null
    /** 代理人个人简介*/
    introduce: string | null
    /** 代理人个人荣誉*/
    honor?: string[]
    /** 专业认证状态 */
    check_status: number | null
}


export const typesOfInsuranceProduct = [
    '人寿保险-定期寿险', '人寿保险-终身寿险', '人寿保险-两全保险', '年金保险-养老年金', '年金保险-非养老年金', '健康保险-个人税收优惠型健康险',
    '健康保险-疾病保险', '健康保险-医疗保险', '健康保险-失能收入损失保险', '健康保险-护理保险', '健康保险-医疗意外保险', '意外伤害保险', '委托管理业务'
] as const
export type TypesOfInsuranceProduct = typeof typesOfInsuranceProduct[number]

export type TypesOfServiceProduct = '1V1明星咨询服务'

export enum CustomerClassification {
    StarCustomers = 1,
    PotentialCustomers = 2,
    TradedCustomers = 3,
    AssociatedCustomers = 4
}

export enum ArticleType {
    /** 最新好文*/
    LatestArticles = 1,
    /** 运营推荐*/
    RecommendArticles = 2
}

export enum SalesType {
    /** 保单销售额*/
    policySales = 2,
    /** 1V1订单服务销售额*/
    oneOnOneSales = 3
}

export enum TradeType {
    /** 1v1专家咨询*/
    OneToOneExpertConsultation = 2,
    /** 打赏*/
    Reward = 3
}

export enum RefundApplyStatus {
    /** 退款申请中*/
    PendingRefund = 0,
    /** 退款成功*/
    RefundSuccessful = 2
}

export enum AuthenticationInfoType {
    /** 学历 */
    EducationBackground = 1,
    /** 继续率 */
    RetentionRate = 2,
    /** 外部荣誉 */
    ExternalHonor = 3,
    /** 特殊资质 */
    SpecialQualification = 4,
    /** 年收入 */
    AnnualIncome = 5,
    /** 从业年限 */
    yearsOfExperience = 6,
    /** 当前职级 */
    currentJobLevel = 7,
}

export enum AuthenticationAuditStatus {
    /** 未提交 */
    NotSubmitted = 0,
    /** 审核中 */
    Pending = 1,
    /** 已审核（待补充资料） */
    ReviewedPendingSupplements = 2,
    /** 审核不通过 */
    Rejected = 3,
    /** 审核通过 */
    Approved = 4,
}

export enum AuthenticationStatus {
    /** 未实名认证、未专业认证 */
    NOT_AUTHENTICATED = 0,
    /** 已实名认证、未专业认证 */
    REAL_NAME_ONLY = 1,
    /** 未实名认证、已专业认证 */
    PROFESSIONAL_ONLY = 2,
    /** 已实名认证、已专业认证 */
    FULLY_AUTHENTICATED = 3
}

export type AxiosInstanceWithAPI = CommonAxiosInstanceWithAPI<API>