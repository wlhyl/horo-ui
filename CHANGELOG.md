# Changelog

All notable changes to this project will be documented in this file.

## [0.64.0] - 2027-01-02

### Added

- 本命星盘与推运页新增「从古代星盘选择」入口（仅本命模式与推运页出生数据部分展示）：复用古代星盘档案弹窗选取记录，只取记录中的时间（年月日、时分秒、时区、夏令时）与地点（经纬度）回填表单（名称、性别、宫位系统保持不变），提交后由本命 horo-api 按该时间地点重新计算绘制星盘，不使用历史记录存储的行星与宫头数据；推运页仅回填出生数据，推运时间与现居住地不受影响
- 儒略历记录自动换算公历：记录 `is_julian` 为 true 时，前端通过儒略日数（JDN）算法将记录中的儒略历日期换算为对应公历日期再填入，保证与历史记录的行星位置为同一时刻
- 记录缺少必要字段时明确提示：年份、月份、日期、时区或地点缺失时经 `Result` 返回「缺少xxx」，弹窗告知用户该记录无法用于绘制星盘

## [0.63.0] - 2027-01-02

### Added

- 方向推运弧方向过滤新增「正向弧（福点双向）」模式：除福点外的象征星仅显示正向弧，福点同时包含正向弧与反向弧；该模式下界的反向弧过滤选择框与「全部」「反向弧」模式一样可用
- 方向推运相位类型过滤下拉新增「全部 / 传统 / 次要」分组选项：「全部」选中时取消其它选中项，「传统」「次要」同时选中等于「全部」，新选分组时自动取消该组内各具体相位类型的选中，清空后回到「全部」；传统组为除次要相位外的全部相位类型，次要组为 30° 左/右半六合、36° 九分相、45° 左/右八分相、72° 左/右五分相、108° 左/右补五分相、135° 左/右补八分相、144° 左/右倍五分相
- 方向推运 Significator、Promittor、相位类型三个多选下拉的选中文本在选中超过 3 项时仅显示前 3 项并以省略号（…）提示，避免下拉触发器文本过长

## [0.62.1] - 2026-12-30

### Fixed

- 修复移动端浏览器（如手机 Edge）中主向推运与中世纪小限的 Significator / Promittor 选中文本里 ASC/MC/DSC/IC 被渲染成占星字体的问题：原先用 `local('Verdana')` 限定四轴字母回退，移动端缺少 Verdana 时会失效并回落到 HamburgSymbols；改为用 `unicode-range` 将 HamburgSymbols 仅覆盖占星字形字符（`< E Q R T U W Y { } Œ ‹`），其余字符统一走 `var(--ion-font-family, sans-serif)`，不再依赖本机是否安装特定字体

## [0.62.0] - 2026-12-30

### Added

- 新增「主向推进位置」功能，适配 horo-api 1.27.0 新接口 `POST /api/process/directions/progressed_position`（Regiomontanus 黄道向运）：新建独立组件 `progressed_position`，输入出生时间、推运时间与出生地经纬度，表格显示各象征星（ASC/MC/DSC/IC、七行星、福点、两对月交点）在推运时刻的方向弧与正向、反向两组推进位置（赤经、赤纬、黄道经度、黄纬）；推运页与工作台输入面板「推运」分组均可进入。主限算法、换算方式与宫位系统在页面上均可选择（默认取推运面板与本命盘设置；当前后端仅实现黄道向运 + 1度=1年 + Regiomontanus 组合，其余选择返回未实现错误，为后端将来支持其它组合预留）

## [0.61.2] - 2026-12-27

### Fixed

- 修复主向推运与中世纪小限（方向弧）的 Significator / Promittor 下拉在选中并关闭后，选中文本只显示原始字母、未按占星字体显示的问题：选中文本渲染在 `ion-select` 的 shadow DOM 内，全局 `.astro-font` 无法穿透，改为通过 `::part(text)` 指定 HamburgSymbols 字体，四轴文本（ASC/DSC/IC/MC）仍保持文本字体

### Changed

- 收紧主向推运与中世纪小限 Significator / Promittor 选中文本中行星与四轴字形之间的间距：`--select-text-gap` 由 Ionic 默认 12px 调整为 0.15em

## [0.61.1] - 2026-12-26

### Fixed

- 修复古代星盘绘制报错：horo-api 1.25.0 月交点更名后，档案库仍输出旧命名 `NorthNode` / `SouthNode`，发给 `/api/horo/historical` 时因未知枚举值被拒绝（400 Payload error）；绘制历史星盘构建请求时将档案月交点映射为平均交点（`NorthNode` → `MeanNorthNode`、`SouthNode` → `MeanSouthNode`）

### Changed

- API 请求错误提示统一使用 `getApiErrorMessage`：本命星盘 image 组件的星盘获取，以及小限推运、法达、象限推运（含黄道经度推运与本命盘获取）、次限推运、日返/月返、太阳弧比较共 9 处原手工拼接 `error.message` / `error.error.message` 的错误处理统一替换，网络不可达、响应体异常等场景提示更友好且不再有 `error.error` 为 undefined 时崩溃的隐患

## [0.61.0] - 2026-12-25

### Added

- 适配 horo-api 1.26.0 真月交点：`PlanetName` 枚举新增 `TrueNorthNode` / `TrueSouthNode`，真北交点占星字体符号为 `{`、真南交点为 `}`，与后端序列化值保持一致
- 新增全局「交点显示」选项（平均交点 / 真交点 / 全部），localStorage 持久化，默认平均交点；选择框在本命/天象/衍生盘页面、推运输入面板与工作台输入面板与界系统并列展示。星盘绘制（本命、天象、衍生、比较盘、合成盘、日返月返、次限、小限、象限推运、承诺星盘）及相位格按模式过滤显示对应交点，方向推运表格始终显示两对交点
- 行星力量的交点合相按交点显示模式仅统计可见交点对的合相
- 方向推运与中世纪小限的 Significator / Promittor 筛选下拉中，行星与交点选项改用占星字体渲染字形（与星盘一致），需开启 Ionic `innerHTMLTemplatesEnabled` 配置

### Changed

- 工作台输入面板、本命盘与推运输入页面中含下拉框的表单行行高收紧（去除 ion-select 默认 44px 行高），各行间距视觉统一

## [0.60.0] - 2026-12-25

### Changed

- 适配 horo-api 1.25.0 月交点更名：`PlanetName` 枚举成员 `NorthNode` / `SouthNode` 更名为 `MeanNorthNode` / `MeanSouthNode`（平均月交点），与后端序列化值保持一致；承诺星盘、行星力量、气质、阿拉伯点、主向推运、占星骰子、星座尊贵表及占星字体映射等全部引用点同步更新，UI 显示不受影响；本版本须与 horo-api 1.25.0 配套使用，对旧版后端不兼容
- 平均月交点占星字体字符调整：北交点 `{` → `‹`，南交点 `}` → `Œ`，与 HamburgSymbols 字体中的实际字形对齐

## [0.59.0] - 2026-12-24

### Added

- 时间选择弹窗（horo-date-time）新增手动输入模式：滚轮选择旁新增「输入」按钮，可切换为年/月/日/时/分/秒六字段数字输入，支持 1900 年以前的年份（本命、天象、衍生、七政、推运等所有时间输入点同步生效）；确认时对各字段做合法性收敛（年份 100–9999，日按当月天数等），非法输入回退上次确认值；手动输入非默认范围的年份后，滚轮年份列表以该年份为中心重新生成 300 年范围，保证输入过的年份仍可继续用滚轮微调

### Changed

- 主向推运筛选行界的反向弧开关由独立「界:」标签改为 checkbox 自带文字「界反向弧」

## [0.58.0] - 2026-12-23

### Added

- 主向推运方向表新增界的反向弧开关：弧方向选择「全部」或「反向弧」时显示「界」checkbox（正向弧不显示），默认不勾选即隐藏界的反向弧条目，勾选后显示；「全部」模式下仅隐藏弧 < 0 的界条目，正向弧界条目不受影响；重置筛选恢复默认隐藏

### Changed

- 行星力量表表格新增鼠标悬停行高亮：悬停行背景加深并显示蓝色描边，便于快速定位当前所在星座行

## [0.57.0] - 2026-12-23

### Added

