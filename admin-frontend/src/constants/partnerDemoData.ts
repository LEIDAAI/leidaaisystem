/**
 * 合作管理（对齐前台 /partner「生态合作」页）演示数据。
 * 合作商目录 7 个分组 / 124 家合作商、合作介绍 6 类合作方向 / 4 步合作流程 / 4 类开放合作对象 / 6 个覆盖平台 / 商务合作联系方式，
 * 均取自前台 PartnerPage 与 partnerDirectory.js（name / desc / logo / href）；后台演示页在此基础上提供新增 / 编辑 / 停用 / 删除等管理能力。
 */
export interface PartnerGroupSeed { id: string; name: string; desc: string }
export interface PartnerSeed { name: string; desc: string; logo: string; href: string }
export interface PartnerDirectionSeed { icon: string; title: string; desc: string }
export interface PartnerStepSeed { title: string; desc: string }
export interface PartnerPlatformSeed { name: string; logo: string }
export interface PartnerContactSeed {
  /** 合作介绍页签副标题 */
  introSub: string
  /** 头图主标题第一行（普通字重）与第二行（强调） */
  heroLead: string
  heroStrong: string
  /** 头图副标题 */
  heroDesc: string
  /** 商务合作联系方式 */
  serviceTime: string
  site: string
  kfQr: string
  kfNote: string
  groupQr: string
  groupNote: string
}

/** 合作商目录分组（前台左侧分类锚点，按 sort 升序展示） */
export const PARTNER_GROUP_SEEDS: PartnerGroupSeed[] = [{"id":"platform","name":"电商平台","desc":"主流跨境电商与内贸批发平台，已接入或开放生态合作"},{"id":"browser","name":"防关联浏览器","desc":"多账号安全隔离与指纹环境管理工具"},{"id":"media","name":"电商资讯","desc":"跨境电商行业资讯、政策解读与趋势观察"},{"id":"nav","name":"电商导航","desc":"跨境卖家常用工具与网站导航入口"},{"id":"erp","name":"ERP","desc":"多平台店铺管理、订单处理与进销存系统"},{"id":"service","name":"跨境服务","desc":"支付收款、国际物流、海外仓、知识产权与合规服务"},{"id":"tool","name":"跨境工具","desc":"选品分析、关键词、流量与运营效率工具"}]

