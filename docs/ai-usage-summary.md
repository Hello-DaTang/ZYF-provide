# AI 使用总结

这次开发里，我把 AI 主要用在四个环节：第一，用 OpenSpec 先把 proposal、design、tasks 产物补齐，快速明确能力边界和实现顺序；第二，用 AI 协助梳理 mock API、线框图和 `buggy-component` 的问题点，避免一开始就写偏；第三，在编码阶段持续让 AI 参与页面结构、tool calling 流程和测试样例设计；第四，在收尾阶段让 AI 帮我检查构建报错、补齐交付文档和验证命令。

效果最好的是“结构化拆解”和“问题定位”两类场景，比如快速把需求拆成 dashboard / work orders / assistant / bug fix 四块，以及在依赖版本异常时加速排查。AI 帮不上忙的地方主要是最终取舍仍要人工判断，例如 UI 风格、状态边界和哪些测试最值得保留，我还是会自己做最后的工程决定。
