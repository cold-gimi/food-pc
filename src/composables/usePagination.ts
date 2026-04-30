import { ref } from 'vue'

export function usePagination(initialPageSize = 10, initialTotal = 0) {
  const currentPage = ref(1)
  const pageSize = ref(initialPageSize)
  const total = ref(initialTotal)

  const handlePageChange = (page: number) => {
    currentPage.value = page
  }

  const handlePageSizeChange = (size: number) => {
    pageSize.value = size
    currentPage.value = 1
  }

  const setTotal = (newTotal: number) => {
    total.value = newTotal
  }

  return {
    currentPage,
    pageSize,
    total,
    handlePageChange,
    handlePageSizeChange,
    setTotal
  }
}
