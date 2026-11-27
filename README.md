# 屏幕取色器

首次运行测试先执行 npm install --ignore-scripts，安装固定的开发测试依赖；这些依赖不进入运行包。

版本 0.1.1：主按钮直接请求宿主权限，在 3 秒倒计时结束时读取光标颜色，按 Esc 可取消；取消不会复制或保存。移除了依赖 WebView EyeDropper 的主流程与重复的延时按钮，不提供浏览器放大镜。读取成功后显示颜色、复制并保存历史；权限、复制或存储失败会显示具体错误。

本地 npm test、npm pack 后，从宿主“插件中心 → 开发者 → 安装插件包（.zip / .tgz）”安装，关闭并重开插件。不要只修改源码目录就认为已安装更新。

屏幕取色器

源码版本：0.1.1；适用于 MyTools，不能作为独立网页调用宿主能力。

## 安装

在 MyTools 插件管理的 npm 安装入口输入 `@mytools-all/mytools-color-picker@0.1.1`。也可以下载本仓库，在开发者页面选择“安装本地目录”。

## 开发

直接编辑本目录的 HTML、JavaScript 和样式，无需依赖宿主源码或其他插件仓库。修改后重新安装本地目录。运行 `npm test` 检查包内契约和逻辑。插件 API 规范见 [mytools](https://github.com/mytools-all/mytools/tree/main/docs)。

## 权限

声明的宿主能力：clipboard.write、storage.get、storage.set、screen.pickcolor。目录和危险操作仍需用户授权。

## 许可

项目代码使用 MIT；随附的第三方代码遵循各自随附的许可证。

## MyTools 兼容范围

版本 0.1.2 声明支持 MyTools >=0.2.0 <0.3.0（0.2.x 稳定版），插件 API 为 v1。主程序超出范围时应更新插件或使用受支持的主程序版本。旧版主程序可能不识别此声明，请先升级到提供兼容检查的 MyTools。
