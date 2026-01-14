
# 「活着吗」App 系统设计方案

## 1. 核心信息架构
- **首页 (Check-in Hub)**: 动态显示时间、当前心情语录、大尺寸签到按钮。
- **历史记录 (Log Center)**: 签到流水、警报触发记录、联系人通知回执。
- **安全配置 (Safety Settings)**:
  - 个人资料 (昵称、备注)
  - 守护窗口 (开始/结束时间，默认 08:00-22:00)
  - 警报阈值 (N天未签到)
  - 紧急联系人 (1-3位，Email/手机)

## 2. 状态机规则
| 当前状态 | 事件 | 下一状态 | 动作 |
| :--- | :--- | :--- | :--- |
| **SAFE** | 超过窗口结束时间且未签到 | **WARNING** | 本地 Push 提醒，App 变色 |
| **WARNING** | 用户点击签到 | **SAFE** | 更新 `lastCheckin` |
| **WARNING** | 连续未签到天数 >= N | **DANGER** | 调用 Gemini 生成文案，发送外部通知 |
| **DANGER** | 用户点击签到 | **SAFE** | 停止发送警报，通知联系人“误报/已平安” |

## 3. 边界处理
- **跨时区**: 统一存储 UTC 时间，显示时根据设备时区偏移。
- **误触**: 签到按钮需长按或二次确认（MVP 简化为点击）。
- **免打扰**: 用户可设置“假期模式”暂时挂起警报。
- **防重复**: 后端在 `AlertLog` 中标记 N 天内的同一警报 ID，防止短时间内对同一联系人轰炸。

## 4. 后端与数据库 (设计方案)
- **鉴权**: 匿名用户通过设备唯一标识 (UUID) 映射 `userId`。JWT 包含 `deviceId`。
- **数据库 (SQL/NoSQL)**:
  - `Users`: id, nickname, device_id, status, last_checkin_at
  - `Contacts`: id, user_id, type(email/sms), target, priority
  - `Settings`: user_id, window_start, window_end, grace_days, custom_msg
  - `AlertLogs`: id, user_id, triggered_at, message, status(delivered/pending)
- **定时任务**: 使用 Redis ZSet 存储“下一次预期签到截止时间”。Cron Job 每 5 分钟扫描一次过期的 ZSet 成员，判定是否进入 DANGER 状态并触发通知队列。

## 5. 可观测性
- **日志**: ELK Stack 记录所有 API 请求及通知发送链路。
- **监控**: Prometheus 监控“活跃用户/触发警报比”，若警报比突然飙升，需排查系统网络问题或第三方通知商故障。
