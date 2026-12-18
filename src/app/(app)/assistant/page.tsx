import { AiChat } from '@/blocks/app/ai-chat'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/kit/shell/page-header'
import { ai } from '@/server/integrations'

export default function AssistantPage() {
  const real = ai.mode() === 'real'
  return (
    <>
      <PageHeader
        title="AI 助手"
        description="问问客户情况、写跟进话术、整理工单。"
        actions={<Badge variant={real ? 'default' : 'secondary'}>{real ? '已连接大模型' : '模拟回复（未配置 AI_API_KEY）'}</Badge>}
      />
      <div className="mx-auto max-w-3xl">
        <AiChat
          greeting="你好，我是云桥 CRM 的业务助手。可以帮你整理客户信息、起草跟进消息。"
          suggestions={['帮我写一段给 VIP 客户的续约提醒', '总结一下处理对账差异的步骤', '怎么跟试用客户做回访？']}
        />
      </div>
    </>
  )
}
