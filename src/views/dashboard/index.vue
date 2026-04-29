<template>
  <div class="dashboard">
    <div class="stats-grid">
      <div class="gradient-card revenue">
        <div class="card-icon">💰</div>
        <div class="card-content">
          <div class="card-title">今日营业额</div>
          <div class="card-value">¥{{ stats.revenue.toLocaleString() }}</div>
          <div class="card-comparison">
            <span :class="['comparison-tag', stats.revenueChange > 0 ? 'up' : 'down']">
              {{ stats.revenueChange > 0 ? '↑' : '↓' }} {{ Math.abs(stats.revenueChange) }}%
            </span>
            <span class="comparison-text">较昨日</span>
          </div>
        </div>
      </div>

      <div class="gradient-card orders">
        <div class="card-icon">📋</div>
        <div class="card-content">
          <div class="card-title">今日订单数</div>
          <div class="card-value">{{ stats.orders }} 单</div>
          <div class="card-comparison">
            <span :class="['comparison-tag', stats.ordersChange > 0 ? 'up' : 'down']">
              {{ stats.ordersChange > 0 ? '↑' : '↓' }} {{ Math.abs(stats.ordersChange) }}%
            </span>
            <span class="comparison-text">较昨日</span>
          </div>
        </div>
      </div>

      <div class="gradient-card avg-price">
        <div class="card-icon">💵</div>
        <div class="card-content">
          <div class="card-title">客单平均价</div>
          <div class="card-value">¥{{ stats.avgPrice }}</div>
          <div class="card-comparison">
            <span :class="['comparison-tag', stats.avgPriceChange > 0 ? 'up' : 'down']">
              {{ stats.avgPriceChange > 0 ? '↑' : '↓' }} {{ Math.abs(stats.avgPriceChange) }}%
            </span>
            <span class="comparison-text">较昨日</span>
          </div>
        </div>
      </div>

      <div class="gradient-card occupancy">
        <div class="card-icon">👥</div>
        <div class="card-content">
          <div class="card-title">上座率</div>
          <div class="card-value">{{ stats.occupancy }}%</div>
          <div class="card-comparison">
            <span :class="['comparison-tag', stats.occupancyChange > 0 ? 'up' : 'down']">
              {{ stats.occupancyChange > 0 ? '↑' : '↓' }} {{ Math.abs(stats.occupancyChange) }}%
            </span>
            <span class="comparison-text">较昨日</span>
          </div>
        </div>
      </div>
    </div>

    <div class="chart-section">
      <div class="chart-container">
        <div class="chart-title">
          销售趋势
          <div class="time-tabs">
            <Button :type="timePeriod === 'today' ? 'primary' : 'default'" size="small" @click="changeTimePeriod('today')">今日</Button>
            <Button :type="timePeriod === 'week' ? 'primary' : 'default'" size="small" @click="changeTimePeriod('week')">一周内</Button>
            <Button :type="timePeriod === 'month' ? 'primary' : 'default'" size="small" @click="changeTimePeriod('month')">一个月内</Button>
            <Button :type="timePeriod === 'custom' ? 'primary' : 'default'" size="small" @click="showCustomDate = true">自定义</Button>
          </div>
        </div>
        <div ref="lineChartRef" class="chart"></div>
      </div>

      <div class="chart-container">
        <div class="chart-title">支付方式</div>
        <div ref="pieChartRef" class="chart"></div>
      </div>
    </div>

    <div class="bottom-section">
      <div class="list-card">
        <div class="list-card-header">
          <span class="title">最新动态</span>
          <span class="view-all" @click="viewAll('dynamic')">查看全部</span>
        </div>
        <div class="list-card-body">
          <div v-for="(item, index) in dynamics" :key="index" class="dynamic-item">
            <div class="dynamic-icon">{{ item.icon }}</div>
            <div class="dynamic-content">
              <div class="title">{{ item.title }}</div>
              <div class="time">{{ item.time }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="list-card">
        <div class="list-card-header">
          <span class="title">今日热销 TOP 5</span>
          <span class="view-all" @click="viewAll('hot')">查看全部</span>
        </div>
        <div class="list-card-body">
          <div v-for="(item, index) in hotItems" :key="index" class="hot-item">
            <div :class="['hot-rank', `top${index + 1}`]">{{ index + 1 }}</div>
            <div class="hot-info">
              <div class="name">{{ item.name }}</div>
              <div class="sales">销量 {{ item.sales }} 份</div>
            </div>
            <div class="hot-price">¥{{ item.price }}</div>
          </div>
        </div>
      </div>

      <div class="list-card">
        <div class="list-card-header">
          <span class="title">待办事项</span>
        </div>
        <div class="list-card-body">
          <div v-for="(item, index) in todos" :key="index" class="todo-item">
            <Checkbox
              v-model="item.completed"
              class="todo-checkbox"
              @on-change="handleTodoChange(item, index)"
            >
            </Checkbox>
            <div :class="['todo-content', item.completed ? 'completed' : '']">
              {{ item.content }}
            </div>
            <span :class="['todo-priority', item.priority]">
              {{ getPriorityText(item.priority) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <Modal
      v-model="showCustomDate"
      title="选择日期范围"
      @on-ok="handleCustomDate"
    >
      <DatePicker
        v-model="dateRange"
        type="daterange"
        placement="bottom-start"
        placeholder="选择日期范围"
        style="width: 100%"
      />
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { Message } from 'view-ui-plus'

const lineChartRef = ref<HTMLElement>()
const pieChartRef = ref<HTMLElement>()
const showCustomDate = ref(false)
const dateRange = ref([])
const timePeriod = ref('today')

let lineChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null

const stats = reactive({
  revenue: 15680,
  revenueChange: 12.5,
  orders: 245,
  ordersChange: 8.3,
  avgPrice: 64,
  avgPriceChange: -2.1,
  occupancy: 85,
  occupancyChange: 5.2
})

const dynamics = [
  { icon: '📦', title: '新订单 #202404290001', time: '2分钟前' },
  { icon: '✅', title: '订单 #202404290002 已完成', time: '15分钟前' },
  { icon: '💰', title: '收到支付 ￥128', time: '30分钟前' },
  { icon: '👥', title: '5号桌有新客人入座', time: '1小时前' },
  { icon: '🔥', title: '宫保鸡丁销量突破100份', time: '2小时前' }
]

const hotItems = [
  { name: '宫保鸡丁', sales: 128, price: 38 },
  { name: '麻婆豆腐', sales: 98, price: 28 },
  { name: '水煮鱼', sales: 86, price: 68 },
  { name: '回锅肉', sales: 76, price: 42 },
  { name: '糖醋里脊', sales: 65, price: 45 }
]

const todos = reactive([
  { content: '检查今日食材库存', completed: false, priority: 'high' },
  { content: '处理顾客投诉', completed: false, priority: 'high' },
  { content: '准备下周促销活动', completed: true, priority: 'medium' },
  { content: '更新菜单价格', completed: false, priority: 'low' },
  { content: '员工排班确认', completed: true, priority: 'medium' }
])

const getPriorityText = (priority: string) => {
  const map: Record<string, string> = {
    high: '紧急',
    medium: '一般',
    low: '低'
  }
  return map[priority] || priority
}

const handleTodoChange = (item: { completed: boolean }, _index: number) => {
  if (item.completed) {
    Message.success('任务已完成')
  }
}

const viewAll = (type: string) => {
  Message.info(`查看全部${type === 'dynamic' ? '动态' : '热销商品'}`)
}

const changeTimePeriod = (period: string) => {
  timePeriod.value = period
  updateLineChart()
}

const handleCustomDate = () => {
  if (dateRange.value && dateRange.value.length === 2) {
    timePeriod.value = 'custom'
    updateLineChart()
    showCustomDate.value = false
  } else {
    Message.warning('请选择日期范围')
  }
}

const getChartData = () => {
  const periods: Record<string, { xAxis: string[], series: number[] }> = {
    today: {
      xAxis: ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
      series: [120, 350, 680, 2400, 1800, 1200, 3200, 2800, 890]
    },
    week: {
      xAxis: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      series: [12500, 13800, 11200, 14600, 16800, 22400, 25600]
    },
    month: {
      xAxis: ['第1周', '第2周', '第3周', '第4周'],
      series: [85000, 92000, 88000, 95000]
    },
    custom: {
      xAxis: ['01日', '02日', '03日', '04日', '05日', '06日', '07日'],
      series: [12800, 14500, 13200, 15600, 17200, 16800, 18400]
    }
  }
  return periods[timePeriod.value] || periods.today
}

const initLineChart = () => {
  if (!lineChartRef.value) return
  
  lineChart = echarts.init(lineChartRef.value)
  updateLineChart()
  
  window.addEventListener('resize', () => {
    lineChart?.resize()
  })
}

const updateLineChart = () => {
  if (!lineChart) return
  
  const data = getChartData()
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e8eaed',
      textStyle: {
        color: '#2c3e50'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: data.xAxis,
      axisLine: {
        lineStyle: {
          color: '#e8eaed'
        }
      },
      axisLabel: {
        color: '#999'
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        show: false
      },
      splitLine: {
        lineStyle: {
          color: '#f0f0f0'
        }
      },
      axisLabel: {
        color: '#999',
        formatter: (value: number) => {
          return value >= 10000 ? (value / 10000) + 'w' : value
        }
      }
    },
    series: [
      {
        name: '销售额',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: {
          width: 3,
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: '#667eea' },
              { offset: 1, color: '#764ba2' }
            ]
          }
        },
        itemStyle: {
          color: '#667eea'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(102, 126, 234, 0.3)' },
              { offset: 1, color: 'rgba(102, 126, 234, 0.05)' }
            ]
          }
        },
        data: data.series
      }
    ]
  }
  
  lineChart.setOption(option, true)
}

