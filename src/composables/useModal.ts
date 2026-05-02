import { ref } from 'vue'
import { Modal, Message } from 'view-ui-plus'

export interface ModalOptions {
  editTitle?: string
  addTitle?: string
  onCancelConfirm?: () => void
  onCancelReject?: () => void
}

export function useModal(options: ModalOptions = {}) {
  const {
    editTitle = '编辑',
    addTitle = '添加',
    onCancelConfirm,
    onCancelReject
  } = options

  const showModal = ref(false)
  const isEdit = ref(false)
  const submitLoading = ref(false)
  const formRef = ref()

  const modalTitle = () => {
    return isEdit.value ? editTitle : addTitle
  }

  const openAddModal = () => {
    isEdit.value = false
    showModal.value = true
  }

  const openEditModal = () => {
    isEdit.value = true
    showModal.value = true
  }

  const closeModal = () => {
    showModal.value = false
    submitLoading.value = false
  }

  const handleCancel = () => {
    const content = isEdit.value
      ? '确定要取消编辑吗？已修改的内容将不会保存。'
      : '确定要取消添加吗？'

    Modal.confirm({
      title: '确认取消',
      content,
      onOk: () => {
        closeModal()
        onCancelConfirm?.()
      },
      onCancel: () => {
        onCancelReject?.()
      }
    })
  }

  const startSubmit = () => {
    submitLoading.value = true
  }

  const finishSubmit = (success: boolean, message?: string) => {
    submitLoading.value = false
    if (success) {
      if (message) {
        Message.success(message)
      }
      closeModal()
    }
  }

  return {
    showModal,
    isEdit,
    submitLoading,
    formRef,
    modalTitle,
    openAddModal,
    openEditModal,
    closeModal,
    handleCancel,
    startSubmit,
    finishSubmit
  }
}
