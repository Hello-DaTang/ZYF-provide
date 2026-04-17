# Bug 修复说明

修复后的组件位于 `src/components/DeviceAlertPanel.tsx`，基于题目提供的 `interview-dev-package/attachments/buggy-component.tsx` 进行了集成式改造。

## Bug 1：切换楼栋后仍然请求旧楼栋的告警

- 问题现象：在界面里切换楼栋后，告警面板不会跟着刷新到新楼栋的数据。
- 根因分析：`fetchAlerts` 被 `useCallback` 包裹，但依赖数组写成了空数组，导致闭包里一直拿到初始的 `buildingId`。
- 修复方法：把 `buildingId` 加入 `fetchAlerts` 的依赖中，并让首次加载 `useEffect` 依赖这个更新后的函数，这样楼栋变化时会重新发起正确请求。

## Bug 2：自动刷新会泄漏定时器，且可能继续用旧参数轮询

- 问题现象：打开自动刷新后多次切换开关或切换楼栋，定时器会不断累积，刷新次数异常，甚至继续请求旧楼栋。
- 根因分析：自动刷新 `useEffect` 里只创建了 `setInterval`，但没有返回清理函数，也没有把 `fetchAlerts` 放进依赖里。
- 修复方法：在 effect 中返回 `clearInterval(timer)`，并把 `autoRefresh` 与 `fetchAlerts` 一起放进依赖数组，确保轮询生命周期和最新请求函数保持一致。

## Bug 3：点击“确认”后界面不立即更新

- 问题现象：接口调用成功后，列表里的告警状态有时不会变成“已确认”。
- 根因分析：原实现直接修改了数组内部对象 `alert.acknowledged = true`，然后再次 `setAlerts(alerts)`，由于数组引用没变，React 可能不会触发重新渲染。
- 修复方法：改成不可变更新，使用 `setAlerts(current => current.map(...))` 返回新数组和新对象，让 React 能稳定感知状态变化并刷新 UI。
