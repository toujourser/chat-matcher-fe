# Chat Matcher Frontend 部署指南

## 快速开始

### 完整部署流程
```bash
make all
```
这个命令会依次执行：清理 → 编译 → 打包 → 部署

### 分步执行

1. **编译项目**
```bash
make build
```

2. **打包压缩**
```bash
make package
```

3. **部署到服务器**
```bash
make deploy
```

### 常用命令

- `make help` - 显示帮助信息
- `make check` - 检查环境和依赖
- `make clean` - 清理本地构建文件
- `make redeploy` - 快速重新部署（跳过依赖安装）
- `make status` - 查看远程部署状态
- `make backup` - 备份远程目录

## 服务器配置

- **服务器地址**: `root@123.60.183.5`
- **部署目录**: `/opt/chat/dist`

## 注意事项

1. **SSH 配置**: 确保已配置 SSH 免密登录到目标服务器
2. **权限要求**: 需要对目标目录有写权限
3. **网络连接**: 确保能访问目标服务器
4. **备份重要**: 部署前会清空目标目录，建议先执行 `make backup`

## 文件说明

- 生成的压缩包格式：`chat-matcher-fe-YYYYMMDD_HHMMSS.tar.gz`
- 临时文件会在部署完成后自动清理

## 故障排除

如果部署失败，可以：
1. 检查网络连接：`ssh root@123.60.183.5`
2. 查看远程目录：`make status`  
3. 恢复备份：`make restore`（需手动指定备份文件）