- 主向推运适配 horo-api 新增的次要相位承诺星：`Promittor` 联合类型与 `PromittorType` 枚举新增左右成对的 30/36/45/72/108/135/144 度相位——`sinisterSemisextile` / `dexterSemisextile`（30°，顺弧 +30°、逆弧 −30°）、`sinisterNovile` / `dexterNovile`（36°）、`sinisterSemiSquare` / `dexterSemiSquare`（45°）、`sinisterQuintile` / `dexterQuintile`（72°）、`sinisterSesquiquintile` / `dexterSesquiquintile`（108°）、`sinisterSesquiquadrate` / `dexterSesquiquadrate`（135°）、`sinisterBiquintile` / `dexterBiquintile`（144°），均不带黄纬，位于承诺星枚举末尾；每日方向弧推运与太阳弧推运复用同一生成逻辑，自动包含该相位结果，相位类型筛选下拉自动包含对应选项
- 承诺星盘本地承诺星计算（`calculatePromittors`）同步生成上述左右次要相位承诺星，按左相位蓝 / 右相位红着色，次要相位（30°、36°、45°、72°、108°、135°、144°）配置置于各绘制配置末尾

### Changed

- 次要相位符号渲染：30° → `i`、45° → `y`、135° → `u` 使用占星字体（HamburgSymbols）；36° 直接以 `36°` 文本显示（新增 `aspectDisplayFontFamily`，不使用占星字体）；72° → `Q`、144° → `bQ`、108° → `108°` 使用文本字体（Verdana），`aspectDisplayFontFamily` 扩展至 36/72/108/144 度相，方向表、小限表、象限推运表与承诺星盘图统一生效

## [0.56.0] - 2026-12-22

### Added

- 主向推运适配 horo-api 新增的带纬度承诺星：`Promittor` 联合类型与 `PromittorType` 枚举新增 `conjunctionLat`（合相（纬度））、`oppositionLat`（对冲（纬度））、`antiscoinsLat`（映点（纬度））、`contraantisciasLat`（反映点（纬度）），方向表显示 `lat` 标记区分带纬度与不带纬度条目；仅主向推运返回这些类型，每日方向、太阳弧已过滤，小限、象限推运不受影响

## [0.55.0] - 2026-12-12

### Added

- 新增全局界系统（`TermSystem`）选择：托勒密界 / 埃及界，值存于 `HoroStorageService.termSystem`（localStorage `term_system`，默认托勒密界），新建共享选择组件 `term-system-select`
- 本命/天象/衍生盘表单页（native.page）、推运输入页（process.page）、工作台推运设置面板（input-panel）、主限方向、中世纪小限、象限推运、承诺星盘的筛选行均可切换界系统
- 新建 `process/enum/term-system.ts` 枚举与 `zodiac.ts` 共享界表函数 `termTable`

### Changed

- 适配 horo-api 界系统参数：主限方向（含太阳弧、每日方向）、中世纪小限（4 种模式）、象限推运共 8 类请求新增必填 `term_system` 字段；自定义日/月小限请求类型改为 `DayProfectionRequest` / `MonthProfectionRequest`
- 所有涉及界的本地计算跟随全局选择：象限推运图界线、承诺星盘界线与界承诺星（`calculatePtolemyBounds` 更名 `calculateTermBounds`）、尊贵计算链（行星力量、接纳、气质）全链透传 `termSystem`（`getDignityLordsAt` 参数必填）
- 详情页（app-native-detail，本命/返照/次限盘共用）不含选择框，统一按已选界生成，子组件随界系统变化即时重算

## [0.54.0] - 2026-12-02

### Added

- 七政详情页新增「八字流年大运」卡片：展示四柱、排运方向（顺排/逆排）、起运岁数与起运时间、10 个大运表格；点击大运行展开其 10 个流年（流年干支 + 公历年份），再次点击收起，默认折叠
- 适配 horo-api 新增的 `bazi_da_yun` 字段：`response-qizheng.ts` 新增 `LiuNian`、`DaYun`、`BaZiDaYun` 接口，`Horoscope` 补充 `bazi_da_yun` 字段

### Changed

- 七政及七政比较盘请求新增 `gender` 性别字段（取自档案性别），用于八字大运排运方向（阳男阴女顺排，阴男阳女逆排）

## [0.53.0] - 2026-12-02

### Added

- 详情页新增「光线传递」（Translation of Light）：行星 A 离相位行星 B、同时入相位行星 C 时，判定 A 将 B 的光线传递给 C；离相/入相关系可为相位、映点或反映点（映点/反映点显示文字标签，相位显示符号），参与星体为七传统行星，A 须为相位中的移动方（|speed| 较大一方）；比较盘详情页不展示
- 新建 `utils/light-translation/light-translation.ts` 计算工具：本命/返照/次限盘复用盘面相位的入相/出相标志并按速度推导移动方
- 新建共享组件 `horo-common/light-translation`（standalone）：卡片展示「B 出相 → A → C 入相」流向，含相位符号与容许度；共用 `app-native-detail` 详情组件的本命盘、返照盘、次限盘页面接入（位于反映点卡片之后）
- 详情页新增「光线集中」（Collection of Light）：行星 A、B 同时入相位行星 C 时，判定 C 集中了 A、B 的光线；参与关系与光线传递一致（相位、映点、反映点，仅七传统行星），且 C 的移动速度须严格慢于每个来源星；新建 `utils/light-collection/light-collection.ts` 计算工具（关系种类 `LightRelationKind` 复用光线传递模块）；新建共享组件 `horo-common/light-collection`（standalone）：卡片展示集中星居中、来源星分列左右以箭头指向中间，共用 `app-native-detail` 详情组件的本命盘、返照盘、次限盘页面接入（位于光线传递卡片之后）

### Changed

- 容许度格式化函数提取为共享：`formatOrb`（X°YY'ZZ" 格式）提取至 `utils/horo-math/horo-math.ts`，光线传递、光线集中、接纳三个组件删除各自的重复实现，改为引用共享函数

## [0.52.0] - 2026-11-13

### Changed

- 适配 horo-api 1.20.0：映点与反映点加入入相/出相展示，三处详情页（本命、古代星盘、比较盘）映点/反映点列表追加「入相/出相」状态
- 阿拉伯点相位表格状态列不再区分类型：映点/反映点行也显示入/出（原来显示 —）
- 同步 `utils/lots/lots.ts` 本地算法：新增公共函数 `isApply`，映点/反映点的 apply 由硬编码 false 改为按虚拟星体运动判定（黄经反射、速度取反，四轴优先否则快速方为移动方）

## [0.51.0] - 2026-11-06

### Changed

- 详情页文字放大加深显示（适配视力不佳）：正文 17px、卡片标题 19px 加粗，阿拉伯点表格 16px；星力、接纳、气质子组件同步调整，低对比度灰色统一加深
- 阿拉伯点表格列宽紧凑化：不再撑满整行，列宽按内容收缩
- 阿拉伯点顺序调整为：财富点、子女点、视力点

## [0.50.0] - 2026-11-05

### Added

- 详情页新增阿拉伯点「财富点」（PartofWealth）：黄道经度 = ASC + 2宫头黄道度数 - 2宫主黄道度数（依据《明译天文书》，不区分昼夜），2宫主取2宫头所落星座的入庙守护星；本命盘、返照盘、次限盘详情页共用生效

## [0.49.0] - 2026-11-05

### Added

- 详情页新增阿拉伯点「子女点」：黄道经度 = ASC + 5宫头黄道度数 - 5宫主黄道度数（依据《明译天文书》，不区分昼夜），5宫主取5宫头所落星座的入庙守护星
- 阿拉伯点（子女点、视力点）新增相位计算：逐行移植后台福点算法（相位值/定点容许度/整星座确认/入出相位），另计算映点与反映点；计算对象为七行星、南北交与四轴
- 新建 `utils/lots/lots.ts` Lot（阿拉伯点）计算工具，便于后续扩展更多 Lot

### Changed

- 详情页原「视力点」列表重构为两张表格：「阿拉伯点」表（视力点(日)、视力点(月)、子女点合并展示黄道位置与计算公式）和「阿拉伯点相位」表（相位/映点/反映点统一平铺，含类型、相位符号、入/出、偏移度数）；本命盘、返照盘、次限盘详情页共用生效
- 升级 Docker 构建镜像：构建阶段 node 24.18.0 → 24.22.1，运行阶段 nginx 1.29-alpine-slim → 1.31-alpine-slim

