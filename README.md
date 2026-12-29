# Pingora

![Pingora 横幅](https://raw.githubusercontent.com/cloudflare/pingora/main/docs/assets/pingora_banner.png)

## Pingora 是什么

Pingora 是一个 Rust 框架，用于[构建快速、可靠且可编程的网络系统](https://blog.cloudflare.com/pingora-open-source)。

Pingora 久经实战检验：它[已连续多年](https://blog.cloudflare.com/how-we-built-pingora-the-proxy-that-connects-cloudflare-to-the-internet)每秒处理超过 4000 万个互联网请求。

## 特性亮点

* 异步 Rust：快速且可靠
* HTTP/1 与 HTTP/2 端到端代理
* 基于 OpenSSL、BoringSSL、s2n-tls 或 rustls（实验性）的 TLS
* gRPC 与 WebSocket 代理
* 平滑重载
* 可自定义的负载均衡与故障转移策略
* 对多种可观测性工具的支持

## 选择 Pingora 的理由

* **安全**是你的首要诉求：对于用 C/C++ 编写的服务，Pingora 是内存安全性更好的替代方案
* 你的服务**对性能敏感**：Pingora 快速且高效
* 你的服务需要大量**定制**：Pingora 代理框架提供的 API 具有高度可编程性

## 快速开始

阅读[快速开始指南](https://github.com/cloudflare/pingora/blob/main/docs/quick_start.md)，了解搭建一个负载均衡器有多简单。

[用户指南](https://github.com/cloudflare/pingora/blob/main/docs/user_guide/index.md)涵盖更多主题，例如如何配置和运行 Pingora 服务器，以及如何在 Pingora 框架之上构建自定义 HTTP 服务器与代理逻辑。

所有 crate 的 API 文档也已提供。

## 此工作区中的重要 crate

* Pingora：面向“公共接口”的 crate，用于构建网络系统与代理
* Pingora-core：定义协议、功能与基础 trait 的 crate
* Pingora-foundations：为 Pingora 服务提供遥测集成的基础设施
* Pingora-proxy：构建 HTTP 代理的逻辑与 API
* Pingora-error：各 Pingora crate 通用的错误类型
* Pingora-http：HTTP 头部定义与 API
* Pingora-openssl 与 Pingora-boringssl：与 SSL 相关的扩展与 API
* Pingora-ketama：[Ketama](https://github.com/RJ/ketama) 一致性算法
* Pingora-limits：高效的计数算法
* Pingora-load-balancing：面向 pingora-proxy 的负载均衡算法扩展
* Pingora-memory-cache：带缓存锁的异步内存缓存，可防止缓存击穿
* Pingora-s2n：与 s2n-tls 相关的 SSL 扩展与 API
* Pingora-timeout：更高效的异步定时器系统
* TinyUfo：pingora-memory-cache 背后的缓存算法

请注意，Pingora 代理与缓存的集成应视为实验性功能，因此与缓存相关的 API 目前仍可能大幅变动。

## 系统要求

### 系统

Linux 是一级支持环境，也是主要关注点。

我们会尽力让大多数代码能在 Unix 环境中编译。这是为了让开发者与用户能更轻松地在 macOS 等类 Unix 环境中使用 Pingora 进行开发（部分功能可能缺失）。

Windows 支持仅为社区尽力提供的初步支持。

x86_64 与 aarch64 架构均受支持。

### Rust 版本

Pingora 采用 6 个月的滚动 MSRV（最低支持的 Rust 版本）策略。这意味着只要新使用的 Rust 版本已发布至少 6 个月，我们就会接受升级 MSRV 的 PR。不过，除非有足够充分的理由，我们通常不会提高整个工作区的最高 MSRV。

当前 MSRV 为 1.85。

目前并非所有 crate 都强制声明 `rust-version`，因为部分 crate 仍可在更低的版本上使用。

### 构建要求

此项目中的部分 crate 依赖额外的工具与库，构建前需先满足以下条件：

* 确保系统已安装 [Clang]（用于 boringssl）
* 确保系统已安装 [Perl 5]（用于 openssl）

[Clang]: https://clang.llvm.org/
[Perl 5]: https://www.perl.org/

## 参与贡献

请参阅[贡献指南](https://github.com/cloudflare/pingora/blob/main/.github/CONTRIBUTING.md)。

## 许可证

此项目采用 [Apache License 2.0](https://github.com/cloudflare/pingora/blob/main/LICENSE) 许可。