/** 各分组下的合作商（key = 分组 id；顺序即前台默认展示顺序） */
export const PARTNER_SEEDS: Record<string, PartnerSeed[]> = {
  "platform": [
    {
      "name": "1688",
      "desc": "全球知名的B2B电子商务网上贸易平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/1688.png",
      "href": "https://www.1688.com/"
    },
    {
      "name": "亚马逊",
      "desc": "知名跨境电商平台，提供海量商品选择",
      "logo": "https://obs.dianleida.net/official-web/images/friend/amazon.png",
      "href": "https://www.amazon.com/"
    },
    {
      "name": "阿里国际",
      "desc": "全球知名的B2B在线交易与市场拓展平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/alibaba.png",
      "href": "https://www.alibaba.com/"
    },
    {
      "name": "Temu",
      "desc": "聚焦高性价比商品，快速拓展全球市场",
      "logo": "https://obs.dianleida.net/official-web/images/friend/temu.png",
      "href": "https://www.temu.com/"
    },
    {
      "name": "TikTok",
      "desc": "集短视频、直播、购物于一体的新型电商平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/tiktokshopglobalselling.png",
      "href": "https://www.tiktokshopglobalselling.com"
    },
    {
      "name": "TikTok Ads",
      "desc": "触达 TikTok 全球庞大且高度活跃的用户群体",
      "logo": "https://obs.dianleida.net/dld/admin/2026-11-11/630726a409a24e6180d602d0309bb294.jpg",
      "href": "https://getstartedtiktok.partnerlinks.io/og59qx0jzo2d"
    },
    {
      "name": "Shopee",
      "desc": "东南亚知名跨境电商平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/shopee.png",
      "href": "https://shopee.com/"
    },
    {
      "name": "SHEIN",
      "desc": "全球知名的跨境快时尚在线零售商",
      "logo": "https://obs.dianleida.net/official-web/images/friend/shein.png",
      "href": "https://www.shein.com/"
    },
    {
      "name": "速卖通",
      "desc": "阿里巴巴旗下面向全球市场的在线交易平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/aliexpress.png",
      "href": "https://login.aliexpress.com/"
    },
    {
      "name": "淘宝",
      "desc": "淘，我喜欢",
      "logo": "https://obs.dianleida.net/official-web/images/friend/taobao.png",
      "href": "https://www.taobao.com/"
    },
    {
      "name": "拼多多",
      "desc": "新电商开创者，拼着买，才便宜",
      "logo": "https://obs.dianleida.net/dld/admin/2025-04-09/36d860d893f3421a89a10e8dd34c0283.jpg",
      "href": "https://www.pinduoduo.com/"
    }
  ],
  "browser": [
    {
      "name": "比特浏览器",
      "desc": "比特浏览器多开账号防关联，免费10个环境。",
      "logo": "https://obs.dianleida.net/dld/admin/2025-04-23/a3bb55d30b6845d5be5c9949255abedf.jpg",
      "href": "https://www.bitbrowser.cn/?code=5df4f4ec"
    },
    {
      "name": "紫鸟浏览器",
      "desc": "账号安全管理系统，为账号提供安全独立环境与管理权限",
      "logo": "https://obs.dianleida.net/official-web/images/friend/ziniao.png",
      "href": "https://www.ziniao.com/?from=dianleida&utm_source=dianleida"
    },
    {
      "name": "AdsPower指纹浏览器",
      "desc": "跨境出海多账号安全管理专家",
      "logo": "https://obs.dianleida.net/official-web/images/friend/adspower.png",
      "href": "https://share.adspower.net/BDdianleida"
    },
    {
      "name": "云登指纹浏览器",
      "desc": "免费的跨境账号安全管理专家",
      "logo": "https://obs.dianleida.net/official-web/images/friend/yunlogin.png",
      "href": "https://www.yunlogin.com?linkuuid=CB"
    },
    {
      "name": "飞跨浏览器",
      "desc": "下店快，上手快，网速快，服务快",
      "logo": "https://obs.dianleida.net/official-web/images/friend/feikua.png",
      "href": "https://www.feikua.net/?website=dianleida&type=e"
    },
    {
      "name": "Hubstudio",
      "desc": "安全&高效管理TikTok账号，为您的生意保驾护航",
      "logo": "https://obs.dianleida.net/official-web/images/friend/hubstudio.png",
      "href": "https://www.hubstudio.cn/?hub=dianleida"
    },
    {
      "name": "火豹浏览器",
      "desc": "火豹浏览器，专业的跨境电商平台安全专家！",
      "logo": "https://obs.dianleida.net/official-web/images/friend/firebrowser.png",
      "href": "https://www.firebrowser.cn/?code=KF42LUJXPY"
    },
    {
      "name": "候鸟指纹浏览器",
      "desc": "多账号防关联浏览器，为每个账号提供独立的浏览器运行环境",
      "logo": "https://obs.dianleida.net/dld/admin/2025-04-15/6defce2e2ddb4852b54022337ee80961.jpg",
      "href": "https://www.mbbrowser.com"
    },
    {
      "name": "MuLogin指纹浏览器",
      "desc": "跨境防关联指纹浏览器，支持免费试用",
      "logo": "https://obs.dianleida.net/official-web/images/friend/mulogin.png",
      "href": "https://www.mulogin.com/?ref=dianleida"
    },
    {
      "name": "跨境卫士浏览器",
      "desc": "跨境卫士专注跨境电商多账号安全出海",
      "logo": "https://obs.dianleida.net/dld/admin/2025-06-23/40e2a7a1f6fe4637a91c37ab51c721bf.jpg",
      "href": "https://www.kuajingvs.com/"
    },
    {
      "name": "站斧浏览器",
      "desc": "服务跨境卖家账号安全运营，高效管理店铺",
      "logo": "https://obs.dianleida.net/official-web/images/friend/zhanfubrowser.png",
      "href": "https://www.zhanfubrowser.com/register?code=6225"
    },
    {
      "name": "拉力猫指纹浏览器",
      "desc": "为每个账号提供独立浏览器指纹环境",
      "logo": "https://obs.dianleida.net/dld/admin/2025-04-07/b0b972431f07408c9eb38469982d1b50.jpg",
      "href": "https://www.lalimao.com/"
    },
    {
      "name": "VMLogin指纹浏览器",
      "desc": "多账号防关联批量管理、注册和养号",
      "logo": "https://obs.dianleida.net/dld/admin/2025-12-03/8bc7b59bfa81463fa1929005befb584a.jpg",
      "href": "https://www.vmlogin.cc/"
    },
    {
      "name": "OKBrowser",
      "desc": "无限制的浏览器环境和窗口启动次数，下载并立即使用！",
      "logo": "https://obs.dianleida.net/dld/admin/2025-08-15/3bf9c314b2f64bc3aea20fbcc0582695.jpg",
      "href": "https://okbrow.com/"
    },
    {
      "name": "ClonBrowser指纹浏览器",
      "desc": "多账号资产管理，就用ClonBrowser指纹浏览器",
      "logo": "https://obs.dianleida.net/dld/admin/2026-03-05/b86cc2419b004f29bad448c0441383bd.jpg",
      "href": "https://www.clonbrowser.net/"
    },
    {
      "name": "AbcFinger指纹浏览器",
      "desc": "好用性价比高，专注于账号环境隔离。",
      "logo": "https://obs.dianleida.net/dld/admin/2025-12-10/6a058758222747bbb15d2c5f7b8e36a3.jpg",
      "href": "https://abcfinger.com/dianleida"
    },
    {
      "name": "火云浏览器",
      "desc": "无门槛免费10个环境",
      "logo": "https://obs.dianleida.net/dld/admin/2026-04-17/7f7fda96645a4286aea53d0ca531d445.jpg",
      "href": "https://www.hotlogin.com/?inviteCode=dianleida&source=hotlogin"
    },
    {
      "name": "棱镜指纹浏览器",
      "desc": "为您的电商店铺以及社媒矩阵的运营提供安全保障，确保多账号安全隔离",
      "logo": "https://obs.dianleida.net/dld/admin/2026-05-19/f141b2de2cdc41669fd16972897f598b.jpg",
      "href": "https://prismbrowse.com/register?invite_code=EmQvxUhk"
    },
    {
      "name": "智纹指纹浏览器",
      "desc": "高性价比，安全防关联，高效管理多账号",
      "logo": "https://obs.dianleida.net/dld/admin/2026-06-08/8a22f630b6b14bb7a5a5ca54c07d2420.jpg",
      "href": "https://www.zwbro.com/?ref=dianleida"
    },
    {
      "name": "P1Browser指纹浏览器",
      "desc": "让出海多账号管理 更安全、更高效",
      "logo": "https://obs.dianleida.net/dld/admin/2026-07-30/97ec3d58bd61454d83f30c448f6c5742.jpg",
      "href": "https://p1go.com/"
    },
    {
      "name": "寻答AI浏览器",
      "desc": "限时免费AI自动化处理跨境必备指纹浏览器",
      "logo": "https://obs.dianleida.net/dld/admin/2026-11-04/7ed49153d3274502a5349309da79c651.jpg",
      "href": "https://www.xundago.com/ "
    },
    {
      "name": "LiliBrowser免费指纹浏览器",
      "desc": "LiliBrowser是一款免费的反检测浏览器，用于多账户管理，提供无限个隔离的浏览器配置文件，具备干净的指纹、完整的代理协议支持以及API自动化功能，适用于跨境电子商务和社交媒体运营",
      "logo": "https://obs.dianleida.net/dld/admin/2026-12-16/3b8b3fa37ed6422a96365011c5903072.jpg",
      "href": "https://www.lilibrowser.com/#kwd_dianleida_dianleida"
    }
  ],
  "media": [
    {
      "name": "大数跨境",
      "desc": "跨境资源整合·信息共享平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/10100.png",
      "href": "https://www.10100.com"
    },
    {
      "name": "邦阅网",
      "desc": "发现真实的外贸服务商",
      "logo": "https://obs.dianleida.net/official-web/images/friend/52by.png",
      "href": "https://www.52by.com/"
    },
    {
      "name": "出海网",
      "desc": "企业跨境出海综合服务平台",
      "logo": "https://obs.dianleida.net/dld/admin/2025-06-23/87b61a784621454b8ab8f3f1033606fa.jpg",
      "href": "https://www.chwang.com/"
    },
    {
      "name": "跨境部落",
      "desc": "一站式跨境电商服务平台，提供各类优质资源",
      "logo": "https://obs.dianleida.net/dld/admin/2025-10-30/b40a839a02094452af77859f8c3f60b5.jpg",
      "href": "https://www.kuajingbuluo.com"
    },
    {
      "name": "PartnerShare",
      "desc": "SAAS软件/APP/网站分享交流平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/partnershare.png",
      "href": "https://www.partnershare.cn/?source=dianleida"
    },
    {
      "name": "锦品出海",
      "desc": "跨境出海综合服务平台",
      "logo": "https://obs.dianleida.net/dld/admin/2025-11-18/7ef49018c1c647b7843b84dfd663b097.jpg",
      "href": "https://glosellers.com/"
    }
  ],
  "nav": [
    {
      "name": "跨境123",
      "desc": "一站式跨境电商市场生态平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/kj123.png",
      "href": "http://www.kj123.cn"
    },
    {
      "name": "森阳跨境",
      "desc": "致力于国内大小电商卖家出海服务TTS.shopee等平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/tpsea.png",
      "href": "https://www.tpsea.com/"
    },
    {
      "name": "M123跨境工具导航",
      "desc": "致力于为跨境从业者提供精准、全面的工具",
      "logo": "https://obs.dianleida.net/official-web/images/friend/m123.png",
      "href": "https://www.m123.com/"
    },
    {
      "name": "科灯导航",
      "desc": "全球跨境电商出海综合服务导航平台",
      "logo": "https://obs.dianleida.net/dld/admin/2025-10-13/9b6b2c2d67c6498fb691370e29982f73.jpg",
      "href": "https://www.idcspy.net/"
    },
    {
      "name": "见远领航",
      "desc": "为外贸出口和跨境电商而生！提供外贸进出口，跨境电商出海，亚马逊全球一站式聚合服务。",
      "logo": "https://obs.dianleida.net/dld/admin/2026-01-15/daa7edfb0d7e41a2a327adbb7ddfba82.jpg",
      "href": "https://bewiser1.com"
    },
    {
      "name": "灯塔跨境导航",
      "desc": "灯塔跨境网站导航，一款专注于跨境电商生态领域服务类信息平台",
      "logo": "https://obs.dianleida.net/dld/admin/2025-12-03/b3034e8a904c4159a91ecc873372d8cf.jpg",
      "href": "https://123.dtkj.net/"
    },
    {
      "name": "市场说",
      "desc": "市场营销工具导航",
      "logo": "https://obs.dianleida.net/dld/admin/2025-04-08/482c7ec91afa43c1b521e1068e26fd74.jpg",
      "href": "https://haixingjob.cn/"
    },
    {
      "name": "莫卿TikTok跨境社区",
      "desc": "专注聚焦于TikTok跨境平台，提供优质服务商资源",
      "logo": "https://obs.dianleida.net/dld/admin/2025-10-14/90bb5d7cadba485f83830e4e4bc192e9.jpg",
      "href": "https://moqingtk.com/"
    },
    {
      "name": "潮运营",
      "desc": "潮运营—便捷运营人的专属流行大全工具箱",
      "logo": "https://obs.dianleida.net/official-web/images/friend/chaoyunying.png",
      "href": "https://www.chaoyunying.com/"
    },
    {
      "name": "TKFFF",
      "desc": "一家专注TikTok运营工具的资源门户网站",
      "logo": "https://obs.dianleida.net/dld/admin/2026-03-06/4da545f404f542f88bd44bb7b36aba8e.jpg",
      "href": "https://www.tkfff.com/"
    },
    {
      "name": "跃海融创跨境导航",
      "desc": "外贸跨境人必备的免费资源导航平台",
      "logo": "https://obs.dianleida.net/dld/admin/2025-09-25/88f56996cb254a7eb9a903958305343a.jpg",
      "href": "https://www.google-tk.cn/"
    },
    {
      "name": "蘑菇跨境",
      "desc": "全球跨境电商导航工具资讯平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/amzmm.png",
      "href": "https://www.amzmm.com/"
    },
    {
      "name": "店小参",
      "desc": "汇集全网优质电商卖家工具及干货的电商服务平台",
      "logo": "https://obs.dianleida.net/official-web/images/friend/dianxiaocan.png",
      "href": "https://www.dianxiaocan.com/"
    },
    {
      "name": "卖家111跨境导航",
      "desc": "一家专注全球跨境电商的导航网站",
      "logo": "https://obs.dianleida.net/dld/admin/2025-09-01/fd51600e4c81435abbcf76e109af8732.jpg",
      "href": "https://www.maijia111.com"
    },
    {
      "name": "多多参谋",
      "desc": "多多参谋，专业的电商导航网",
      "logo": "https://obs.dianleida.net/dld/admin/2025-11-18/1c7b69dd40484abb8b09dbff00fadc1d.jpg",
      "href": "https://www.duoduocm.com/"
    },
    {
      "name": "TK小马研习社",
      "desc": "为跨境卖家提供TikTok运营及独立站服务的生态平台",
      "logo": "https://obs.dianleida.net/dld/admin/2025-09-28/33804d7376b64aa89f15d5f11a58eb07.jpg",
      "href": "https://www.tiktek.cn"
    }
  ],
  "erp": [
    {
      "name": "妙手ERP",
      "desc": "免费跨境电商ERP软件",
      "logo": "https://obs.dianleida.net/official-web/images/friend/91miaoshou.png",
      "href": "https://erp.91miaoshou.com/?utm_source=dianleidayl"
    },
    {
      "name": "旺销王ERP",
      "desc": "旺销王ERP致力于提供专业化富有高附加价值的经营管理解决方案",
      "logo": "https://obs.dianleida.net/dld/admin/2025-06-18/1501b079ec4c4092b4462fe4d0872a05.jpg",
      "href": "https://www.wxwerp.com/"
    },
    {
      "name": "客优云ERP",
      "desc": "免费跨境多店管理ERP软件，不限店铺、不限采集、不限订单！",
      "logo": "https://obs.dianleida.net/dld/admin/2025-10-13/354d643506e44de6b39a617e7e36d86b.jpg",
      "href": "https://erp.keyouyun.com/register?invite=533109"
    },
    {
      "name": "易境帮ERP",
      "desc": "免费的跨境电商ERP，助力跨境卖家高效运营",
      "logo": "https://obs.dianleida.net/dld/admin/2025-12-11/3ec4f45b063348e78991d106b8d4a818.jpg",
      "href": "https://www.yijingbang.com/?inviteCode=dianleida"
    }
  ],
  "service": [
    {
      "name": "睿观查侵权",
      "desc": "跨境卖家都在用的一站式侵权检测平台!",
      "logo": "https://obs.dianleida.net/dld/admin/2025-12-03/649440aa8ff0461bbdf676a550709a28.jpg",
      "href": "https://eric-bot.com/?code=qddld"
    },
    {
      "name": "Linkfox",
      "desc": "电商作图专用AI 商品图、模特、素材",
      "logo": "https://obs.dianleida.net/official-web/images/friend/linkfox.png",
      "href": "https://ai.linkfox.com/?channel=Becca_DLD"
    },
    {
      "name": "跨境兴运",
      "desc": "为跨境卖家提供头程物流系统和海外仓智发货管理系统",
      "logo": "https://obs.dianleida.net/dld/admin/2025-06-23/d41520462db448c58488ed7cebdc392a.jpg",
      "href": "https://cxcentury.com/?code=9E6343AFC4"
    },
    {
      "name": "SHOPOEM",
      "desc": "SHOPOEM建站平台，私有化部署，免建站费用",
      "logo": "https://obs.dianleida.net/dld/admin/2026-02-25/2348a96c30dc4011bd0ddb3cadd33ea1.jpg",
      "href": "https://account.shopoem.cn/register?ref=marketingteam&ref_channel=91"
    },
    {
      "name": "爱创AI",
      "desc": "电商商家专属AI创作工具，支持图生视频与全场景AI作图，AI试穿、图片精修、去水印、做电商详情图等，一站式搞定电商素材设计",
      "logo": "https://obs.dianleida.net/dld/admin/2026-05-07/84b278d9e2f7430b801c3850ab493734.jpg",
      "href": "https://www.51aic.com/#dld"
    },
    {
      "name": "SeaDocker海多客",
      "desc": "SeaDocker海多客，东南亚全面的跨境服务平台",
      "logo": "https://obs.dianleida.net/dld/admin/2025-12-22/c3378f9a4dee43f2805a10f0d37ea80c.jpg",
      "href": "https://www.asiaecs.com/"
    },
    {
      "name": "SaleSmartly",
      "desc": "聚合海外主流社媒账号信息，链接客户，驱动增长",
      "logo": "https://obs.dianleida.net/official-web/images/friend/salesmartly.png",
      "href": "https://share.salesmartly.com/dianleida"
    },
    {
      "name": "达人精灵",
      "desc": "AI智能创作TikTok爆款，就用达人精灵",
      "logo": "https://obs.dianleida.net/dld/admin/2025-09-08/5ea0f3d7ea8a4971929f915b6fb0fecd.jpg",
      "href": "https://www.kolsprite.com/extends"
    },
    {
      "name": "鲁班跨境通",
      "desc": "蓝色光标旗下推出的出海营销一站式服务平台",
      "logo": "https://obs.dianleida.net/dld/admin/2025-06-23/155855a610df40fa8b6dd9d1408c5e16.jpg",
      "href": "https://luban.bluemediagroup.cn/about/index?utm_source=dianleida"
    },
    {
      "name": "索恩WMS海外仓系统",
      "desc": "免费的第三方海外仓系统",
      "logo": "https://obs.dianleida.net/dld/admin/2026-01-21/f168a4c57b7c4de8abae554905d76193.jpg",
      "href": "https://www.suoen.com"
    },
    {
      "name": "Doba美国本土货盘",
      "desc": "美区全品类现货货源一件代发平台",
      "logo": "https://obs.dianleida.net/dld/admin/2026-01-21/bfac3e93a5844bf5bb010cc682ab8232.jpg",
      "href": "https://www.doba.com?mtic=MT-GN8EDI"
    },
    {
      "name": "易境通",
      "desc": "主要产品包括海外仓系统、集运系统、散拼系统等",
      "logo": "https://obs.dianleida.net/dld/admin/2025-09-10/4cfa38c1d151439688f25ac90d38abb0.jpg",
      "href": "https://www.yejoin.com"
    },
    {
      "name": "IMCART",
      "desc": "IMCART建站平台，按月付费，低佣金，高转化率",
      "logo": "https://obs.dianleida.net/dld/admin/2026-02-25/3bfa155e32e14769ac7de3d60374f72a.jpg",
      "href": "https://account.imcart.com/register?ref=marketingteam&ref_channel=92"
    },
    {
      "name": "Geeksend邮件营销",
      "desc": "Geeksend是一款集获客、营销和推广为一体的自动化邮件营销管理平台",
      "logo": "https://obs.dianleida.net/dld/admin/2026-01-06/ae7823ca09be40c189ee2fb00ce1f7d4.jpg",
      "href": "https://www.geeksend.com/?utm-source=dianleida"
    },
    {
      "name": "云途物流",
      "desc": "专业的跨境电商物流服务商，全国一件免费揽收",
      "logo": "https://obs.dianleida.net/dld/admin/2025-11-13/94fc2d11c3624dc0b96548d269fc65f5.jpg",
      "href": "https://slink.yunexpress.com/b1Ks3E"
    },
    {
      "name": "2Cshop跨境独立站",
      "desc": "18年跨境独立站建站平台，免费试用",
      "logo": "https://obs.dianleida.net/dld/admin/2026-03-05/c403169a2bf64b6f8eedaa5e3c19f55d.jpg",
      "href": "https://www.2cshop.com/"
    },
    {
      "name": "Ueeshop独立站平台",
      "desc": "国内早一批的跨境建站平台，更有运营指导服务",
      "logo": "https://obs.dianleida.net/official-web/images/friend/ueeshop.png",
      "href": "https://www.ueeshop.com/"
    },
    {
      "name": "TRACK718",
      "desc": "TRACK718一站式全球物流轨迹查询平台",
      "logo": "https://obs.dianleida.net/dld/admin/2025-07-22/fb15f08624a34146aeadc7ea06c42b34.jpg",
      "href": "https://www.track718.com/"
    },
    {
      "name": "线条科技",
      "desc": "线条科技是一家全链路出海营销服务商",
      "logo": "https://obs.dianleida.net/official-web/images/friend/superads.png",
      "href": "http://www.superads.cn/"
    },
    {
      "name": "SHOPYY",
      "desc": "SHOPYY聚焦精品独立站",
      "logo": "https://obs.dianleida.net/dld/admin/2026-02-25/4fc1aea03fa541bc95e6939ad02eda2e.jpg",
      "href": "https://account.shopyy.com/register?ref=marketingteam&ref_channel=83"
    },
    {
      "name": "达人无界",
      "desc": "TikTok达人批量建联邀约神器，AI智能匹配达人和生成建联话术",
      "logo": "https://obs.dianleida.net/dld/admin/2026-03-10/37d68519eb47477881dc08099fabe937.jpg",
      "href": "https://www.influenbase.com?utm_source=dianleida"
    },
    {
      "name": "帝国速运美国海外仓",
      "desc": "专注于美国海外仓一件代发仓储服务",
      "logo": "https://obs.dianleida.net/dld/admin/2026-03-20/465fd81ddac5429a8e6d4f89a68cedd3.jpg",
      "href": "https://www.digoexpress.com/"
    },
    {
      "name": "出口易",
      "desc": "提供国际头程、海外仓仓储派送、直发专线小包等跨境物流服务",
      "logo": "https://obs.dianleida.net/dld/admin/2026-04-17/4ee0218d37db4be6b7d5771c80a9a388.jpg",
      "href": "https://www.chukou1.com/"
    },
    {
      "name": "mailantpro邮件营销",
      "desc": "智能全球拓客+自动邮件营销平台，15分钟高效获客，精准送达保障",
      "logo": "https://obs.dianleida.net/dld/admin/2026-04-22/ef1a01fd98944a259b85776e193a67c0.jpg",
      "href": "https://www.mailantpro.com/?utm_source=dianleida"
    },
    {
      "name": "赛盈分销",
      "desc": "赛盈是专注于为供应商及分销商双向赋能的跨境分销平台",
      "logo": "https://obs.dianleida.net/dld/admin/2025-04-09/eb0aaef409654244a569d119cea84131.jpg",
      "href": "https://www.saleyee.cn"
    },
    {
      "name": "跨境卖家参谋",
      "desc": "您身边的合规管家-基芯科技跨境卖家参谋MJCM",
      "logo": "https://obs.dianleida.net/dld/admin/2025-10-22/c9738395aa1045538fb0d2acbac8472b.jpg",
      "href": "https://www.mjcm.ltd/?source=dianleida"
    },
    {
      "name": "麦哲伦海外仓系统",
      "desc": "与客户一同成长，让跨境物流更高效",
      "logo": "https://obs.dianleida.net/official-web/images/friend/mzlsoft.png",
      "href": "https://www.mzlsoft.com"
    },
    {
      "name": "麦蜂合规云",
      "desc": "跨境合规全覆盖，就找麦蜂合规云",
      "logo": "https://obs.dianleida.net/dld/admin/2026-04-22/ae3b9a60c815426c97eb3df178a8e5d1.jpg",
      "href": "https://mfcompliance.com/?utm_source=friendlink&utm_content=dianleida   "
    },
    {
      "name": "麦家支持TRO和解",
      "desc": "为跨境电商卖家提供TRO和解应诉、全球商标专利版权注册、亚马逊申诉服务",
      "logo": "https://obs.dianleida.net/dld/admin/2025-12-03/680ed6bf43724d74ae76b9596263f6e9.jpg",
      "href": "https://maijiazhichi.com/"
    },
    {
      "name": "大麦知识产权",
      "desc": "专业提供全球化商标/专利/版权申请，知识产权维权诉讼，侵权和解等一站式知识产权服务！",
      "logo": "https://obs.dianleida.net/dld/admin/2026-05-08/f3651bb0f90249368f40c2085a8b180e.jpg",
      "href": "https://www.damaip.com/"
    },
    {
      "name": "深圳麦德通商务代理有限公司",
      "desc": "欧税通旗下子品牌，专注跨境知识产权SaaS服务",
      "logo": "https://obs.dianleida.net/dld/admin/2026-05-19/540da0533dce4b1a8d9e100c6ce31d2f.jpg",
      "href": "https://user.ippmaster.com/user/register?channelNo=HD134"
    },
    {
      "name": "IngStart",
      "desc": "全球公司注册与合规",
      "logo": "https://obs.dianleida.net/dld/admin/2025-05-12/b4415e8d701a4ab5b17486dcc5df3509.jpg",
      "href": "https://ingstart.com/?s=dianleida"
    },
    {
      "name": "米多多出海营销",
      "desc": "米多多 | 跨境电商出海营销服务商，谷歌、TikTok 优秀合作伙伴",
      "logo": "https://obs.dianleida.net/dld/admin/2026-01-14/2fff9baa6036473587c4efb774271d52.jpg",
      "href": "http://www.fjmidodo.com"
    },
    {
      "name": "斗仓海外仓",
      "desc": "斗仓海外仓 —— 让东南亚电商履约更简单",
      "logo": "https://obs.dianleida.net/dld/admin/2026-06-12/a76f02da1c7c416a9a52b4690876df41.jpg",
      "href": "https://doucang.com.cn/"
    },
    {
      "name": "PartnerShare",
      "desc": "PartnerShare是一款面向SaaS与电商的智能联盟营销增长平台",
      "logo": "https://obs.dianleida.net/dld/admin/2026-06-24/d797d01b6c04459086f2fe1f0705ccc2.jpg",
      "href": "https://share.partnershare.com/r9njnhch"
    },
    {
      "name": "纽酷国际物流",
      "desc": "11年FBA物流头部企业，美国FBA海运准达率高",
      "logo": "https://obs.dianleida.net/dld/admin/2026-08-25/4a54f1ab97af47038495e8cd4e1b49fb.jpg",
      "href": "https://www.usniuku.com/"
    },
    {
      "name": "Blaber.AI 俄语AI客服",
      "desc": "Ozon/WB俄语评价与聊天AI自动回复",
      "logo": "https://obs.dianleida.net/dld/admin/2026-10-20/535f77038afb4354a060eaf075027797.jpg",
      "href": "https://blaber.ai/zh/"
    },
    {
      "name": "LumiTok 达人营销",
      "desc": "人工智能驱动的一站式网红营销和管理平台，专为跨境电商卖家和品牌打造",
      "logo": "https://obs.dianleida.net/dld/admin/2026-07-03/72ea942a89c343c987adadfa71d2c0ae.jpg",
      "href": "https://lumitok.com/?ref=dianleida"
    },
    {
      "name": "妙言小智图片翻译",
      "desc": "专业跨境电商图片翻译,一站式解决出海图片本土化难题",
      "logo": "https://obs.dianleida.net/dld/admin/2026-07-16/6f2ed31693c84da1a1b6d99515f2e4d7.jpg",
      "href": "https://www.pictech.cc/"
    },
    {
      "name": "PrimeSpy广告投放情报工具",
      "desc": "专注于Facebook与TikTok广告监测，全天候追踪竞品广告",
      "logo": "https://obs.dianleida.net/dld/admin/2026-09-03/59682d0aef3e4ddcac12f2a8e8e0a24f.jpg",
      "href": "https://www.primespy.cn/zh?utm_source=dianleida"
    },
    {
      "name": "海象跨境TRO 欧代 EPR",
      "desc": "亚马逊、Temu、速卖通SPN，TRO和解、知识产权、EPR、授权代表",
      "logo": "https://obs.dianleida.net/dld/admin/2026-09-24/3c1337953c2544fd9b6ba843604ce395.jpg",
      "href": "https://www.haixiangkuajing.com/"
    },
    {
      "name": "VarrMall",
      "desc": "AI独立站，欢迎TikTok卖家试用",
      "logo": "https://obs.dianleida.net/dld/admin/2026-09-29/e645c85d4684494983cf15d3544de0c4.jpg",
      "href": "https://varemall.cn/"
    }
  ],
  "tool": [
    {
      "name": "DUOPLUS",
      "desc": "专注打造TikTok等全球社媒多账号管理云手机",
      "logo": "https://obs.dianleida.net/dld/admin/2025-06-23/8d9446d54c444342930a2149aa2f6c1d.jpg",
      "href": "https://www.duoplus.cn/?r=dleida"
    },
    {
      "name": "Cliproxy",
      "desc": "免费测试，纯净住宅双ISP，超1亿代理IP资源",
      "logo": "https://obs.dianleida.net/dld/admin/2025-05-12/08a173df55784e939216df22104b5555.jpg",
      "href": "https://cliproxy.com/?kwd=ty-dianleida"
    },
    {
      "name": "小熊IP",
      "desc": "国内动态短效IP",
      "logo": "https://obs.dianleida.net/official-web/images/friend/xiaoxiongip.png",
      "href": "https://www.xiaoxiongip.com?from=7QF9C9"
    },
    {
      "name": "IPFoxy",
      "desc": "IPFoxy提供优质代理资源，助力跨境电商业务",
      "logo": "https://obs.dianleida.net/dld/admin/2025-07-15/6f07c2ff0de44dbca344e2f182e600eb.jpg",
      "href": "https://www.ipfoxy.net/?r=lk_dianleida"
    },
    {
      "name": "天启HTTP",
      "desc": "千万级代理ip池，覆盖全国200+城市",
      "logo": "https://obs.dianleida.net/official-web/images/friend/tianqiip.png",
      "href": "https://www.tianqiip.com/?from=seller&did=CRcgOh"
    },
    {
      "name": "光年无界-中国电信跨境宽带",
      "desc": "提供合规的TK直播专线/跨境电商企业出海网络服务商-中国电信服务商",
      "logo": "https://obs.dianleida.net/dld/admin/2025-11-06/f8511b6588a64fd89b70a5edf99db1e2.jpg",
      "href": "https://www.guangnianwujie.com"
    },
    {
      "name": "OwlProxy",
      "desc": "住宅IP代理，新人注册免费送200MB动态流量",
      "logo": "https://obs.dianleida.net/dld/admin/2025-06-10/5a13253348d34fc1a4c02a0adb8deccc.jpg",
      "href": "https://www.owlproxy.com?utm_source=dianleida"
    },
    {
      "name": "巨量HTTP",
      "desc": "全球7000万高品质住宅IP池，99.9%连通率",
      "logo": "https://obs.dianleida.net/official-web/images/friend/juliangip.png",
      "href": "https://www.juliangip.com/?utm_source=dianleida"
    },
    {
      "name": "IPDeep全球代理IP",
      "desc": "IPDEEP提供全球高匿名代理IP。注册送200MB！",
      "logo": "https://obs.dianleida.net/dld/admin/2026-06-11/22d26863750c427e9c0891a468f5d8b6.jpg",
      "href": "https://www.ipdeep.cn/?extendid=b5ebZTVhYjI1OTI0MzAxMjgyNzM4MjQ2"
    },
    {
      "name": "TK云大师",
      "desc": "专业的TikTok矩阵系统，人工智能驱动的TK账号自动化批量管理平台",
      "logo": "https://obs.dianleida.net/dld/admin/2026-06-05/cc83a43bf88d4f86a0aea19ed749b0d7.jpg",
      "href": "https://www.tkyds.com/?=dianleida"
    },
    {
      "name": "有代理",
      "desc": "企业级代理IP服务商千万IP覆盖全国400+城市",
      "logo": "https://obs.dianleida.net/dld/admin/2026-01-15/28c2b32677bf40d7b4ac5caea1509350.jpg",
      "href": "https://www.youdaili.com/"
    },
    {
      "name": "IPWO全球住宅代理",
      "desc": "免费流量测试，优质代理池，真实住宅代理",
      "logo": "https://obs.dianleida.net/dld/admin/2025-05-06/816112f8200f45ebab073058ca28b969.jpg",
      "href": "https://www.ipwo.net/?ref=dianleida"
    },
    {
      "name": "IPFLY全球住宅代理",
      "desc": "提供全球动静态住宅代理ip，新用户9折优惠",
      "logo": "https://obs.dianleida.net/dld/admin/2026-06-08/ab0e8d76d9904e54a5330b24864b9d1c.jpg",
      "href": "https://www.ipfly.net/zh-cn/"
    },
    {
      "name": "ipipgo跨境专线",
      "desc": "TK专线网络，快速连接，稳定流畅不卡顿，全球线路无界限",
      "logo": "https://obs.dianleida.net/dld/admin/2025-08-19/d05aa79300fb4502a5a37176bfd084ca.jpg",
      "href": "http://www.ipipgo.com/?promotionLink=9d20c6"
    },
    {
      "name": "火云代理",
      "desc": "一站式海内外IP代理，覆盖全域城市节点，深度兼容各类指纹浏览器",
      "logo": "https://obs.dianleida.net/dld/admin/2026-06-24/accff95cd2624578bc3a182a5121070e.jpg",
      "href": "https://ip.hotlogin.com/?inviteCode=dianleida&source=hotlogin"
    },
    {
      "name": "TikSales",
      "desc": "专为 TikTok 矩阵营销打造的 AI 自动化运营平台",
      "logo": "https://obs.dianleida.net/dld/admin/2026-07-06/897b1e49047b4b7bb3a89ccd1d351b5c.jpg",
      "href": "https://www.tiksales.net/"
    },
    {
      "name": "91HTTP",
      "desc": "深耕代理 IP 行业十载的企业级 HTTP 代理 IP 服务商",
      "logo": "https://obs.dianleida.net/dld/admin/2026-07-13/a7a593bdc72f4f13bfc8bc60129500f5.jpg",
      "href": "https://www.91http.com/?utm_source=dianleida"
    },
    {
      "name": "辣椒HTTP",
      "desc": "注册领取免费流量，稳定快速高效的海外IP",
      "logo": "https://obs.dianleida.net/dld/admin/2026-07-28/571b459c6f38457d9a6b0e9accce808f.jpg",
      "href": "https://www.lajiaohttp.com?kwd=JN-5"
    },
    {
      "name": "BoBoLink网络专线",
      "desc": "全球企业级网络专线服务商，依托IPLC物理专线，为您提供安全、稳定、高速的跨境出海网络解决方案",
      "logo": "https://obs.dianleida.net/dld/admin/2026-09-04/668c11e3404b4b11abf10b6c1a74b651.jpg",
      "href": "https://www.bobolink.com/"
    },
    {
      "name": "Xspark 星火代理",
      "desc": "业务优选全球静态代理服务商，支持免费测试、企业定制",
      "logo": "https://obs.dianleida.net/dld/admin/2026-10-27/6ee6401b932142c08e05e32e7feb7430.jpg",
      "href": "https://www.xspark.cn/"
    },
    {
      "name": "山竹HTTP",
      "desc": "注册领取免费测试，山竹HTTP专注提供国内高性价比代理IP服务",
      "logo": "https://obs.dianleida.net/dld/admin/2026-12-24/634b379aa82c41e4986215aa65859848.jpg",
      "href": "https://www.shanzhuhttp.com/?su=1008&sc=XCv4KOD0"
    },
    {
      "name": "IPdodo跨境网络专线",
      "desc": "注册IPdodo免费试用跨境网络专线、代理IP",
      "logo": "https://obs.dianleida.net/dld/admin/2025-08-27/8054f3ba76f7449bace95eb32b25cd94.jpg",
      "href": "https://www.ipdodo.com/?cid=dld"
    },
    {
      "name": "TakeFlow云手机",
      "desc": "基于鲲图OS开发的海外社媒营销系统，聚焦企业出海进行品牌营销、跨境电商等业务需求",
      "logo": "https://obs.dianleida.net/dld/admin/2026-07-03/e1ef217f34eb4f9d866c9ed94625d16f.jpg",
      "href": "https://www.kuntuos.com/?ref=dianleida"
    }
  ]
}