## [0.48.0] - 2026-10-29

### Changed

- 返照盘步进默认单位随返照类型自动设定：日返默认步进"年"，月返默认"月"，每日回归默认"日"（沿用中世纪小限的 `defaultStepUnit` getter 模式），点击单位标签仍可循环切换；独立页面与工作台嵌入模式行为一致

## [0.47.0] - 2026-10-25

### Added

- 占星骰子新增保存/更新功能：掷骰结果可保存为骰子记录（调用 horo-storage `POST /dice`），保存成功后按钮变为"更新"，修改事项后再次点击即更新该记录（`PUT /dice/{id}`）；重新掷骰或切换体系清空结果后视为新记录，再次保存为新增
- 保存前校验登录状态，未登录提示"请先登录后再保存记录"；保存/更新结果与失败原因通过 IonAlert 提示，错误信息经 getApiErrorMessage 统一提取
- ApiService 新增 `addDice`/`updateDice` 方法，新增骰子记录接口定义（`type/interface/horo-admin/dice.ts`）

### Changed

- 占星骰子"事项"改为必填：保存时校验事项非空且不超过 255 字符，输入框提示文案由"简短说明（可选）"改为"简短说明（必填）"

## [0.46.0] - 2026-10-24

### Added

- 占星骰子新增七政四余模式：掷骰区新增"七政四余"勾选框（勾选启用、默认不勾选保持西洋模式），七政四余模式使用七政十一曜（太阳/月亮/水星/金星/火星/木星/土星 + 计都/罗喉/月孛/紫气）掷骰，符号沿用 HamburgSymbols 占星字体（计/罗对应南北交符号），月孛显示黑月莉莉丝符号 ⚸，紫气显示空心云朵轮廓图标
- 勾选切换七政四余模式时自动清空上一次掷骰结果

## [0.45.0] - 2026-10-23

### Added

- 占星骰子新增"事项"输入：掷骰区顶部新增可选"事项"单行输入框，格式为"事项：简短说明文字"，输入内容在多次掷骰间保留
- 占星骰子结果下方显示每次掷骰的时间（yyyy-MM-dd HH:mm:ss）
- 未掷骰时三张卡片常驻显示灰色"?"及行星/星座/宫位类别提示

### Changed

- 占星骰子掷骰按钮样式对齐本命页表单风格：掷骰按钮改用 `fill="clear"` 去除实底背景

## [0.44.0] - 2026-10-21

### Added

- 新增占星骰子功能：新增 `/dice` 独立工具页，点击"掷骰"随机生成 行星 + 星座 + 宫位 三项结果，以 HamburgSymbols 占星符号与中文对照展示；行星使用传统七行星与南北交点（不含三王星），宫位为 1-12
- 首页宫格新增"占星骰子"入口（位于"行星力量表"之后，dice-outline 图标）：`Path` 枚举新增 `Dice`，注册懒加载路由
- 掷骰过程附带轻微抖动动画，结果淡入显示，掷骰期间按钮禁用防连点

## [0.43.0] - 2026-10-21

### Added

- 中世纪小限（含自定义月小限、自定义日小限、自定义月返日小限）新增时间步进功能：页面底部与工作台嵌入模式图表底部新增 `horo-date-time-change` 步进条，点击一次按 年/月/日/时/分/秒 前进或后退推运时间并自动重新计算（复用既有 300ms 防抖管线，快速连点仅发一次请求）
- 步进默认单位随小限类型自动设定：中世纪小限（年小限）默认步进"年"，自定义月小限默认"月"，自定义日小限/自定义月返日小限默认"日"，点击单位标签仍可循环切换

### Changed

- `horo-date-time-change` 共享组件：`stepUnit` 输入改为 `StepUnit` 字符串枚举（枚举值即界面显示文本），新增导出 `StepUnit` 与 `Step` 类型，支持外部指定初始步进单位，默认仍为"年"；内部单位循环与步进字段映射由 switch 简化为数组取模与字段映射表，未绑定该输入的既有使用方不受影响

## [0.42.0] - 2026-10-14

### Added

- 新增太阳弧比较盘功能：对接后端 `/api/process/solar_arc/comparison` 接口（本命盘为内圈、太阳弧推进为外圈，外圈行星/四轴/福点黄经按太阳弧弧长推进，无独立宫位），复用 `CompareComponent` 渲染双盘星盘与相位网格，页面显示太阳弧弧长
- 推运页面与工作台新增"太阳弧比本命"入口：`ProcessName`/`Path`/`ChartType` 枚举扩展，新增 `solar_arc_native` 路由与工作台窗口嵌入分支

## [0.41.0] - 2026-10-13

### Added

- 每日回归比较盘（每日回归比本命/本命比每日回归）新增「日返月返」复选框：未勾选时每日回归基于本命计算（原有行为），勾选后基于日返的月返计算每日回归（先取日返 return_date 作为月返 native_date，再取月返 return_date 作为每日回归 native_date），复用 v0.28.0 每日回归盘的实现模式

## [0.40.0] - 2026-09-11

### Changed

- 移除 zone.js，应用切换为 Angular zoneless 变更检测（zoneless change detection）
  - `main.ts`：改用 `provideZonelessChangeDetection()`，并用 `platformBrowser`（`@angular/platform-browser`）替换已弃用的 `platformBrowserDynamic`（`@angular/platform-browser-dynamic`）
  - 删除 `src/polyfills.ts` 中的 zone.js 引用与 `src/zone-flags.ts`
  - `package.json`：zone.js 由 `dependencies` 移至 `devDependencies`（仅供 `fakeAsync`/`tick` 测试使用）；依赖 `@angular/platform-browser-dynamic` 已移除（测试环境改用 `@angular/platform-browser/testing` 的 `platformBrowserTesting`）
  - zoneless 模式下异步回调（`subscribe`/`then`）中更新模板绑定字段不再自动触发变更检测，相关组件改为显式调用 `ChangeDetectorRef.markForCheck()` 刷新视图，涉及 `archive.page`、`archive/edit`、`synastry`、`qizheng-synastry`、`archive-selection-modal`、`historical-archive-selection-modal`、`user` 等组件
  - `archive.page` 初始加载后"检查内容是否填满视口并自动加载下一页"的逻辑由 `NgZone.onStable` 改为 `afterNextRender`，确保渲染完成后再测量滚动条

- 统一 HTTP 错误处理：各组件错误回调改用 `getApiErrorMessage()`（`src/app/utils/api-error/api-error`）提取用户友好的错误提示，并保留原有中文操作前缀（如"获取档案数据失败：""新增失败："等），涉及 `archive.page`、`archive-selection-modal`、`synastry`、`qizheng-synastry`、`archive/edit` 等组件

### Tests

- 更新 `archive.page.getNatives.spec.ts`：移除 `ApplicationRef`/`isStable` mock，改用 `fixture.detectChanges()` 驱动 `afterNextRender` 钩子

## [0.39.0] - 2026-09-10

### Added

- 中世纪小限盘新增宫头度数显示：小限时间下方按宫位展示 12 宫头的小限黄道位置（宫位号、星座符号、度分），`HoroscopeProfection` 接口补充 `profection_cusps` 字段
- 新增自定义月返日小限功能：对接后端 `/api/process/profection/custom/lunar-day` 接口（基于月返盘与每日回归盘计算日小限，返回中世纪小限盘数据），复用 `MedievalProfectionComponent` 扩展 `ProfectionMode.CustomLunarDay` 模式
- 自定义月返日小限支持"日小限算法"选择（太阳基准：推进速率均匀平滑 / 月亮基准：随月亮真实速度波动）：输入面板与组件内选择器（`CustomLunarDayProfectionMethod`），默认太阳基准
- 推运页面与工作台新增"自定义月返日小限"入口：`ProcessName`/`Path`/`ChartType` 枚举扩展，新增 `lunar_day_profection` 路由与工作台窗口嵌入分支，窗口标题支持"自定义月返日小限"

## [0.38.0] - 2026-09-07

### Added

