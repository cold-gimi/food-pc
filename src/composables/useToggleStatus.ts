import { Modal, Message } from 'view-ui-plus'

export interface ToggleStatusOptions {
  enableText?: string
  disableText?: string
  enableAction?: string
  disableAction?: string
}

export interface HasStatus {
  status: number
  name?: string
}

export function useToggleStatus(options: ToggleStatusOptions = {}) {
  const {
    enableText = '启用',
    disableText = '禁用',
    enableAction = '启用',
    disableAction = '禁用'
  } = options

  const handleToggleStatus = <T extends HasStatus>(
    item: T,
    onSuccess?: (item: T) => void
  ) => {
    const isEnabled = item.status === 1
    const action = isEnabled ? disableAction : enableAction
    const statusText = isEnabled ? disableText : enableText
    const itemName = item.name || '该项'

    Modal.confirm({
      title: `${action}确认`,
      content: `确定要${action}【${itemName}】吗？`,
      onOk: () => {
        item.status = isEnabled ? 0 : 1
        Message.success(`${action}成功`)
        onSuccess?.(item)
      }
    })
  }

  return {
    handleToggleStatus
  }
}