/** 合作介绍 · 开放六类合作方向（icon 为后台图标键：store / pen / link / calendar / share / shield） */
export const PARTNER_DIRECTION_SEEDS: PartnerDirectionSeed[] = [{"icon":"store","title":"平台 / 服务商入驻","desc":"电商平台、ERP、物流、支付、选品等服务商入驻有维AI 生态目录，面向跨境卖家长期展示。"},{"icon":"pen","title":"内容合作与投稿","desc":"商家使用心得投稿、转载授权、联合选题与案例共创，让真实的使用经验被更多卖家看见。"},{"icon":"link","title":"友情链接与导航收录","desc":"行业导航站、工具站与媒体站互换友链、收录入口，共建跨境工具生态。"},{"icon":"calendar","title":"展会与活动合作","desc":"线下展会、行业沙龙、直播与社群活动的联合举办、内容分发与品牌露出。"},{"icon":"share","title":"渠道与分销合作","desc":"面向培训机构、卖家社群与代理商开放推广合作，共同服务更多跨境卖家。"},{"icon":"shield","title":"品牌与侵权沟通","desc":"品牌授权、商标与内容侵权沟通，以及数据合规相关事宜的对接窗口。"}]

/** 合作介绍 · 四步合作流程（步骤号按顺序自动生成 01 / 02 / 03 / 04） */
export const PARTNER_STEP_SEEDS: PartnerStepSeed[] = [{"title":"提交合作意向","desc":"扫码添加客服微信，备注「合作」及你的合作方向。"},{"title":"商务对接沟通","desc":"商务同学与你沟通合作细节、展示形式与双方权益。"},{"title":"方案确认","desc":"确认内容排期或活动方案，签署合作协议。"},{"title":"上线与联合推广","desc":"完成入驻展示、内容发布或活动落地，并持续复盘效果。"}]

