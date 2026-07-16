# WebAuthn辅助工具

## 背景
```
WebAuthn（Web Authentication API）是一个现代化的、基于公钥加密技术的安全认证标准，旨在让网站和应用实现无密码登录和更安全的双因素认证（MFA），并从根本上防御网络钓鱼攻击;
在多个项目中使用WebAuthn时需要重复开发类似的函数, 工作量重复
```

## 角色
```
web前端开发工程师在web项目中开发WebAuthn功能时可以使用到此功能
```

## 目标
```
1. 将WebAuthn的流程抽离为一个WebAuthn类
2. WebAuthn类中的逻辑应该与业务和框架耦合
```

## 约束

### lib
- 构建: Vite + Vitest + Puppeteer
- 框架: TypeScript

### 示例
- 构建: Vite + Vitest
- 框架: Vue3 + TypeScript
- 样式: Tailwind CSS
- 代码风格: 函数式 + 命名导出