const initPieChart = () => {
  if (!pieChartRef.value) return
  
  pieChart = echarts.init(pieChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e8eaed',
      textStyle: {
        color: '#2c3e50'
      },
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: {
        color: '#666',
        fontSize: 12
      }
    },
    series: [
      {
        name: '支付方式',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 45, name: '微信支付', itemStyle: { color: '#07c160' } },
          { value: 35, name: '支付宝', itemStyle: { color: '#1677ff' } },
          { value: 12, name: '现金', itemStyle: { color: '#faad14' } },
          { value: 8, name: '其他', itemStyle: { color: '#999' } }
        ]
      }
    ]
  }
  
  pieChart.setOption(option)
  
  window.addEventListener('resize', () => {
    pieChart?.resize()
  })
}

onMounted(() => {
  initLineChart()
  initPieChart()
})

onUnmounted(() => {
  lineChart?.dispose()
  pieChart?.dispose()
})
</script>

<style scoped>
.dashboard {
  width: 100%;
}

.card-content {
  position: relative;
  z-index: 1;
}

.card-title {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 8px;
}

.card-value {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 12px;
}

.card-comparison {
  display: flex;
  align-items: center;
  gap: 8px;
}

.comparison-text {
  font-size: 12px;
  opacity: 0.8;
}

.chart {
  width: 100%;
  height: 300px;
}

.chart-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