/** 合作介绍 · 开放合作对象（头图右侧清单） */
export const PARTNER_TARGET_SEEDS: string[] = ["电商平台","跨境服务商（ERP、物流、支付等）","内容创作者与行业媒体","渠道、社群与培训机构"]

/** 合作介绍 · 覆盖平台（头图右侧 logo 墙） */
export const PARTNER_PLATFORM_SEEDS: PartnerPlatformSeed[] = [{"name":"1688","logo":"https://obs-office-web.dianleida.net/web-agent/0.0.1/platforms/1688.png"},{"name":"亚马逊","logo":"https://obs-office-web.dianleida.net/web-agent/0.0.1/platforms/amazon.png"},{"name":"TikTok","logo":"https://obs-office-web.dianleida.net/web-agent/0.0.1/platforms/tiktok.png"},{"name":"TEMU","logo":"https://obs-office-web.dianleida.net/web-agent/0.0.1/platforms/temu.png"},{"name":"OZON","logo":"https://obs-office-web.dianleida.net/web-agent/0.0.1/platforms/ozon.png"},{"name":"SHOPEE","logo":"https://obs-office-web.dianleida.net/web-agent/0.0.1/platforms/shopee.png"}]

/** 合作介绍 · 页头文案与商务合作联系方式（含客服微信 / 交流群二维码） */
export const PARTNER_CONTACT_SEED: PartnerContactSeed = {
  "introSub": "了解有维AI 的生态合作方向、入驻流程与商务联系方式。",
  "heroLead": "欢迎更多伙伴",
  "heroStrong": "咨询入驻与合作",
  "heroDesc": "欢迎更多电商平台、服务商与内容伙伴咨询入驻，一起把多平台选品数据与 AI 运营能力带给更多跨境卖家。",
  "serviceTime": "工作日 9:30–18:30",
  "site": "www.youweiai.net",
  "kfQr": "https://obs-office-web.dianleida.net/web-agent/0.0.1/youwei-ai.jpg",
  "kfNote": "扫码添加，备注「合作」",
  "groupQr": "https://obs-office-web.dianleida.net/web-agent/0.0.1/wx-qrcode.png",
  "groupNote": "加入跨境卖家交流群"
}
