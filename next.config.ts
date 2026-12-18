// 锁定文件：请勿修改（npm run check 会拦截）。
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // 构建出单个 Node 服务（.next/standalone），打进一个镜像就能跑，见 docker/Dockerfile。
  output: 'standalone',
  // 聊天里的实时预览经 cloudflared 隧道访问 dev server，需要放行隧道域名。
  allowedDevOrigins: ['*.trycloudflare.com'],
  serverExternalPackages: ['pg'],
  // 固定项目根目录，避免上层目录里别的 lockfile 干扰。
  turbopack: { root: __dirname },
  outputFileTracingRoot: __dirname,
  poweredByHeader: false,
  // 隐藏左下角的 Next 开发工具按钮：使用者不是研发，它的菜单（含只改工具自身配色的 Theme）容易被误当成应用设置。
  // 运行时出错时，错误弹窗照常显示。
  devIndicators: false,
  // Next 16 的 dev 默认会改写仓库根目录的 AGENTS.md；本仓库的 AGENTS.md 是脚手架使用说明，必须关掉。
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
