import { useMemo, useState } from "react";

type PageKey = "dashboard" | "orders" | "shipping" | "privacy" | "agreement";
type Platform = "拼多多" | "抖音" | "淘宝" | "京东";
type OrderStatus = "待发货" | "已发货待签收" | "已签收";
type AuditStatus = "正常" | "审核中";
type FulfillmentStage = "待处理" | "处理中" | "待发货回传" | "已完成";
type ShippingMode = "首次发货" | "修改发货";
type ShippingTab = "批量导入" | "单条录入";
type ImportStatus = "待处理" | "处理中" | "已完成";
type FeedbackType = "success" | "warn" | "info";

type OrderItem = {
  orderNo: string;
  platform: Platform;
  shopName: string;
  status: OrderStatus;
  auditStatus: AuditStatus;
  fulfillmentStage: FulfillmentStage;
  createdAt: string;
  receiver: string;
  phone: string;
  province: string;
  city: string;
  town: string;
  address: string;
  goodsName: string;
  goodsId: string;
  quantity: number;
  amount: string;
  logisticsCompany: string;
  trackingNo: string;
};

type ShippingRecord = {
  id: string;
  orderNo: string;
  platform: Platform;
  shopName: string;
  importTime: string;
  company: string;
  trackingNo: string;
  importStatus: ImportStatus;
  batchNo: string;
  shippingMode: ShippingMode;
  remark: string;
};

type ShippingFeedback =
  | {
      type: FeedbackType;
      text: string;
    }
  | null;

const platformOptions: Platform[] = ["拼多多", "抖音", "淘宝", "京东"];
const activePlatforms: Platform[] = ["拼多多"];
const futurePlatforms: Platform[] = ["抖音", "淘宝", "京东"];

const shopPool = [
  "叮当优惠",
  "叮当百货仓",
  "叮当家清洁馆",
  "叮当家庭纸品店",
  "叮当生活用品店",
];

const names = [
  "张先生",
  "李女士",
  "王先生",
  "赵女士",
  "陈先生",
  "刘女士",
  "周先生",
  "吴女士",
  "徐先生",
  "孙女士",
  "黄先生",
  "杨女士",
  "朱先生",
  "林女士",
  "高先生",
  "何女士",
];

const goodsPool = [
  "日用百货组合装",
  "家庭清洁套装",
  "厨房用品套装",
  "抽纸家庭装",
  "洗衣液大瓶装",
  "保鲜袋组合包",
  "垃圾袋实惠装",
  "收纳整理盒",
  "洗碗海绵组合",
  "地板清洁剂",
  "棉柔抽纸30包",
  "一次性保鲜盒",
  "加厚垃圾袋",
  "厨房湿巾套装",
  "洗衣凝珠组合",
  "卷纸整箱装",
];

const logisticsOptions = [
  "中通快递",
  "圆通快递",
  "申通快递",
  "韵达快递",
  "极兔快递",
  "邮政快递包裹",
  "顺丰速运",
];

const regionPool = [
  ["浙江省", "杭州市", "西湖区"],
  ["浙江省", "杭州市", "余杭区"],
  ["浙江省", "杭州市", "滨江区"],
  ["江苏省", "南京市", "建邺区"],
  ["江苏省", "苏州市", "工业园区"],
  ["上海市", "上海市", "浦东新区"],
  ["北京市", "北京市", "朝阳区"],
  ["广东省", "广州市", "天河区"],
  ["广东省", "深圳市", "南山区"],
  ["四川省", "成都市", "武侯区"],
  ["湖北省", "武汉市", "洪山区"],
  ["陕西省", "西安市", "雁塔区"],
  ["山东省", "青岛市", "市北区"],
  ["河南省", "郑州市", "金水区"],
  ["福建省", "厦门市", "思明区"],
  ["湖南省", "长沙市", "岳麓区"],
  ["重庆市", "重庆市", "渝北区"],
  ["天津市", "天津市", "南开区"],
  ["河北省", "石家庄市", "长安区"],
  ["安徽省", "合肥市", "蜀山区"],
  ["辽宁省", "沈阳市", "和平区"],
  ["吉林省", "长春市", "南关区"],
  ["黑龙江省", "哈尔滨市", "南岗区"],
  ["云南省", "昆明市", "五华区"],
  ["贵州省", "贵阳市", "观山湖区"],
  ["广西壮族自治区", "南宁市", "青秀区"],
  ["江西省", "南昌市", "红谷滩区"],
  ["山西省", "太原市", "小店区"],
  ["内蒙古自治区", "呼和浩特市", "新城区"],
  ["海南省", "海口市", "龙华区"],
];

function pad(num: number) {
  return String(num).padStart(2, "0");
}

function buildNow() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

function buildTodayPrefix() {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  return `${yy}${mm}${dd}`;
}