- 古代星盘新增承诺星盘功能：绘制页底部新增"承诺星盘"入口，跳转至新增的 `historical/image/promittor` 子页面复用 `PromittorComponent` 渲染，通过 router state 传递适配后的星盘数据（与详情页跳转模式一致），无数据时显示"没有可显示的数据。"
- `PromittorComponent` 新增可选输入 `inputHoroscope`：支持直接传入已计算的星盘数据（如古代星盘适配后的 `Horoscope`），跳过 API 请求与加载状态；`inputHoroData` 改为可选，不影响本命页与工作台原有嵌入用法

## [0.37.0] - 2026-09-03

### Added

- 新增自定义月小限功能：对接后端 `/api/process/profection/custom/month` 接口（请求体与日小限同型，返回中世纪小限盘数据），复用 `MedievalProfectionComponent` 扩展 `ProfectionMode.CustomMonth` 模式
- 推运页面与工作台新增"自定义月小限"入口：`ProcessName`/`Path`/`ChartType` 枚举扩展，新增 `custom_month_profection` 路由与工作台窗口嵌入分支，窗口标题支持"自定义月小限"

## [0.36.0] - 2026-08-30

### Added

- 新增衍生盘功能（复用 native 模块，扩展 `Mode.Derived`）：以出生数据为基准，选择基准行星（七颗传统行星）以其斜升为基准计算衍生盘，调用 `/api/horo/derived` 接口
- home 页新增衍生盘入口（位于推运之后）；衍生盘页面表单增加基准行星选择器，绘图注释区跳过衍生盘不存在的日主星/时主星，隐藏存档/笔记按钮
- 工作台集成衍生盘：输入面板新增基准行星选择器，支持同时打开基于不同行星的衍生盘窗口（打开时快照行星，标题显示"衍生盘·行星名"）
- `HoroStorageService` 新增 `derivedPlanetName` 持久化存储，衍生盘页面与工作台共享基准行星选择

## [0.35.8] - 2026-08-29

### Fixed

- 修复七政星盘页面星盘已显示但"获取星盘"加载动画不消失：组件改为 OnPush 后，HTTP 回调中 `loading`/`isAlertOpen`/`message` 普通属性赋值不再触发视图刷新；改用 signal 状态管理

### Changed

- 七政四余模块改为独立组件：`QizhengPage`、`HoroComponent`、`QizhengHoroDetailComponent`、`KnowledgeComponent` 由 `standalone: false` 改为 `standalone: true` 并内联各自模板所需依赖（含 HoroCommonModule）；删除 `qizheng.module.ts` 与 `qizheng-routing.module.ts`，新建 `qizheng.routes.ts`，路由改为 `loadChildren` 直接懒加载
- 七政星盘获取数据失败的错误提示改用 `getApiErrorMessage` 统一处理，与 direction 等组件的错误处理惯例保持一致

## [0.35.7] - 2026-08-28

### Fixed

- 修复时区选择器无法选中 0 时区：`onDidDismiss` 中对 `event.detail.data` 的 truthy 判断将值 `0` 误判为取消，改为 `!== null` 精确区分确认与取消
- 修复古代星盘页面星盘已显示但"获取星盘"加载动画不消失：Angular v22 升级后进入 zoneless 变更检测，HTTP 回调中普通属性赋值不再触发视图刷新；组件改为 OnPush，加载中/星盘数据/错误弹窗状态改用 signal

## [0.35.6] - 2026-08-28

### Fixed

- 修复地图组件单选项文字右对齐、未紧跟单选按钮：`ion-radio` 内部对 host 应用 `justify-content: space-between`（shadow DOM 样式，外部 CSS 无法覆盖），改用原生属性 `justify="start"`，与 `label-placement="end"` 组合实现按钮在左、文字紧贴其后左对齐

## [0.35.5] - 2026-08-27

### Fixed

- 修复笔记页在无记录（horoData.id == 0）时一直显示加载中：`isLoading` 初始值 `true`，而该分支早退时才置 `false`，信号初始值改为 `false` 避免依赖早退写入
- 修复用户页登录成功后仍显示登录表单：`authService.isAuth` 是读 localStorage 的普通 getter，登录 HTTP 回调中的普通赋值不会标记 OnPush 视图刷新；改用本地 `isAuth` signal，并在 `ionViewWillEnter` 中重新同步以处理页面缓存期间 token 过期
- 升级 `@ionic/angular` `^9.0.0` → `^9.0.1`：同步 Ionic 官方对 `ion-radio` 处理布尔类型值的修复

### Changed

- 统一项目中所有 `ion-radio` 的文本布局为 `label-placement="end"`：原本分离的 `<ion-label>` + `<ion-radio>` 组合改为将文本直接置于 `<ion-radio>` 内部并显式指定 `label-placement="end"`，与 native 页面写法保持一致。涉及 synastry-input、process、input-panel、qizheng、map、archive edit 共 6 个模板、10 组 radio
- 行星力量表页面改为独立组件：`PowerPage` 由 `standalone: false` 改为 `standalone: true` 并内联所需依赖（CommonModule、FormsModule 及模板用到的 Ionic 组件）；删除 `power.module.ts` 与 `power-routing.module.ts`，路由改为 `loadComponent` 直接懒加载
- 清除缓存页面改为独立组件：`CleanPage` 由 `standalone: false` 改为 `standalone: true` 并内联模板用到的 Ionic 组件（模板未使用 CommonModule/FormsModule 指令，故不再引入）；删除 `clean.module.ts` 与 `clean-routing.module.ts`，路由改为 `loadComponent` 直接懒加载
- 说明页面改为独立组件：`AboutPage` 由 `standalone: false` 改为 `standalone: true` 并内联模板用到的 Ionic 组件；删除 `about.module.ts` 与 `about-routing.module.ts`，路由改为 `loadComponent` 直接懒加载
- 用户页面改为独立组件：`UserPage` 由 `standalone: false` 改为 `standalone: true` 并内联 FormsModule 与模板用到的 Ionic 组件；删除 `user.module.ts` 与 `user-routing.module.ts`，路由改为 `loadComponent` 直接懒加载
- 主页变更检测策略由 Eager 改为 OnPush：模板中 `@if (authService.isAuth)` 依赖的档案库入口为普通 getter，OnPush 下登录/注销后该入口不会刷新；导航跳转经 router 事件驱动，`navigate()` 由模板 `(click)` 事件触发刷新，不受影响

## [0.35.4] - 2026-08-24

### Fixed

- 修复笔记页面内容从后台获取后不显示：路由页面挂在 ion-router-outlet 的 OnPush 视图之下且无输入变化，zone tick 到此即断，普通字段异步赋值无法触发刷新；笔记组件状态（加载中/笔记内容/提示弹窗）改为 signal，写入时自动标记视图刷新，回调后立即显示
- 修复"选择档案记录"对话框关闭按钮图标不显示：archive-selection-modal 组件补注册遗漏的 `close-outline` 图标

## [0.35.3] - 2026-08-24

### Fixed

- 修复地理位置搜索结果不显示（嵌入与独立模式均存在）：modal 内容经 `ngTemplateOutlet` 挂在 ion-modal(OnPush) 下的 embedded view 中，`markForCheck` 只标记祖先链无法传播到该视图；地图组件查询状态（loading/error/结果列表）改为 signal，signal 写入经 `markAncestorsForTraversal` 打通遍历路径并直接标记 embedded view 的 reactive consumer，回调后立即刷新

### Changed

- 地图组件变更检测策略由 Eager 改为 OnPush：查询状态已 signal 化、普通字段均为事件驱动，刷新来源全部兼容 OnPush，同时避免父页面 zone tick 全量刷新时连带检测地图组件

## [0.35.2] - 2026-08-24

### Fixed

- 修复生产环境控制台两类报错：`index.html` 补充 `<meta name="mobile-web-app-capable">`（apple 前缀版本已弃用）；补注册 10 个组件遗漏的 ion-icon（archive 页面与两个档案选择器的 `list-outline` 等），消除 `Invalid base URL` 与 `Could not load icon` 报错
- 修复工作台嵌入的星盘组件初始不渲染问题：compare/return/secondary-progression/native image/profection/firdaria 组件在 HTTP 回调中赋值后未调用 `markForCheck`，OnPush 窗口链（工作台页面→窗口管理器→窗口框架）下整棵子树被跳过刷新，导致星盘/相位切换等 UI 不显示，点击 tab 触发模板事件后才出现
- 修复本命星盘页 footer 中存档/笔记按钮与左侧"1年"步进按钮未垂直居中：右侧操作列改为 flex 垂直居中

