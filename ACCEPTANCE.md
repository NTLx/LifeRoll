# LifeRoll v1.0.0 验收矩阵

依据 SPEC.md §16 与 PLAN.md 部署验收。此表是覆盖审计，不是通过证明。每项必须在最终候选 SHA 上核验；部分覆盖不得视为通过。

| 编号 | 已有自动化证据入口 | 尚需核验或补齐 |
|---|---|---|
| A01 | tests/acceptance-core.test.ts | e2e/daily-invariants.spec.ts；最终复测 |
| A02 | tests/daily.test.ts; e2e/appearance.spec.ts | 筛选顺序与完整签文一致性 |
| A03 | e2e/appearance.spec.ts | e2e/daily-invariants.spec.ts；最终复测 |
| A04 | src/content/zodiac.ts | e2e/daily-invariants.spec.ts；最终复测 |
| A05–A06 | tests/acceptance-core.test.ts; tests/game-context.test.ts | 最终 CI |
| A07–A10 | e2e/tabletop-decisions.spec.ts; tests/domain.test.ts; tests/activities.test.ts; tests/constraints.test.ts; tests/tendency.test.ts; tests/personal-window.test.ts; tests/time-safety.test.ts; tests/game-context.test.ts | 核对时间账视觉与窄屏操作 |
| A11–A13 | e2e/travel-decisions.spec.ts; tests/activities.test.ts; tests/acceptance-core.test.ts; tests/constraints.test.ts; tests/travel-parity.test.ts; tests/travel-limits.test.ts; e2e/travel-limits.spec.ts | 最终浏览器复测 |
| A14 | e2e/travel-decisions.spec.ts; tests/travel.test.ts; tests/travel-optional.test.ts; tests/travel-limits.test.ts | 真机时区与固定班次复测 |
| A15 | tests/constraints.test.ts | e2e/oracle-constraints.spec.ts；最终复测 |
| A16 | e2e/tabletop-decisions.spec.ts; tests/group-calendar.test.ts | 其他主题与逐日条件 |
| A17 | e2e/tabletop-decisions.spec.ts; e2e/visit.spec.ts | 未来分享与多主题复测 |
| A18 | e2e/tabletop-decisions.spec.ts; tests/group-calendar.test.ts; tests/group-windows.test.ts; tests/group-travel.test.ts; e2e/travel-limits.spec.ts | 真机同屏操作 |
| A19 | tests/acceptance-core.test.ts | e2e/oracle-constraints.spec.ts；最终复测 |
| A20 | e2e/monthly-decisions.spec.ts; tests/journal.test.ts; tests/pinned-records.test.ts; e2e/storage.spec.ts | 最终候选复测 |
| A21 | tests/share-status.test.ts; e2e/smoke.spec.ts; e2e/share-preview.spec.ts | 图片视觉检查；最终候选复测 |
| A22 | e2e/broken-upgrade.spec.ts; tests/worker.test.ts; e2e/outage.spec.ts | 真机离线与版本迁移复测 |
| A23 | e2e/tabletop-decisions.spec.ts; e2e/storage-fallback.spec.ts; e2e/storage.spec.ts | 存储关闭、空间写满及恢复 |
| A24 | e2e/layout.spec.ts; e2e/appearance.spec.ts | 读屏、200% 缩放、真机、完整操作流程 |

| 编号 | 已有证据入口 | 尚需核验或补齐 |
|---|---|---|
| D01 | vercel.json; README.md | 实际 Vercel 一键部署 |
| D02 | .github/workflows/ci.yml | 已在 51094503260 验证；最终候选复测 |
| D03 | CI 确定性构建; e2e/security.spec.ts | 两端实际对照 |
| D04 | 领域单元测试 | 两端结构化结果及页面对照 |
| D05 | e2e/outage.spec.ts; manifest | HTTPS 真机安装及离线重开 |
| D06 | tests/worker.test.ts | 七日版本冻结与迁移失败 |
| D07 | tests/share-status.test.ts; e2e/storage.spec.ts | 网络与存储全量隐私审计 |
| D08 | tests/worker.test.ts | 真实版本回退 |

## 发布门禁

- 最终候选 SHA 的依赖审计、类型检查、单元测试、构建、Docker、三浏览器 E2E 和真实源站中断测试全部成功。
- 所有 P0 验收项均有可复核证据；未实现或未执行项不得标记通过。
- 仅在用户验收后合并 main、打 tag 和发布。
- Vercel 实际部署及真机检查需要相应环境；GitHub CI 不能替代这些检查。

## 当前已验证基线

`62642a05` 的 [CI 51119732241](https://github.com/NTLx/LifeRoll/actions/runs/51119732241) 全部成功：66 项单元测试、105 项三浏览器常规测试、3 项独立停服测试，以及安全审计、确定性构建和双架构 Docker。损坏更新回归已关闭。后续候选仍须复测。

D08 新增 `e2e/rollback.spec.ts`，模拟有效 Service Worker 构建标识切换及回退；不等同于不同业务版本的数据迁移，结果待 CI。

## 中间验证记录

- `98b56661`：Actions 51083069225 全部成功（含三浏览器分享预览及真实源站中断）。该证据不替代最终候选复测。

- `7bcdef1a`：Actions 51087207353 全部成功（单日与多日旅行统一约束）。
- `b0880449`：Actions 51090421180 构建、Docker、真实源站中断通过；单日旅行 E2E 三浏览器因重复可访问名称失败。
- `13ee47e1`：Actions 51091193426 类型及单元测试通过，Vue 模板编译失败。
- `5ab81be1`：Actions 51092262750 已通过类型、单元、安全、构建、确定性及 Docker 检查；浏览器与断网结果尚未确认。以上失败不得视为已关闭，须最终候选全绿。

- `a62f38f8`：Actions [51094503260](https://github.com/NTLx/LifeRoll/actions/runs/51094503260) 全部成功，包括 AMD64、原生 ARM64、自定义端口重建、三浏览器与真实源站中断。关闭此前 CI 失败记录，但不替代后续候选验证。
- `8253db68`：Actions 51098297471 三浏览器 E2E 已通过（含主题管理与参照时区），完整运行结果尚待核验。
- `aaee7ca3` 的 [Actions 51107673264](https://github.com/NTLx/LifeRoll/actions/runs/51107673264) 已覆盖建议切换、标题、公共签稳定性和条件变更。65 项单元测试通过，三浏览器常规测试 75 项通过，另有 3 项停服用例在真实停服阶段全部通过。Docker 两种架构和自定义端口通过。
- `8e86c2be` 的 [Actions 51117405737](https://github.com/NTLx/LifeRoll/actions/runs/51117405737) 中，三浏览器各有一项 A18 在定位成员偏好时超时。其余 90 项常规用例和 3 项独立停服用例通过。后续改用成员卡内的组合框角色和可访问名称定位，保留各项得分和无交集断言。
- `09f4d1c4` 的 [Actions 51118621345](https://github.com/NTLx/LifeRoll/actions/runs/51118621345) 中，合签、跨区行程和四日反馈用例通过。104 项常规用例通过，Firefox 的 A22 在损坏更新被拒绝后仍观察到候选缓存。3 项独立停服用例通过。后续将整包校验移到创建缓存前，保留原浏览器断言，新增写入中断清理测试。