function buildRelativeDateTime(dayOffset: number, hour: number, minute: number) {
  const d = new Date();
  d.setDate(d.getDate() - dayOffset);
  d.setHours(hour, minute, 0, 0);
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

function buildOrderTail(index: number) {
  const base = 171798730383787;
  return String(base + index * 20654321987).slice(0, 15);
}

function buildTrackingNo(prefix: string, index: number) {
  const today = buildTodayPrefix();
  return `${prefix}${today}${String(100000 + index)}`;
}

function buildBatchNo(index: number) {
  const today = buildTodayPrefix();
  return `FH-${today}-${String(100 + index)}`;
}

function buildOrders(count = 88): OrderItem[] {
  const statusList: OrderStatus[] = ["待发货", "已发货待签收", "已签收"];
  const auditList: AuditStatus[] = ["正常", "正常", "正常", "审核中"];
  const stageList: FulfillmentStage[] = ["待处理", "处理中", "待发货回传", "已完成"];
  const trackingPrefixes = ["ZT", "YT", "ST", "YD", "JT", "YZ", "SF"];

  return Array.from({ length: count }).map((_, i) => {
    const [province, city, town] = regionPool[i % regionPool.length];
    const goodsName = goodsPool[i % goodsPool.length];
    const logisticsCompany = logisticsOptions[i % logisticsOptions.length];
    const status = statusList[i % statusList.length];
    const auditStatus = auditList[i % auditList.length];
    const fulfillmentStage = stageList[i % stageList.length];
    const platform: Platform = i % 7 === 0 ? "抖音" : i % 9 === 0 ? "淘宝" : i % 11 === 0 ? "京东" : "拼多多";
    const shopName = shopPool[i % shopPool.length];

    return {
      orderNo: `${buildTodayPrefix()}-${buildOrderTail(i)}`,
      platform,
      shopName,
      status,
      auditStatus,
      fulfillmentStage,
      createdAt: buildRelativeDateTime(i % 9, 9 + (i % 10), (i * 7) % 60),
      receiver: names[i % names.length],
      phone: `13${(8 + (i % 2)).toString()}****${String(1000 + i).slice(-4)}`,
      province,
      city,
      town,
      address: `${city}${town}${["中山路", "人民路", "解放路", "建设路", "文华路", "青年路"][i % 6]}${
        100 + i
      }号${(i % 8) + 1}幢${101 + (i % 12)}室`,
      goodsName,
      goodsId: `${703000000000 + i}`,
      quantity: (i % 3) + 1,
      amount: (29 + (i % 10) * 6 + (i % 4) * 2).toFixed(2),
      logisticsCompany,
      trackingNo: buildTrackingNo(trackingPrefixes[i % trackingPrefixes.length], i),
    };
  });
}

function buildShippingRecords(orders: OrderItem[]): ShippingRecord[] {
  return orders.slice(0, 26).map((item, i) => ({
    id: `init-${item.orderNo}-${item.trackingNo}-${i}`,
    orderNo: item.orderNo,
    platform: item.platform,
    shopName: item.shopName,
    importTime: buildRelativeDateTime(i % 7, 10 + (i % 8), (i * 9) % 60),
    company: item.logisticsCompany,
    trackingNo: item.trackingNo,
    importStatus: i % 3 === 0 ? "待处理" : i % 3 === 1 ? "处理中" : "已完成",
    batchNo: buildBatchNo(i),
    shippingMode: i % 4 === 0 ? "修改发货" : "首次发货",
    remark: i % 4 === 0 ? "订单发货回传处理中" : "正常",
  }));
}

function getPlatformBadgeClass(platform: Platform) {
  switch (platform) {
    case "拼多多":
      return "bg-blue-100 text-blue-700";
    case "抖音":
      return "bg-slate-100 text-slate-700";
    case "淘宝":
      return "bg-orange-100 text-orange-700";
    case "京东":
      return "bg-red-100 text-red-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function Badge({
  text,
  type = "default",
}: {
  text: string;
  type?: "default" | "warn" | "success" | "danger" | "info";
}) {
  const styles = {
    default: "bg-slate-100 text-slate-700",
    warn: "bg-amber-100 text-amber-700",
    success: "bg-emerald-100 text-emerald-700",
    danger: "bg-rose-100 text-rose-700",
    info: "bg-blue-100 text-blue-700",
  };

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${styles[type]}`}>
      {text}
    </span>
  );
}

function CardAction({
  title,
  value,
  desc,
  onClick,
}: {
  title: string;
  value: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="text-sm text-slate-500">{title}</div>
      <div className="mt-3 text-3xl font-semibold text-slate-900">{value}</div>
      <div className="mt-2 text-xs text-slate-400">{desc}</div>
    </button>
  );
}

function SectionTitle({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="mb-4">
      <div className="text-lg font-semibold text-slate-900">{title}</div>
      {desc ? <div className="mt-1 text-sm text-slate-500">{desc}</div> : null}
    </div>
  );
}

function PlatformPill({ text, active = false, future = false }: { text: string; active?: boolean; future?: boolean }) {
  const cls = active
    ? "bg-blue-100 text-blue-700"
    : future
    ? "bg-lime-100 text-lime-700"
    : "bg-slate-100 text-slate-700";
  return <span className={`rounded-xl px-5 py-2 text-sm font-medium ${cls}`}>{text}</span>;
}

function FlowStep({
  no,
  title,
  subtitle,
  className,
}: {
  no: string;
  title: string;
  subtitle: string;
  className: string;
}) {
  return (
    <div className={`relative rounded-2xl border p-5 shadow-sm ${className}`}>
      <div className="absolute left-4 top-3 flex h-8 w-8 items-center justify-center rounded-full border bg-white text-xs font-semibold text-slate-700">
        {no}
      </div>
      <div className="pt-4 text-center">
        <div className="text-2xl font-semibold leading-9">{title}</div>
        <div className="mt-3 whitespace-pre-line text-sm text-slate-600">{subtitle}</div>
      </div>
    </div>
  );
}

function App() {
  const orders = useMemo(() => buildOrders(88), []);
  const initialShippingRecords = useMemo(() => buildShippingRecords(orders), [orders]);

  const [page, setPage] = useState<PageKey>("dashboard");
  const [selectedOrderNo, setSelectedOrderNo] = useState(orders[0].orderNo);

  const [keyword, setKeyword] = useState("");
  const [platformFilter, setPlatformFilter] = useState("全部");
  const [shopFilter, setShopFilter] = useState("全部");
  const [orderStatusFilter, setOrderStatusFilter] = useState("全部");
  const [auditStatusFilter, setAuditStatusFilter] = useState("全部");
  const [provinceFilter, setProvinceFilter] = useState("全部");
  const [logisticsFilter, setLogisticsFilter] = useState("全部");

  const [shippingTab, setShippingTab] = useState<ShippingTab>("单条录入");
  const [shippingKeyword, setShippingKeyword] = useState("");
  const [logisticsCompany, setLogisticsCompany] = useState(orders[0].logisticsCompany);
  const [trackingNo, setTrackingNo] = useState(orders[0].trackingNo);
  const [shippingMode, setShippingMode] = useState<ShippingMode>("首次发货");

  const [shippingRecordsState, setShippingRecordsState] =
    useState<ShippingRecord[]>(initialShippingRecords);
  const [shippingFeedback, setShippingFeedback] = useState<ShippingFeedback>(null);
  const [viewingRecord, setViewingRecord] = useState<ShippingRecord | null>(null);

  const selectedOrder = orders.find((item) => item.orderNo === selectedOrderNo) ?? orders[0];

  const provinceList = Array.from(new Set(orders.map((o) => o.province)));
  const shopList = Array.from(new Set(orders.map((o) => o.shopName)));

  const filteredOrders = orders.filter((item) => {
    const keywordOk =
      !keyword.trim() ||
      item.orderNo.includes(keyword) ||
      item.receiver.includes(keyword) ||
      item.goodsName.includes(keyword) ||
      item.city.includes(keyword) ||
      item.shopName.includes(keyword);

    const platformOk = platformFilter === "全部" || item.platform === platformFilter;
    const shopOk = shopFilter === "全部" || item.shopName === shopFilter;
    const orderStatusOk = orderStatusFilter === "全部" || item.status === orderStatusFilter;
    const auditStatusOk = auditStatusFilter === "全部" || item.auditStatus === auditStatusFilter;
    const provinceOk = provinceFilter === "全部" || item.province === provinceFilter;
    const logisticsOk = logisticsFilter === "全部" || item.logisticsCompany === logisticsFilter;

    return keywordOk && platformOk && shopOk && orderStatusOk && auditStatusOk && provinceOk && logisticsOk;
  });

  const filteredShippingRecords = shippingRecordsState.filter((item) => {
    if (!shippingKeyword.trim()) return true;
    return (
      item.orderNo.includes(shippingKeyword) ||
      item.company.includes(shippingKeyword) ||
      item.trackingNo.includes(shippingKeyword) ||
      item.shopName.includes(shippingKeyword)
    );
  });

  function handleSingleShippingSubmit() {
    const generatedTrackingNo =
      trackingNo ||
      `${logisticsCompany.slice(0, 2).toUpperCase()}${buildTodayPrefix()}${Math.floor(
        Math.random() * 900000 + 100000
      )}`;

    const newRecord: ShippingRecord = {
      id: `single-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      orderNo: selectedOrder.orderNo,
      platform: selectedOrder.platform,
      shopName: selectedOrder.shopName,
      importTime: buildNow(),
      company: logisticsCompany,
      trackingNo: generatedTrackingNo,
      importStatus: "已完成",
      batchNo: `FH-${buildTodayPrefix()}-${Math.floor(Math.random() * 900 + 100)}`,
      shippingMode,
      remark: shippingMode === "首次发货" ? "单条录入发货成功" : "修改发货处理成功",
    };

    setTrackingNo(generatedTrackingNo);
    setShippingRecordsState((prev) => [newRecord, ...prev]);
    setShippingFeedback({
      type: "success",
      text: `订单 ${selectedOrder.orderNo} 已提交发货回传，物流公司：${logisticsCompany}，运单号：${generatedTrackingNo}`,
    });
  }

  function handleMockBatchImport() {
    const baseTs = Date.now();
    const prefixes = ["ZT", "YT", "ST"];

    const sample: ShippingRecord[] = orders.slice(0, 3).map((item, idx) => ({
      id: `batch-${baseTs}-${idx}-${Math.random().toString(36).slice(2, 8)}`,
      orderNo: item.orderNo,
      platform: item.platform,
      shopName: item.shopName,
      importTime: buildNow(),
      company: logisticsOptions[idx % logisticsOptions.length],
      trackingNo: `${prefixes[idx]}${buildTodayPrefix()}${String(100000 + idx + Math.floor(Math.random() * 1000))}`,
      importStatus: idx === 0 ? "已完成" : idx === 1 ? "处理中" : "待处理",
      batchNo: `PL-${buildTodayPrefix()}-${200 + idx}`,
      shippingMode: idx === 2 ? "修改发货" : "首次发货",
      remark: idx === 0 ? "批量导入完成" : idx === 1 ? "批量导入处理中" : "待进一步处理",
    }));

    setShippingRecordsState((prev) => [...sample, ...prev]);
    setShippingFeedback({
      type: "success",
      text: "已模拟导入 3 条发货回传记录，导入结果已写入下方“导入记录”。",
    });
  }

  function handleReprocess(record: ShippingRecord) {
    setShippingRecordsState((prev) =>
      prev.map((item) =>
        item.id === record.id
          ? {
              ...item,
              importStatus: "处理中",
              remark: "已重新提交处理",
              importTime: buildNow(),
            }
          : item
      )
    );

    setShippingFeedback({
      type: "info",
      text: `订单 ${record.orderNo} 已重新处理，当前状态更新为“处理中”。`,
    });
  }

  function handleViewRecord(record: ShippingRecord) {
    setViewingRecord(record);
    setShippingFeedback({
      type: "info",
      text: `已查看订单 ${record.orderNo} 的发货记录。`,
    });
  }

  function resetFilters() {
    setKeyword("");
    setPlatformFilter("全部");
    setShopFilter("全部");
    setOrderStatusFilter("全部");
    setAuditStatusFilter("全部");
    setProvinceFilter("全部");
    setLogisticsFilter("全部");
  }

  const menuList: { key: PageKey; label: string }[] = [
    { key: "dashboard", label: "工作台" },
    { key: "orders", label: "订单管理" },
    { key: "shipping", label: "发货管理" },
    { key: "privacy", label: "隐私政策" },
    { key: "agreement", label: "用户协议" },
  ];

  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === "待发货").length,
    pddOrders: orders.filter((o) => o.platform === "拼多多").length,
    shippingRecords: shippingRecordsState.length,
    pendingProcess: orders.filter((o) => o.fulfillmentStage === "待处理").length,
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="flex min-h-screen">
        <aside className="w-72 bg-slate-900 px-5 py-6 text-white">
          <div className="text-2xl font-semibold leading-9">叮当·多平台订单统一管理系统</div>
          <div className="mt-3 text-sm leading-6 text-slate-400">
            面向商家自营业务的多平台订单统一管理与履约处理系统
          </div>

          <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-800/60 p-4 text-sm text-slate-300">
            <div className="font-medium text-white">系统定位</div>
            <div className="mt-2 leading-6">商家自用多平台订单统一管理系统，不对外提供服务。</div>
            <div className="mt-3 rounded-lg bg-slate-900 px-3 py-2 text-xs text-slate-400">
              首期接入：拼多多开放平台 API
            </div>
          </div>

          <nav className="mt-8 space-y-2">
            {menuList.map((item) => (
              <button
                key={item.key}
                onClick={() => setPage(item.key)}
                className={`w-full rounded-xl px-4 py-3 text-left text-sm transition ${
                  page === item.key ? "bg-blue-600 font-medium text-white" : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-800/60 p-4">
            <div className="text-sm font-medium text-white">数据使用边界</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>• 仅用于订单履约处理</li>
              <li>• 不对外提供或共享</li>
              <li>• 不用于非授权场景</li>
            </ul>
          </div>
        </aside>

        <main className="flex-1 p-6">
          {page === "dashboard" && (
            <div className="space-y-6">
              <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-2xl font-semibold">工作台</div>
                    <div className="mt-2 text-sm text-slate-500">
                      主要用于多平台订单统一汇总、订单详情查看、收件信息校验与处理、履约协同及发货回传。
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-700">系统状态：正常</div>
                </div>
              </header>

              <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
                <CardAction
                  title="平台订单汇总"
                  value={String(stats.totalOrders)}
                  desc="统一查看多平台订单"
                  onClick={() => setPage("orders")}
                />
                <CardAction
                  title="拼多多（首期）"
                  value={String(stats.pddOrders)}
                  desc="当前首期接入平台订单量"
                  onClick={() => {
                    setPlatformFilter("拼多多");
                    setPage("orders");
                  }}
                />
                <CardAction
                  title="待发货订单"
                  value={String(stats.pendingOrders)}
                  desc="点击进入订单管理"
                  onClick={() => {
                    setOrderStatusFilter("待发货");
                    setPage("orders");
                  }}
                />
                <CardAction
                  title="待处理订单池"
                  value={String(stats.pendingProcess)}
                  desc="点击进入订单管理"
                  onClick={() => setPage("orders")}
                />
                <CardAction
                  title="发货回传记录"
                  value={String(stats.shippingRecords)}
                  desc="点击进入发货管理"
                  onClick={() => setPage("shipping")}
                />
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <SectionTitle title="业务流程概览" desc="用于展示商家自营业务的整体履约主流程，V1.0 先打通拼多多订单获取、收件信息处理与发货回传最小闭环。" />

                <div className="rounded-2xl bg-slate-50 p-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-sm font-medium text-slate-700">订单来源平台</div>
                    <PlatformPill text="拼多多（首期）" active />
                    <PlatformPill text="抖音" />
                    <PlatformPill text="淘宝" />
                    <PlatformPill text="京东" />
                    <PlatformPill text="后续可扩展平台" future />
                  </div>

                  <div className="my-5 flex justify-center text-3xl text-slate-400">↓</div>

                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
                    <FlowStep
                      no="1"
                      title={"多平台\n订单接入"}
                      subtitle="首期接入：拼多多开放平台 API"
                      className="border-blue-300 bg-blue-50 text-blue-700"
                    />
                    <FlowStep
                      no="2"
                      title={"统一\n订单池"}
                      subtitle="系统内部处理"
                      className="border-sky-300 bg-sky-50 text-sky-700"
                    />
                    <FlowStep
                      no="3"
                      title={"订单详情\n获取"}
                      subtitle={"pdd.order.list.get\npdd.order.information.get"}
                      className="border-cyan-300 bg-cyan-50 text-cyan-700"
                    />
                    <FlowStep
                      no="4"
                      title={"收件信息\n校验与处理"}
                      subtitle="pdd.open.decrypt.batch"
                      className="border-emerald-300 bg-emerald-50 text-emerald-700"
                    />
                  </div>

                  <div className="my-5 flex justify-center text-3xl text-slate-400">↓</div>

                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
                    <FlowStep
                      no="5"
                      title={"生成待处理\n订单池"}
                      subtitle="系统内部处理"
                      className="border-amber-300 bg-amber-50 text-amber-700"
                    />
                    <FlowStep
                      no="6"
                      title={"履约处理\n（内部协同）"}
                      subtitle="系统内部处理"
                      className="border-orange-300 bg-orange-50 text-orange-700"
                    />
                    <FlowStep
                      no="7"
                      title={"发货回传与\n补充物流"}
                      subtitle={"主发货：pdd.logistics.online.send\n补充物流：extra / relation logistics"}
                      className="border-pink-300 bg-pink-50 text-pink-700"
                    />
                    <FlowStep
                      no="8"
                      title={"履约\n完成"}
                      subtitle="平台状态更新"
                      className="border-slate-300 bg-slate-50 text-slate-700"
                    />
                  </div>

                  <div className="my-5 flex justify-center text-3xl text-slate-400">↓</div>

                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="inline-flex rounded-xl bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700">
                        订单处理层
                      </div>
                      <ul className="mt-4 space-y-3 text-sm text-slate-700">
                        <li>• 统一字段结构</li>
                        <li>• 平台 / 店铺维度检索</li>
                        <li>• 形成待处理订单池</li>
                      </ul>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="inline-flex rounded-xl bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700">
                        履约协同层
                      </div>
                      <ul className="mt-4 space-y-3 text-sm text-slate-700">
                        <li>• 收件信息校验与处理</li>
                        <li>• 履约协同与异常标记</li>
                        <li>• 支撑复杂履约处理</li>
                      </ul>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="inline-flex rounded-xl bg-pink-100 px-4 py-2 text-sm font-medium text-pink-700">
                        发货回传层
                      </div>
                      <ul className="mt-4 space-y-3 text-sm text-slate-700">
                        <li>• 主发货回传</li>
                        <li>• 补充物流与关联运单</li>
                        <li>• 底单凭证上传</li>
                      </ul>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="inline-flex rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
                        数据使用层
                      </div>
                      <ul className="mt-4 space-y-3 text-sm text-slate-700">
                        <li>• 仅用于订单履约处理</li>
                        <li>• 不对外提供或共享</li>
                        <li>• 不用于非授权场景</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </section>

              <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <SectionTitle title="功能说明" />
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="font-medium">多平台订单汇总</div>
                      <div className="mt-2 text-sm text-slate-500">
                        支持对接多电商平台订单数据，V1.0 首期优先接入拼多多开放平台。
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="font-medium">统一订单管理</div>
                      <div className="mt-2 text-sm text-slate-500">
                        支持按平台、店铺、订单号、地区、订单状态等维度统一查询与处理订单。
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="font-medium">收件信息校验与处理</div>
                      <div className="mt-2 text-sm text-slate-500">
                        支持对履约所需的订单收件信息进行校验与处理，用于后续履约与发货。
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="font-medium">发货回传与补充物流</div>
                      <div className="mt-2 text-sm text-slate-500">
                        支持录入物流公司与运单号，并处理多包裹、补发、赠品等扩展场景。
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <SectionTitle title="核心 API 映射" />
                  <div className="space-y-3 text-sm">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="font-medium text-slate-900">订单获取</div>
                      <div className="mt-2 text-slate-600">pdd.order.list.get / pdd.order.information.get</div>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="font-medium text-slate-900">收件信息处理</div>
                      <div className="mt-2 text-slate-600">pdd.open.decrypt.batch</div>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="font-medium text-slate-900">主发货回传</div>
                      <div className="mt-2 text-slate-600">pdd.logistics.online.send</div>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="font-medium text-slate-900">补充物流 / 关联运单 / 底单上传</div>
                      <div className="mt-2 text-slate-600">
                        pdd.order.upload.extra.logistics / pdd.order.upload.relation.logistics / pdd.delivery.receipt.image.upload
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {page === "orders" && (
            <div className="space-y-6">
              <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-2xl font-semibold">订单管理</div>
                    <div className="mt-2 text-sm text-slate-500">
                      支持多平台订单统一检索、订单详情查看、收件信息校验与履约处理。
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-600">系统用户：订单专员</div>
                </div>
              </header>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-6">
                  <div className="xl:col-span-2">
                    <label className="mb-2 block text-sm text-slate-600">订单号 / 收件人 / 商品 / 城市 / 店铺</label>
                    <input
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                      placeholder="请输入关键字"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-600">平台来源</label>
                    <select
                      value={platformFilter}
                      onChange={(e) => setPlatformFilter(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option>全部</option>
                      {platformOptions.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-600">店铺名称</label>
                    <select
                      value={shopFilter}
                      onChange={(e) => setShopFilter(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option>全部</option>
                      {shopList.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-600">订单状态</label>
                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option>全部</option>
                      <option>待发货</option>
                      <option>已发货待签收</option>
                      <option>已签收</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-600">审核状态</label>
                    <select
                      value={auditStatusFilter}
                      onChange={(e) => setAuditStatusFilter(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option>全部</option>
                      <option>正常</option>
                      <option>审核中</option>
                    </select>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-4">
                  <div>
                    <label className="mb-2 block text-sm text-slate-600">收件省份</label>
                    <select
                      value={provinceFilter}
                      onChange={(e) => setProvinceFilter(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option>全部</option>
                      {provinceList.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-600">物流公司</label>
                    <select
                      value={logisticsFilter}
                      onChange={(e) => setLogisticsFilter(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option>全部</option>
                      {logisticsOptions.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </div>

                  <div className="xl:col-span-2 flex items-end gap-3">
                    <button className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white shadow-sm">
                      查询订单
                    </button>
                    <button
                      onClick={resetFilters}
                      className="rounded-xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-700"
                    >
                      重置
                    </button>
                    <button className="rounded-xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-700">
                      批量导出
                    </button>
                  </div>
                </div>
              </section>

              <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <div className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="text-lg font-semibold">统一订单池</div>
                    <div className="text-sm text-slate-500">共 {filteredOrders.length} 条订单</div>
                  </div>

                  <div className="max-h-[640px] overflow-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium">平台</th>
                          <th className="px-4 py-3 text-left font-medium">店铺</th>
                          <th className="px-4 py-3 text-left font-medium">订单号</th>
                          <th className="px-4 py-3 text-left font-medium">订单状态</th>
                          <th className="px-4 py-3 text-left font-medium">审核状态</th>
                          <th className="px-4 py-3 text-left font-medium">履约阶段</th>
                          <th className="px-4 py-3 text-left font-medium">收件地区</th>
                          <th className="px-4 py-3 text-left font-medium">商品信息</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((item) => (
                          <tr
                            key={item.orderNo}
                            onClick={() => {
                              setSelectedOrderNo(item.orderNo);
                              setTrackingNo(item.trackingNo);
                              setLogisticsCompany(item.logisticsCompany);
                            }}
                            className={`cursor-pointer ${
                              item.orderNo === selectedOrderNo ? "bg-blue-50" : "bg-white hover:bg-slate-50"
                            }`}
                          >
                            <td className="border-t border-slate-100 px-4 py-4">
                              <span className={`rounded-full px-3 py-1 text-xs font-medium ${getPlatformBadgeClass(item.platform)}`}>
                                {item.platform}
                              </span>
                            </td>
                            <td className="border-t border-slate-100 px-4 py-4">{item.shopName}</td>
                            <td className="border-t border-slate-100 px-4 py-4">{item.orderNo}</td>
                            <td className="border-t border-slate-100 px-4 py-4">
                              <Badge
                                text={item.status}
                                type={
                                  item.status === "待发货"
                                    ? "warn"
                                    : item.status === "已发货待签收"
                                    ? "success"
                                    : "default"
                                }
                              />
                            </td>
                            <td className="border-t border-slate-100 px-4 py-4">
                              <Badge text={item.auditStatus} type={item.auditStatus === "正常" ? "default" : "danger"} />
                            </td>
                            <td className="border-t border-slate-100 px-4 py-4">
                              <Badge
                                text={item.fulfillmentStage}
                                type={
                                  item.fulfillmentStage === "待处理"
                                    ? "warn"
                                    : item.fulfillmentStage === "处理中"
                                    ? "info"
                                    : item.fulfillmentStage === "待发货回传"
                                    ? "danger"
                                    : "success"
                                }
                              />
                            </td>
                            <td className="border-t border-slate-100 px-4 py-4">
                              {item.province} {item.city} {item.town}
                            </td>
                            <td className="border-t border-slate-100 px-4 py-4">{item.goodsName}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 text-lg font-semibold">订单详情</div>

                  <div className="space-y-4 text-sm">
                    <div>
                      <div className="text-slate-500">平台来源</div>
                      <div className="mt-1">
                        <Badge text={selectedOrder.platform} type="info" />
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">店铺名称</div>
                      <div className="mt-1 font-medium">{selectedOrder.shopName}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">订单号</div>
                      <div className="mt-1 font-medium">{selectedOrder.orderNo}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">订单状态</div>
                      <div className="mt-1">{selectedOrder.status}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">审核状态</div>
                      <div className="mt-1">{selectedOrder.auditStatus}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">收件人</div>
                      <div className="mt-1">{selectedOrder.receiver}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">联系电话</div>
                      <div className="mt-1">{selectedOrder.phone}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">省市区</div>
                      <div className="mt-1">
                        {selectedOrder.province} {selectedOrder.city} {selectedOrder.town}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">详细地址</div>
                      <div className="mt-1">{selectedOrder.address}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">商品信息</div>
                      <div className="mt-1">
                        {selectedOrder.goodsName}（商品ID：{selectedOrder.goodsId}）
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">购买数量</div>
                      <div className="mt-1">{selectedOrder.quantity}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">订单金额</div>
                      <div className="mt-1">¥{selectedOrder.amount}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">当前履约阶段</div>
                      <div className="mt-1">{selectedOrder.fulfillmentStage}</div>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button className="rounded-xl bg-slate-100 px-4 py-3 text-sm font-medium text-slate-700">
                      查看详情
                    </button>
                    <button
                      onClick={() => setPage("shipping")}
                      className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white"
                    >
                      进入发货管理
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {page === "shipping" && (
            <div className="space-y-6">
              <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="text-2xl font-semibold">发货管理</div>
                <div className="mt-2 text-sm text-slate-500">
                  用于录入物流公司与运单号，完成订单发货回传，并支持补充物流与关联运单场景。
                </div>
              </header>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap gap-2">
                  {(["批量导入", "单条录入"] as ShippingTab[]).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => {
                        setShippingTab(tab);
                        setShippingFeedback(null);
                      }}
                      className={`rounded-lg px-4 py-2 text-sm ${
                        shippingTab === tab ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="mt-5 rounded-xl bg-blue-50 px-4 py-3 text-sm text-slate-600">
                  {shippingTab === "单条录入"
                    ? "支持按订单号逐单录入快递公司与运单号，完成订单发货回传。"
                    : "支持批量导入发货数据，并在下方导入记录中查看处理结果。"}
                </div>

                {shippingFeedback && (
                  <div
                    className={`mt-4 rounded-xl px-4 py-3 text-sm ${
                      shippingFeedback.type === "success"
                        ? "bg-emerald-50 text-emerald-700"
                        : shippingFeedback.type === "warn"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {shippingFeedback.text}
                  </div>
                )}

                {shippingTab === "单条录入" && (
                  <>
                    <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm text-slate-600">订单号</label>
                        <input
                          value={selectedOrder.orderNo}
                          onChange={(e) => setSelectedOrderNo(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-slate-600">物流公司</label>
                        <select
                          value={logisticsCompany}
                          onChange={(e) => setLogisticsCompany(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                        >
                          {logisticsOptions.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-slate-600">运单号</label>
                        <input
                          value={trackingNo}
                          onChange={(e) => setTrackingNo(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-slate-600">发货模式</label>
                        <select
                          value={shippingMode}
                          onChange={(e) => setShippingMode(e.target.value as ShippingMode)}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                        >
                          <option>首次发货</option>
                          <option>修改发货</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                      当前订单：{selectedOrder.orderNo} ｜ 平台：{selectedOrder.platform} ｜ 店铺：{selectedOrder.shopName}
                      <br />
                      收件人：{selectedOrder.receiver} ｜ 收件地区：{selectedOrder.city} {selectedOrder.town}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        onClick={handleSingleShippingSubmit}
                        className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white"
                      >
                        确认发货回传
                      </button>
                      <button
                        onClick={() =>
                          setShippingFeedback({
                            type: "info",
                            text: `订单 ${selectedOrder.orderNo} 的录入内容已保存为草稿。`,
                          })
                        }
                        className="rounded-xl bg-slate-100 px-6 py-3 text-sm font-medium text-slate-700"
                      >
                        保存草稿
                      </button>
                    </div>
                  </>
                )}

                {shippingTab === "批量导入" && (
                  <>
                    <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8">
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
                        <div className="text-center">
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
                            24
                          </div>
                          <div className="mt-3 text-sm font-medium text-slate-700">24小时内可修改运单号</div>
                        </div>
                        <div className="text-center">
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
                            批
                          </div>
                          <div className="mt-3 text-sm font-medium text-slate-700">批量修改直接覆盖导入</div>
                        </div>
                        <div className="text-center">
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
                            多
                          </div>
                          <div className="mt-3 text-sm font-medium text-slate-700">支持多平台 / 多店铺订单回传</div>
                        </div>
                        <div className="text-center">
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
                            模
                          </div>
                          <div className="mt-3 text-sm font-medium text-slate-700">支持下载发货模板</div>
                        </div>
                      </div>

                      <div className="mt-8 text-center text-sm text-slate-500">拖拽或点击区域导入批量发货文件</div>

                      <div className="mt-5 flex justify-center gap-3">
                        <button
                          onClick={handleMockBatchImport}
                          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white"
                        >
                          模拟导入示例数据
                        </button>
                        <button className="rounded-xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-700">
                          下载发货模板
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3 text-sm">
                      <button className="rounded-lg bg-blue-50 px-4 py-2 text-blue-700">全部</button>
                      <button className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700">导入成功</button>
                      <button className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700">导入处理中</button>
                      <button className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700">待进一步处理</button>
                    </div>
                  </>
                )}
              </section>

              <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <div className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="text-lg font-semibold">导入记录</div>
                    <div className="flex gap-3">
                      <input
                        value={shippingKeyword}
                        onChange={(e) => setShippingKeyword(e.target.value)}
                        placeholder="输入订单号 / 店铺 / 快递公司 / 单号"
                        className="rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-500"
                      />
                      <button className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
                        查询
                      </button>
                    </div>
                  </div>

                  <div className="max-h-[480px] overflow-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium">平台</th>
                          <th className="px-4 py-3 text-left font-medium">店铺</th>
                          <th className="px-4 py-3 text-left font-medium">订单号</th>
                          <th className="px-4 py-3 text-left font-medium">导入时间</th>
                          <th className="px-4 py-3 text-left font-medium">快递公司</th>
                          <th className="px-4 py-3 text-left font-medium">快递单号</th>
                          <th className="px-4 py-3 text-left font-medium">导入状态</th>
                          <th className="px-4 py-3 text-left font-medium">发货模式</th>
                          <th className="px-4 py-3 text-left font-medium">操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredShippingRecords.map((item) => (
                          <tr key={item.id} className="bg-white hover:bg-slate-50">
                            <td className="border-t border-slate-100 px-4 py-4">
                              <span className={`rounded-full px-3 py-1 text-xs font-medium ${getPlatformBadgeClass(item.platform)}`}>
                                {item.platform}
                              </span>
                            </td>
                            <td className="border-t border-slate-100 px-4 py-4">{item.shopName}</td>
                            <td className="border-t border-slate-100 px-4 py-4">{item.orderNo}</td>
                            <td className="border-t border-slate-100 px-4 py-4 text-slate-500">{item.importTime}</td>
                            <td className="border-t border-slate-100 px-4 py-4">{item.company}</td>
                            <td className="border-t border-slate-100 px-4 py-4">{item.trackingNo}</td>
                            <td className="border-t border-slate-100 px-4 py-4">
                              <Badge
                                text={item.importStatus}
                                type={
                                  item.importStatus === "已完成"
                                    ? "success"
                                    : item.importStatus === "处理中"
                                    ? "info"
                                    : "warn"
                                }
                              />
                            </td>
                            <td className="border-t border-slate-100 px-4 py-4">{item.shippingMode}</td>
                            <td className="border-t border-slate-100 px-4 py-4">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleViewRecord(item)}
                                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700"
                                >
                                  查看
                                </button>
                                <button
                                  onClick={() => handleReprocess(item)}
                                  className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                                >
                                  重新处理
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="text-lg font-semibold">记录详情</div>
                  {viewingRecord ? (
                    <div className="mt-4 space-y-4 text-sm">
                      <div>
                        <div className="text-slate-500">平台</div>
                        <div className="mt-1">{viewingRecord.platform}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">店铺</div>
                        <div className="mt-1">{viewingRecord.shopName}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">订单号</div>
                        <div className="mt-1">{viewingRecord.orderNo}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">快递公司</div>
                        <div className="mt-1">{viewingRecord.company}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">运单号</div>
                        <div className="mt-1">{viewingRecord.trackingNo}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">导入状态</div>
                        <div className="mt-1">{viewingRecord.importStatus}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">发货批次</div>
                        <div className="mt-1">{viewingRecord.batchNo}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">备注</div>
                        <div className="mt-1">{viewingRecord.remark}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                      点击左侧“查看”可查看对应发货记录详情。
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {page === "privacy" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="text-2xl font-semibold">隐私政策</div>
              <div className="mt-3 text-sm text-slate-500">更新日期：{buildNow().slice(0, 10)}</div>

              <div className="mt-8 space-y-6 text-sm leading-7 text-slate-700">
                <div>
                  <div className="font-semibold text-slate-900">1. 系统用途</div>
                  <div className="mt-2">
                    叮当·多平台订单统一管理系统仅供商家自营业务内部使用，用于多平台订单汇总、统一订单处理、收件信息校验与处理、履约协同及发货回传，不面向公众提供开放注册或公共服务。
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-900">2. 数据处理范围</div>
                  <div className="mt-2">
                    系统仅处理实现订单履约所必需的订单相关信息，包括订单基础信息、商品信息、地区信息、物流信息及履约处理所需的收件相关信息。
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-900">3. 数据使用边界</div>
                  <div className="mt-2">
                    订单数据仅用于订单履约处理、发货回传及相关内部协同，不用于与订单履约无关的用途，不对外共享，不进行数据交易或公开展示。
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-900">4. 数据安全</div>
                  <div className="mt-2">
                    系统仅在合法授权和业务必需范围内处理相关数据，并通过权限控制、内部管理及流程约束降低数据误用风险。
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-900">5. 审核演示说明</div>
                  <div className="mt-2">
                    当前线上页面为审核演示站，仅使用模拟数据展示系统结构和功能，不接入真实拼多多 API，不展示真实订单、真实账号及真实隐私信息。
                  </div>
                </div>
              </div>
            </div>
          )}

          {page === "agreement" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="text-2xl font-semibold">用户协议</div>
              <div className="mt-3 text-sm text-slate-500">更新日期：{buildNow().slice(0, 10)}</div>

              <div className="mt-8 space-y-6 text-sm leading-7 text-slate-700">
                <div>
                  <div className="font-semibold text-slate-900">1. 使用主体</div>
                  <div className="mt-2">
                    本系统仅供商家自营业务内部人员使用，主要服务于订单处理、履约协同、发货回传等内部场景，不对外提供开放注册。
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-900">2. 使用范围</div>
                  <div className="mt-2">
                    用户应仅在合法、合规、与订单履约及商家运营协同相关的业务范围内使用本系统，不得将本系统用于非授权数据处理、违规抓取或与平台规则相冲突的用途。
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-900">3. 平台接入说明</div>
                  <div className="mt-2">
                    V1.0 阶段首期接入拼多多开放平台 API，其他平台能力为后续扩展方向。当前页面展示的多平台结构仅用于说明系统定位和后续扩展能力。
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-900">4. 禁止事项</div>
                  <div className="mt-2">
                    禁止将本系统用于对外提供数据服务、共享订单隐私信息、从事非授权场景使用，或规避平台规则开展违规操作。
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-900">5. 演示站说明</div>
                  <div className="mt-2">
                    当前系统为审核演示站，相关页面和数据仅用于展示系统结构与业务流程，不代表真实生产环境，不承载真实业务。
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;