## [0.35.1] - 2026-08-24

### Changed

- Dockerfile 构建基础镜像 `node` 从 24.13.0 升级到 24.18.0

## [0.35.0] - 2026-08-24

### Changed

- 升级 `@ionic/angular` 至 v9：依赖从 ^8.8.12 升级到 ^9.0.0，全部模块与组件的导入路径由 `@ionic/angular` 迁移至 `@ionic/angular/lazy`
- `.browserslistrc` 将 Safari/iOS 最低版本提升至 16（Ionic 9 要求）
- 移除已弃用的 `IonicModule`（ts(6385)）：全部模块与组件改为从 `@ionic/angular` 导入独立组件（`IonContent`、`IonButton` 等），`AppModule` 以 `provideIonicAngular()` 替代 `IonicModule.forRoot()`
- 升级 `Angular` 至 v22

### Fixed

- 修复 4 个测试文件缺少 `provideIonicAngular()` 导致的 `No provider found for _ModalController` 失败（native/process/qizheng/synastry-input 页面测试）
- 修复档案库页面测试因 `ngZone.onStable` 自动加载链触发的浏览器断连挂起：eager 组件下 zone 在 `tick` 内稳定，未 mock 的 `getScrollElement` 抛错损坏 Zone 任务状态，现返回已解决的 Promise
- 修复工作台图标不显示：窗口关闭/最小化/最大化/隐藏按钮及 header 窗口下拉列表等图标因未通过 `addIcons` 注册而无法渲染（ion-icon CDN 懒加载不可达），现于工作台页面、窗口框架、输入面板组件本地注册全部所需图标；隐藏窗口状态图标 `eye-off-circle-outline` 在 ionicons 8 中不存在，改为 `eye-off-outline`

## [0.34.0] - 2026-08-23

### Added

- 古代星盘档案选择弹窗支持盘类型标识：卜卦盘记录名字前显示红色"H"徽标，与本命档案选择弹窗保持一致；`HistoricalHoroscopeRecord` 接口同步新增 `chart_type` 字段（对接 horo-storage-api 0.10.0 历史天宫图盘类型支持）

## [0.33.1] - 2026-08-19

### Fixed

- 修复档案编辑页姓名长度限制滞后于后端的问题：编辑组件与输入框 `maxlength` 仍限制为 1-30 字符，与 horo-storage-api 0.7.1 起将姓名长度放宽到 64 字符的变更不一致，现统一为 1-64 字符

## [0.33.0] - 2026-08-16

### Added

- 工作台窗口标题动态显示选中的象征星：主向推运、每日回归方向弧、中世纪小限、自定义日小限窗口中恰好选中一个象征星（行星或宫头）时，窗口标题栏与右侧窗口下拉列表显示如「主向推运-☉」「中世纪小限-3C」，选中 0 个或多个时恢复基础标题
- `DirectionComponent`、`MedievalProfectionComponent` 新增 `titleChange` 输出事件，象征星选择变化时向工作台上报当前窗口标题；`WindowService` 新增 `updateWindowTitle` 方法同步更新窗口标题

## [0.32.2] - 2026-08-15

### Changed

- 工作台性能优化：工作台页面、窗口管理器、窗口框架组件启用 OnPush 变更检测，`WindowService` 窗口状态 signal 化（`visibleWindows`/`topWindowId` 改为 `computed` 派生），拖拽/调整窗口时仅重渲染被拖拽窗口，不再触发全应用变更检测
- 移除工作区尺寸的模板绑定，改为事件发生时（打开窗口、最大化、拖拽开始）读取一次布局尺寸，消除拖拽过程中的布局抖动
- 最小化/隐藏的窗口不再从 DOM 销毁，改为 `display: none` 隐藏，恢复时不再重新请求 API 与重建星盘 canvas，并保留滚动与交互状态

## [0.32.1] - 2026-08-04

### Changed

- 更新次限推运页面与工作台输入面板的提示文案：次限宫位计算由「固定使用出生地」改为「固定使用居住地」，与 0.32.0 起次限推运实际使用推运所在地经纬度的行为一致

## [0.32.0] - 2026-08-04

### Changed

- 次限推运（含次限与本命比较盘）的星盘计算改用推运所在地的大地经纬度，与日返/月返/每日回等返照盘保持一致。此前使用本命出生地经纬度，现已改为从 `processData.geo` 读取推运所在地

## [0.31.0] - 2026-08-03

### Added

- 新增次限推运功能，支持「1天=1年」与「1度=1年」两种算法，默认使用「1度=1年」
- 新增次限推运星盘页面及工作台窗口，展示太阳回归时间和实际次限计算时间
- 新增次限与本命盘比较盘：本命盘绘制在内圈，次限盘绘制在外圈
- 次限推运支持传统推运页面与 Workbench 输入面板入口

### Changed

- 次限盘宫位计算统一使用本命盘出生地
- 推运页面 `@for` 列表的 `track` 表达式统一改为按 primitive 字段（`option.value`）跟踪，避免对象引用变化导致不必要的 DOM 重建
- `ImageComponent`、`CompareComponent`、`ReturnComponent` 的 `ngOnChanges` 增加 `initialized` 守卫，避免首次初始化时重复赋值

## [0.30.0] - 2026-07-22

### Added

- 档案库支持盘类型（chart_type）字段：新增/编辑记录时可选择本命盘（natal）或卜卦盘（horary），默认本命盘
- 档案库支持时间精准标识（is_time_precise）字段：仅本命盘有意义，卜卦盘时禁用该开关
- 档案列表新增视觉标识：卜卦盘名字前显示红色"H"徽标，时间精准的本命盘名字呈绿色
- `SearchHoroscopeRecordRequest` 接口新增可选 `chart_type` 与 `is_time_precise` 过滤字段

### Changed

- `NoteComponent`、`ImageComponent` 新增/更新记录时携带 `chart_type` 与 `is_time_precise` 字段

## [0.29.1] - 2026-07-18

### Added

- 新增中国夏令时检测提示：在用户输入(确认)出生时间后，检测该时间是否处于中国夏令时实施期间(1986-1991)，若时区为中国(UTC+8)且日期在夏令时区间内，弹出 Alert 提示用户确认是否需要勾选夏令时复选框
- `DateTimeComponent` 新增 `dateChange` 输出事件：用户确认日期选择器或点击"现在"图标时触发一次，携带完整日期时间，方便页面在单次确认时执行回调
- 新增 `src/app/utils/dst/dst.ts` 工具函数：硬编码 1986-1991 中国夏令时区间（起始日 02:00 含，结束日 02:00 不含），提供 `isInChineseDST()` 判定函数

### Changed

- `NativePage`、`ProcessPage`、`InputPanelComponent` 接入夏令时检测：仅 tz=8 时检查，通过 AlertController 弹窗提示，不自动勾选 st 复选框。ProcessPage 仅检查本命时间（不检查推运时间），InputPanelComponent 检查本命时间与天象时间（不检查推运时间）

## [0.29.0] - 2026-07-18

### Added

- 新增"每日回归方向弧"功能：以每日回归时间为基准（视为本命时间）计算方向弧，方向弧转时间采用固定 360°=24 小时换算（1°≈4 分钟）。复用主向推运组件，通过 `DirectionMode.DailyDirection` 区分
- 每日回归方向弧支持两种算法：太阳弧风格（弧 = 承诺星黄经 − 显著星黄经）、黄道向运风格（主向推运 SemiArc 算法）
- 每日回归方向弧支持「日返月返」复选框：未勾选时基于本命计算每日回归，勾选后基于日返的月返计算每日回归（先取日返 return_date 作为月返 native_date，再取月返 return_date 作为每日回归 native_date），与每日回归盘行为一致
- 每日回归方向弧在工作台窗口管理中可独立打开，窗口标题为「每日回归方向弧」

### Changed

- 返照盘详情面板复用本命盘 `app-native-detail` 组件，移除旧的 `process/return/detail` 目录。返照盘详情现包含行星力量、接纳、互容、气质、视力点、映点、反映点卡片；恒星卡片因返照盘无 `fixed_stars` 数据显示为空列表。`ReturnHoroscope` 接口新增可选 `fixed_stars?` 字段，相关工具函数与子组件输入类型改为 `Horoscope | ReturnHoroscope | null`

