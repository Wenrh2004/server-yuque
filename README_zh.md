# 语雀 API MCP 服务器

这是一个基于 Model Context Protocol (MCP) 的语雀 API 服务器，允许大型语言模型与语雀 API 进行交互。

## 功能

该服务器提供以下工具：

- user
  - `hello` - 检测语雀 API 连接是否正常
  - `get-current-user` - 获取当前授权用户的详细信息
- search
  - `search` - 搜索文档、知识库、用户或团队
- group
  - `get-user-groups` - 获取用户加入的团队列表
  - `get-group-users` - 获取团队成员列表
  - `update-group-user` - 更新团队成员角色
  - `delete-group-user` - 将成员从团队移除
  - `get-group-stats` - 获取团队统计信息
  - `get-group-repos` - 获取团队知识库列表
- repo (知识库)
  - `get-user-repos` - 获取用户的知识库列表
  - `create-repo` - 创建新知识库
  - `update-repo` - 更新知识库信息
  - `delete-repo` - 删除知识库
  - `get-repo-detail` - 获取知识库详细信息
- doc (文档)
  - `get-book-docs-list` - 获取知识库的文档列表
  - `get-book-doc-detail` - 获取知识库文档详细内容
  - `create-book-doc` - 在知识库中创建新文档
  - `update-book-doc` - 更新知识库中的文档
  - `delete-book-doc` - 删除知识库中的文档
  - `get-group-docs-list` - 获取团队知识库的文档列表
  - `get-group-doc-detail` - 获取团队知识库文档详细内容
  - `create-group-doc` - 在团队知识库中创建新文档
  - `update-group-doc` - 更新团队知识库中的文档
  - `delete-group-doc` - 删除团队知识库中的文档
  - `get-doc-versions` - 获取文档版本历史
  - `get-doc-version-detail` - 获取文档版本详细信息
- toc (目录)
  - `get-book-toc` - 获取知识库目录
  - `update-book-toc` - 更新知识库目录
  - `get-group-book-toc` - 获取团队知识库目录
  - `update-group-book-toc` - 更新团队知识库目录

## 安装与使用

### 前提条件

- Node.js 16.x 或更高版本
- 语雀 API Token

### 安装

```bash
# 安装依赖
pnpm install

# 构建项目
pnpm build
```

### 配置

您需要设置环境变量 `YUQUE_API_TOKEN` 以授权访问语雀 API：

```bash
export YUQUE_API_TOKEN="your-api-token-here"
```

### 运行

```bash
# 启动服务器
pnpm start
```

## 在 VS Code 中使用

本项目已配置为 VS Code MCP 插件可识别的格式。如果您安装了 VS Code MCP 插件，可以直接在 VS Code 中使用该服务器：

1. 确保项目已构建 (`pnpm build`)
2. 在 VS Code 中打开项目
3. 将 MCP 选择为 "yuque-api"
4. 输入您的语雀 API Token
5. 开始在 VS Code 中使用语雀 API

## 获取语雀 API Token

1. 登录语雀网站 (www.yuque.com)
2. 进入个人设置页面
3. 点击「开发者设置」
4. 创建一个新的 API Token

## 许可证

MIT