## [0.28.0] - 2026-07-16

### Added

- 每日回归盘新增「日返月返」复选框：未勾选时基于本命计算（原有行为），勾选后基于日返的月返计算每日回归（先取日返 return_date 作为月返 native_date，再取月返 return_date 作为每日回归 native_date）

### Changed

- `getDailyReturnData()` 支持按 `isSolarReturn` 分支：勾选时走 `getLunarDailyReturnData()` 三步链式（日返→月返→每日回归），否则走原有本命逻辑
- `process.page.html` 与 `input-panel.component.html` 中复选框显示条件加入 `DailyReturn`，标签按类型切换（每日回归显示「日返月返」，月返显示「日返月亮」）

## [0.27.0] - 2026-07-15

### Added

- 本命盘详情页新增「行星力量」卡片：展示 7 颗传统行星及福点的先天尊贵(庙/旺/三分/界/面/陷/弱/游离/互容)与后天力量(宫位/顺逆行/快慢/东西方/月相/日光条件/相位/包围)及总分，并计算星盘主星（7 颗传统行星中分数最高者）。三分主星采用 Lily 版本，界采用托勒密界。日光条件阈值：日核 <0°17'、燃烧 0°17'~8°30'、太阳光束下 8°30'~17°。宫位计算采用 5 度规则并在星座边界做调整。福点仅计算先天尊贵与宫位/日光条件/相位等后天力量，不计算运动相关项（顺逆行/快慢/东西方/月相），不算游离星。新增独立组件 `PlanetPowerComponent` 与工具 `src/app/utils/planet-power/planet-power.ts`
- 本命盘详情页新增「气质」卡片：依据传统体液学说收集影响气质的行星与星座（1 宫主星、1 宫内行星、与 ASC 相位行星、月亮及其相位行星、太阳、星盘主星、相关星座），按热/冷/干/湿四性质计次，计算四体液（多血质/粘液质/胆汁质/抑郁质）分数与占比。表格支持编辑四性质后实时重算并提供重置按钮。南北交点与 ASC 形成相位时只计入合相，不计入其他托勒密相位。新增独立组件 `TemperamentComponent` 与工具 `src/app/utils/temperament/temperament.ts`
- 本命盘详情页新增「接纳」与「互融」卡片：接纳指行星 A 与行星 B 有相位且 B 位于 A 的庙/旺/三分/界/面之一；互融指 A 与 B 相互对对方位置有尊贵（不要求相位）。接纳方/互融双方限于七传统行星，被接纳方可为七传统行星、福点、ASC/DSC/MC/IC。显示相位符号、容许度及尊贵种类标签。新增独立组件 `ReceptionComponent` 与工具 `src/app/utils/reception/reception.ts`
- `PlanetName` 枚举添加 `isSuperior()`、`isInferior()`、`isBenefic()`、`isMalefic()` 方法
- 新增 `Result<T, E>` 类型用于函数返回值错误传递

### Changed

- 重构 `planet-power.ts`：提取共享原语 `getDignityLordsAt(zodiac, degree)` 到 `image/zodiac.ts`，`calculatePlanetDignity` 改用该原语，删除内联 term 区间循环与 face 度数判定，行为等价
- 将行星力量卡片与气质卡片从 `DetailComponent` 抽取为独立组件 `PlanetPowerComponent` 与 `TemperamentComponent`
- 月相判定：增光 0°<elongation≤180°，减光 elongation>180°，新月为过渡点；东西方判定：东方 elongation>180°，西方 0°<elongation<180°，合相/对冲为过渡点
- 行星力量与气质模块统一使用 `getPlanetHouse` 判断宫位
- `horo-math.ts` 新增 `angularDistance` 与 `inCircularRange` 工具函数

### Fixed

- 修正 `calculatePlanetDignity` 误含日光条件计算，仅保留先天尊贵判定
- 修正 `test-data-factory.spec.ts` 中 `ReturnHoroscope` 接口 `houses_cusps` → `cusps` 及缺失的 `profection_arc_to_date_method`

## [0.26.4] - 2026-07-07

### Fixed

- 修正托勒密界边界计算错误：界端点 `i * 30 + term.d` 不应加 1。原代码 `term.d !== 30 ? i * 30 + term.d + 1 : i * 30 + term.d` 改为 `i * 30 + term.d`；`getTermRange` 中 `start`/`end` 同步去掉 `+1`。涉及文件：`promittor.ts`（`calculatePtolemyBounds`、`getTermRange`）、`quadrant_process.component.ts`

### Changed

- 主向推运组件默认显示正向弧：`arcDirectionFilter` 初始值与 `resetFilters` 重置值从 `'all'` 改为 `'direct'`

## [0.26.3] - 2026-07-05

### Fixed

- 修复自定义日小限页面标题仍显示为「中世纪小限」的问题：`MedievalProfectionComponent` 在非 embedded 模式下通过路由访问时，`ngOnInit` 只设置了 `mode` 属性，未根据 `mode` 更新 `title` 属性

## [0.26.2] - 2026-07-03

### Fixed

- 修复推运表 promittor/significator 列中星座为白羊座（sign=0）或宫头为第 1 宫（cusp=0）时不显示的问题：模板中 `@if (getSign(...); as signNum)` / `@if (getCusp(...); as cusp)` / `@if (getSignificatorCusp(...); as cusp)` 将 0 视为 falsy 而跳过渲染。改为 `@let` + 显式 `!== null` 判断。涉及组件：DirectionComponent、MedievalProfectionComponent、QuadrantProcessComponent

## [0.26.1] - 2026-07-01

### Fixed

- 修复承诺星盘星座下拉列表中星座符号显示为原始字符的问题：`ion-select` 的 popover 渲染在组件 DOM 外，内联 `<span style>` 被剥离。改用 CSS 字体回退机制，通过 `interfaceOptions.cssClass` 给 popover 应用全局字体样式，HamburgSymbols 字体渲染星座字母（'a'→♈ 等），中文自动回退到 sans-serif。涉及文件：`promittor.component.html`（移除 span 包裹、添加 cssClass）、`promittor.component.scss`（ion-select 字体）、`global.scss`（popover 内 ion-radio 字体）
- 修复工作台嵌入组件首次初始化时 `ngOnChanges` 与 `ngOnInit` 生命周期顺序导致的显示错误/重复 fetch 问题：Angular 生命周期 `ngOnChanges`（首次）→ `ngOnInit`，首次 `ngOnChanges` 触发 fetch 时 `inputMode` 等静态输入尚未赋值（在 `ngOnInit` 才处理），导致用默认模式调用 API 或与 `ngOnInit` 重复 fetch。修复方法：在 `ngOnChanges` 顶部添加 `if (!this.initialized) return;` 守卫，首次初始化由 `ngOnInit` 唯一负责 fetch。涉及 6 个组件：DirectionComponent（太阳弧显示为主向推运）、MedievalProfectionComponent（自定义日小限显示为中世纪小限）、ProfectionComponent、FirdariaComponent、QuadrantProcessComponent、PromittorComponent

## [0.26.0] - 2026-07-01

### Added

- 新增太阳弧推运功能：复用主向推运组件，通过路由区分主限法/太阳弧（参照中世纪小限/自定义日小限模式），太阳弧模式下隐藏算法与换算下拉框；同步集成进工作台窗口
- 主向推运新增 Regiomontanus 「极下法（黄道向运）」算法选项（对应后端 `DirectionMethod::ZodiacalUnderPole`），同步将原「极下法」选项显示名调整为「极下法（世俗向运）」
- 新增承诺星盘功能：辅助主向推运、太阳弧论断的参考图，展示承诺星（合相、左右相位、映点、反映点）在星盘中的位置；支持交互式按行星筛选，选中行星后显示其所有承诺星，未选中时显示为外圈色点；新增按托勒密界筛选功能，选中星座后自动切换为该星座五个界主星按钮，点击界主星显示该界区间内的承诺星与本命行星；行星符号与相位符号沿同一条半径分布（左相位：相位符号在内、行星符号在外；其余：行星符号在内、相位符号/ant/co 在外）；颜色区分左相位（蓝）、右相位（红）、对冲（紫）、映点（绿）、反映点（橙）；集成进 Home 页与工作台窗口

### Fixed

- 修复行星避让算法 bug：当所有行星/承诺星挤在狭窄角度范围内时，`n` 默认值为 0 导致不执行任何展开，改为 `n = p.length` 确保在找不到足够远的点时展开全部。涉及文件：`horo.ts`（本命盘）、`compare.ts`（比较盘）、`qizheng.ts`（七政，含向前展开 `n` 与向后展开 `m`）、`promittor.ts`（承诺星盘）

- 修复多个表单页面的布局问题：`ion-row` 脱离 `ion-grid`、左列对齐方式不统一（`left_col` 与 `ion-text-right` 混用）、行内 `style` 散落、部分 `ion-col` 缺少 `size` 属性；统一为 `ion-row` 添加 `align-items: center` 实现左右内容垂直居中；压缩 `ion-input`/`ion-select` 默认垂直内边距消除相邻行间距偏宽。涉及页面：本命盘（native）、推运（process）、七政四余（qizheng）、合盘输入（synastry-input）
- 修正合盘与比较盘说明文字中的错别字：「坚看」改为「竖看」
- 修复本命盘页脚存档、笔记按钮图标与文字未垂直居中对齐的问题：`.button-content` 改为 `flex-direction: row` + `align-items: center`

### Changed

- 清理表单页面冗余样式：移除注释掉的死代码、删除误导性的 `left_col` 类名（实际为右对齐）、将行内 `style` 抽离为 `.sex-radio`/`.geo-input`/`.aspect-hint` 等类；清理推运比较盘与返照盘组件的冗余注释代码（`compare.component.scss` 和 `return.component.scss` 中被注释的 toggle 样式试验代码）
- 清理工作台嵌入式组件的冗余代码：移除 `ngOnChanges` 中对静态绑定输入（`inputMode`、`inputProcessName`）的变更检测处理，涉及组件 DirectionComponent、MedievalProfectionComponent、ImageComponent、CompareComponent、ReturnComponent

## [0.25.2] - 2026-06-26

### Fixed

- 修复古代星盘相位表显示错位的问题：部分相位符号未落在正确格子内，与其它相位符号重叠或显示在横排行星上方。根因是后端 `historical_horoscope.rs` 按用户录入的行星顺序计算相位，而 `p0`/`p1` 的相对位置依赖该顺序；当录入顺序与前端 `config.horoPlanets` 规范顺序不一致时，`indexOf(p0) > indexOf(p1)` 会使相位符号落到对角线上方。`horo.ts` 的 `calculateAspectText` 改用 `Math.min`/`Math.max` 保证相位符号始终位于左下三角区域，与本命盘绘制逻辑一致；同时跳过行星不在网格列表中的相位，避免错位绘制到空白区

## [0.25.1] - 2026-06-26

### Changed

- 调整 `angular.json` 中 `anyComponentStyle` 预算限制：警告阈值从 2kb 提升至 4kb，错误阈值从 4kb 提升至 8kb，适应工作台等组件日益增长的样式需求

## [0.25.0] - 2026-06-26

### Added

- 新增工作台窗口快速切换功能：在 header 窗口数徽章处加下拉窗口列表，列出所有打开的窗口（按 z-index 降序排列），点击即置顶/恢复，解决多窗口重叠时难以找到下层星盘的问题
- 新增工作台 header 输入面板显隐开关按钮：与窗口列表按钮并列，点击切换侧边输入面板的显示/隐藏，面板可见时按钮呈含蓄的高亮态

### Removed

- 移除工作台底部任务栏：最小化/隐藏窗口现在通过 header 顶部下拉窗口列表恢复，简化界面布局

### Fixed

- 修复工作台输入面板折叠状态丢失的问题：隐藏侧边栏后再次显示时，出生数据、天象数据、推运数据各分区的折叠状态会被重置。将 `workbench.page.html` 中包裹 `app-input-panel` 的 `@if (!sidebarCollapsed)` 改为 `[style.display]` 绑定，避免组件被销毁重建导致内部状态丢失
- 修复工作台窗口最大化→最小化→恢复后无法还原为正常大小的问题：`WindowService.restoreWindow` 原先仅处理 `Maximized` 状态，对从 `Minimized`/`Hidden` 恢复时若存在 `prevRect`（说明之前为最大化状态）会直接置为 `Normal` 并保留最大化 rect，导致后续点击最大化按钮无法还原。现改为恢复时保持 `Maximized` 状态并保留 `prevRect`，与常见桌面 OS 行为一致
- 修复工作台 header 窗口下拉列表点击外部区域不关闭的问题：原 `.window-list-backdrop`（`position: fixed; inset: 0`）受 Ionic `ion-buttons` 的 `transform: translateZ(0)` 影响被限制在 header 内，无法覆盖工作区。改用 `@HostListener('document:click')` + 容器 `contains` 判定，移除 backdrop，点击列表外任意区域均可关闭

## [0.24.0] - 2026-06-24

### Changed

- 嵌入式模式下 canvas 根据容器实际宽度自适应缩放：当窗口宽度小于默认 canvas 尺寸（700px）时自动缩小以适应窗口，窗口放大时 canvas 跟随放大（最大不超过默认尺寸）
- `zoomImage` 新增可选参数 `maxWidth`，支持自定义参考宽度，向后兼容现有调用方
- `zoomImage` 新增可选参数 `originalSize`，支持基于原始尺寸直接计算目标尺寸，避免 resize 时先重置再缩放导致的闪烁
- 新增 `CanvasResizeHelper` 辅助类，封装 ResizeObserver 监听、防抖重算、基于原始尺寸缩放等逻辑，消除 5 个 canvas 组件（ImageComponent、ReturnComponent、CompareComponent、MedievalProfectionComponent、QuadrantProcessComponent）中的重复代码
- 上述 5 个组件统一通过 `CanvasResizeHelper` 管理 canvas 自适应缩放，调整窗口大小时防抖 150ms 后单次重算，消除闪烁

## [0.23.0] - 2026-06-23

### Changed

- 推运模块（ProcessPage、ProfectionComponent、MedievalProfectionComponent、FirdariaComponent、DirectionComponent、QuadrantProcessComponent）从 NgModule 模式迁移为 standalone 独立组件
- 推运路由从 `loadChildren` 改为指向独立组件导出的 `routes` 懒加载
- WindowFrameComponent 直接导入各独立推运组件替代原 ProcessPageModule
- 移除 `ProcessPageModule` 和 `ProcessPageRoutingModule`
- ReturnComponent 重构为重叠标签页（与 ImageComponent 相同模式）
- ReturnDetailComponent 改为通过 `@Input() returnData` 接收数据，不再通过 router state 传递
- CompareComponent 重构为重叠标签页（与 ImageComponent 相同模式）
- CompareDetailComponent 改为通过 `@Input() compareData` 接收数据，不再通过 router state 传递
- ImageComponent 重构为重叠标签页：详情不再通过路由跳转，而是与星盘放在同一组件内的不同标签页中，默认显示星盘，点击详情标签切换到详细，此操作模式同时适用于非嵌入式和嵌入式模式
- DetailComponent 改为通过 `@Input() horoscopeData` 接收数据，不再通过 router state 传递
- WindowManagerComponent 和 WindowFrameComponent 的 `@Input() + !` 迁移为 `input.required()` signal
- 工作台组件（WorkbenchPage、InputPanelComponent、WindowManagerComponent、WindowFrameComponent）从 NgModule 模式迁移为 standalone 独立组件
- 工作台路由从 `loadChildren` 改为 `loadComponent` 懒加载
- 移除 `WorkbenchPageModule` 和 `WorkbenchPageRoutingModule`
- 本命/天象模块（NativePage、ImageComponent、DetailComponent、NoteComponent、KnowledgeComponent）从 NgModule 模式迁移为 standalone 独立组件
- 本命/天象路由从 `loadChildren` 改为指向独立组件导出的 `routes` 懒加载
- WindowFrameComponent 直接导入 ImageComponent 替代原 NativePageModule
- 移除 `NativePageModule` 和 `NativePageRoutingModule`

## [0.22.0] - 2026-06-19

### Added

- 新增"工作台"功能：在同一个页面集成本命盘、天象盘及推运下的 16 种功能，方便星盘论断
- 工作台支持桌面式浮窗管理：窗口可自由拖动、重叠、最大化、最小化、关闭，并通过 z-index 层叠切换
- 工作台输入面板：提供出生数据和推运数据输入，数据变更实时同步到所有已打开的星盘窗口
- 工作台窗口管理服务（WindowService）：维护窗口列表、z-index 层叠、级联偏移与默认尺寸
- 首页"工作台"入口在移动端（768px 以下）隐藏

### Changed

- 重构本命盘、合盘、日返/月返/每日回、小限、中世纪小限、法达、主向推运、象限推运等星盘组件，新增 `embedded` 模式：通过 `@Input` 接收 `horoData`/`processData`，并使用动态 `canvasId` 避免多窗口 canvas 冲突
- 嵌入式模式下隐藏 `ion-header`，并实现 `OnChanges` 响应输入变化自动重新拉取数据
- 非嵌入式模式保持原有路由行为，向后兼容
- 推运组件下"每日回"更名为"每日回归"

## [0.21.1] - 2026-06-06

### Added

- 古代星盘行星逆行标识：`HistoricalPlanetPosition` 接口新增 `is_retrograde` 字段，适配器根据该字段在星盘图上绘制逆行符号

## [0.21.0] - 2026-06-05

### Added

- 新增古代星盘绘制功能
- 新增 `adaptHistoricalToHoroscope` 数据适配工具，将古代星盘计算结果转换为现有绘图函数所需格式
- ApiService 新增古代星盘相关 API 方法
- HoroStorageService 新增 `historicalData` 缓存属性

## [0.20.0] - 2026-06-04

### Added

- 新增每日回归盘功能
- 新增每日回比本命、本命比每日回比较盘功能

## [0.19.1] - 2026-05-30

### Fixed

- 修复天象盘模式下无法更新记录的问题：新增记录成功后会同步更新组件状态，使"更新记录"选项正确显示
- 修复 changeStep 修改的日期不会保存到档案的问题：存档接口现在使用 currentHoroData 而非初始化时的快照，包含用户通过时间推移功能做的修改
- 修复更新记录后浏览器后退显示旧数据的问题：updateRecord 成功后同步更新 storage

### Changed

- 优化错误处理：使用公共函数 getApiErrorMessage 替代组件内冗余的 handleError 方法

## [0.19.0] - 2026-05-29

### Added

- 中世纪小限和自定义日小限的象征星增加宫头（Cusp）支持，Significator 类型扩展为 `{ planet: PlanetName } | { cusp: number }`
- 中世纪小限方向表增加宫头象征星筛选器

## [0.18.1] - 2026-05-28

### Changed

- 小限 API 路径调整：三种小限统一到 `/api/process/profection` 下
  - 基础小限：`/process/profection` → `/process/profection/general`
  - 中世纪小限：`/process/medieval-profection` → `/process/profection/medieval/year`
  - 自定义日小限：`/process/custom/day` → `/process/profection/custom/day`

## [0.18.0] - 2026-05-28

### Added

- 新增自定义日小限功能，复用中世纪小限组件，支持星盘图和方向推运表

## [0.17.0] - 2026-05-27

### Added

- 新增天象盘功能，数据与本命星盘互不影响

## [0.16.2] - 2026-05-23

### Added

- 世纪小限方向弧增加宫头
- 中世纪小限方向推运支持显示星座承诺星
- Promittor 增加 Sign（星座）类型

## [0.16.1] - 2026-05-22

### Added

- 七政四余合盘增加"交点"选项

### Changed

- 提取 swapNodeNames 为公共函数（qizheng-utils）

## [0.16.0] - 2026-05-22

### Added

- 七政四余增加"交点"选项（南罗北计/南计北罗），选择南计北罗时星图中罗喉与计都名称互换

## [0.15.0] - 2026-05-21

### Added

- 增加中世纪小限
- 为主向推运增加承诺星过滤

### Changed

- 象限推运条目优化默认显示数量
- 主向推运、象限推运、中世纪小限用到的公共函数提取到独立模块

## [0.14.3] - 2026-05-19

### Added

- 主向推运新增方向弧转日期换算方式（ArcToDateMethod）选择，支持"1天=1年"和"1度=1年"两种换算方式

## [0.14.2] - 2026-05-16

### Added

- 增加时小限

##### [0.14.1] - 2026-05-16

### Fixed

- 修复日返/月返无法显示星盘的问题（ReturnHoroscope 接口字段名由 houses_cusps 改为 cusps，与后端返回一致）

## [0.14.0] - 2026-05-16

### Added

- 主向推运增加弧度方向过滤功能，可选择显示正向弧、反向弧或全部
- 主向推运增加promissor过滤功能
- 增加极下的主向推运

### Fixed

- HoroStorageService 初始化数据时改用 deepFreeze，确保嵌套属性也被冻结

## Changed

- date-time 组件 增加年份范围，从 1900 到 2199

## [0.13.1] - 2026-04-28

### Added

- Promittor 增加 cusp（宫头）信息

### Fixed

- 修复象限推运过滤条件中，开始时间设置为出生时间时不显示第1宫的问题（浮点精度判断）

## [0.13.0] - 2026-04-27

### Added

- 新增象限推运功能

## [0.12.0] - 2026-04-05

### Added

- 新增主向推运（Direction）功能

## [0.11.1] - 2026-02-18

### Changed

- 修改 native 和 qizheng 模块中 knowledge 组件的 selector，避免重名
- 为 qizheng 模块添加知识页面入口

## [0.11.0] - 2026-01-28

## Added

- 加七政四余合盘

## [0.10.0] - 2026-01-28

## Added

- 增加：北河三、氐宿四
- 恒星增加描述信息

## [0.9.2] - 2026-01-19

## Added

- 为 native、process、qizheng 添加 从档案库加载数据的功能

## [0.9.1] - 2026-01-18

## Changed

- 将合盘组件的天宫图、相位图的宽、高属性设置为独立参数
- 将 archive-selection-modal 放到 horo-common 中成为一个独立的组件

## [0.9.0] - 2026-01-16

### Added

- 新增合盘（Synastry）功能，支持两个星盘的对比分析
- HoroStorageService 新增 synastryData 存储功能

## [0.8.0] - 2026-01-04

### Added

- 本命盘增加恒星

## [0.7.2] - 2026-01-03

### Changed

- 升级升级 ionice、fabricjs
- 修正因升级 fabricjs 导致的 fabricjs 代码不兼容

## [0.7.1] - 2025-11-19

### Changed

- 根据 Lily《基督教占星学》双子座 21 度托勒密界改回金星

## [0.7.0] - 2025-11-3

### Added

- 新增"视力点"

## [0.6.0] - 2025-10-16

### Changed

- 根据 Lily《基督教占星学》修订托勒密界度数分配

## [0.5.0] - 2025-10-08

### Added

- 为 src/app/native 添加星座知识组件
- 新增"福点"

## [0.4.0] - 2025-10-08

### Added

- 因 horoscopes 表添加 lock 字段，UI 组件作相应变更

## [0.3.0] - 2025-09-19

### Added

- 新增七政知识组件
- 七政行星增加力量
- 增加星辰格局
- 增加“天厨”神煞

### Fixed

- 修复`档案库`组件不能加载更多数据

## [0.2.0] - 2025-08-05

### Fixed

- 修复 map.component、about.page 组件图标不显示
- 2016 年 8 月 31 日 23:54:29 七政四余行运行星指示线错误
- 七政，1993 年 11 月 27 日 08:15:00，本命，木、水重叠
- [BUG-20250804-1201] 本命星盘，image.component.ts 组件，如果 id!=0，新增记录后，使用浏览器后退按钮返回 native/native.page.ts 作出修改后，再进 image 组件，再更新记录，会修改旧记录

### Added

- about.page 增加"七政四余顶度时间比例"

### Changed

- 经纬查询改为从 api 根据地名查询

## [0.1.0] - 2025-07-03

### Added

- 增加十干化曜功能

### Changed

- Upgraded Angular to v20.0.5
- Upgraded fabric to v6.7.0
- Upgraded ionicons to v8.0.9
- archive 组件 的 edit 子组件中姓名字段长度调整到 30 个字符

### Fixed

- 重构 horostorage.service，以修复 image 组件保存 Note 时的错误
- 修复 auth 组件不因 horo-storage-ui 注销后仍然是登录状态的问题
- 修复 qizheng 天宫图中多颗行星相距太近指示线错乱
