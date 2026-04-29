<template>
  <div class="dashboard-container">
    <div class="page-header">
      <h2 class="page-title">首页概览</h2>
      <p class="page-subtitle">欢迎回来，今天是 {{ today }}</p>
    </div>
    
    <div class="stats-cards">
      <div class="stat-card card-revenue">
        <div class="card-content">
          <div class="card-icon">
            <Icon type="ios-cash" size="40" />
          </div>
          <div class="card-info">
            <div class="card-value">¥{{ formatNumber(stats.todayRevenue) }}</div>
            <div class="card-label">今日营业额</div>
          </div>
          <div class="card-trend">
            <span :class="stats.revenueTrend >= 0 ? 'trend-up' : 'trend-down'">
              <Icon :type="stats.revenueTrend >= 0 ? 'ios-arrow-round-up' : 'ios-arrow-round-down'" />
              {{ Math.abs(stats.revenueTrend) }}%
            </span>
            <span class="trend-label">较昨日</span>
          </div>
        </div>
      </div>
      
      <div class="stat-card card-orders">
        <div class="card-content">
          <div class="card-icon">
            <Icon type="ios-list-box" size="40" />
          </div>
          <div class="card-info">
            <div class="card-value">{{ stats.todayOrders }}</div>
            <div class="card-label">今日订单数</div>
          </div>
          <div class="card-trend">
            <span :class="stats.ordersTrend >= 0 ? 'trend-up' : 'trend-down'">
              <Icon :type="stats.ordersTrend >= 0 ? 'ios-arrow-round-up' : 'ios-arrow-round-down'" />
              {{ Math.abs(stats.ordersTrend) }}%
            </span>
            <span class="trend-label">较昨日</span>
          </div>
        </div>
      </div>
      
      <div class="stat-card card-avg">
        <div class="card-content">
          <div class="card-icon">
            <Icon type="ios-barcode" size="40" />
          </div>
          <div class="card-info">
            <div class="card-value">¥{{ stats.avgPrice }}</div>
            <div class="card-label">客单平均价</div>
          </div>
          <div class="card-trend">
            <span :class="stats.avgTrend >= 0 ? 'trend-up' : 'trend-down'">
              <Icon :type="stats.avgTrend >= 0 ? 'ios-arrow-round-up' : 'ios-arrow-round-down'" />
              {{ Math.abs(stats.avgTrend) }}%
            </span>
            <span class="trend-label">较昨日</span>
          </div>
        </div>
      </div>
      
      <div class="stat-card card-occupancy">
        <div class="card-content">
          <div class="card-icon">
            <Icon type="ios-people" size="40" />
          </div>
          <div class="card-info">
            <div class="card-value">{{ stats.occupancyRate }}%</div>
            <div class="card-label">上座率</div>
          </div>
          <div class="card-trend">
            <span :class="stats.occupancyTrend >= 0 ? 'trend-up' : 'trend-down'">
              <Icon :type="stats.occupancyTrend >= 0 ? 'ios-arrow-round-up' : 'ios-arrow-round-down'" />
              {{ Math.abs(stats.occupancyTrend) }}%
            </span>
            <span class="trend-label">较昨日</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="charts-row">
      <Card class="chart-card line-chart-card">
        <div slot="title">
          <div class="card-header">
            <span class="card-title">销售趋势</span>
            <div class="chart-tabs">
              <Button
                :type="timeRange === 'today' ? 'primary' : 'default'"
                size="small"
                @click="timeRange = 'today'"
              >
                今日
              </Button>
              <Button
                :type="timeRange === 'week' ? 'primary' : 'default'"
                size="small"
                @click="timeRange = 'week'"
              >
                一周内
              </Button>
              <Button
                :type="timeRange === 'month' ? 'primary' : 'default'"
                size="small"
                @click="timeRange = 'month'"
              >
                一月内
              </Button>
              <DatePicker
                v-model="customDate"
                type="daterange"
                placeholder="自定义日期"
                size="small"
                style="width: 200px"
                @on-change="handleCustomDate"
              />
            </div>
          </div>
        </div>
        <div ref="lineChart" class="chart-container"></div>
      </Card>
      
      <Card class="chart-card pie-chart-card">
        <div slot="title">
          <span class="card-title">支付方式分布</span>
          <Button type="text" size="small" @click="handleViewPaymentDetail">
            查看全部 <Icon type="ios-arrow-forward" />
          </Button>
        </div>
        <div ref="pieChart" class="chart-container"></div>
      </Card>
    </div>
    
    <div class="bottom-row">
      <Card class="news-card">
        <div slot="title">
          <span class="card-title">最新动态</span>
          <Button type="text" size="small" @click="handleViewAllNews">
            查看全部 <Icon type="ios-arrow-forward" />
          </Button>
        </div>
        <div class="news-list">
          <div v-for="item in newsList" :key="item.id" class="news-item">
            <div class="news-icon" :class="item.type">
              <Icon :type="getNewsIcon(item.type)" />
            </div>
            <div class="news-content">
              <div class="news-title">{{ item.title }}</div>
              <div class="news-time">{{ item.time }}</div>
            </div>
          </div>
        </div>
      </Card>
      
      <Card class="hot-sales-card">
        <div slot="title">
          <span class="card-title">今日热销 Top 5</span>
          <Button type="text" size="small" @click="handleViewAllSales">
            查看全部 <Icon type="ios-arrow-forward" />
          </Button>
        </div>
        <div class="hot-sales-list">
          <div v-for="(item, index) in hotSalesList" :key="item.id" class="hot-sales-item">
            <div class="rank-number" :class="'rank-' + (index + 1)">
              {{ index + 1 }}
            </div>
            <div class="item-info">
              <div class="item-name">{{ item.name }}</div>
              <div class="item-sales">销量：{{ item.sales }} 份</div>
            </div>
            <div class="item-amount">¥{{ item.amount }}</div>
          </div>
        </div>
      </Card>
      
      <Card class="todo-card">
        <div slot="title">
          <span class="card-title">待办事项</span>
          <Badge :count="todoList.filter(t => !t.done).length" />
        </div>
        <div class="todo-list">
          <div
            v-for="item in todoList"
            :key="item.id"
            class="todo-item"
            :class="{ done: item.done }"
          >
            <Checkbox :checked="item.done" @on-change="toggleTodo(item)" />
            <span class="todo-text">{{ item.text }}</span>
          </div>
        </div>
        <div class="todo-footer">
          <Input
            v-model="newTodo"
            placeholder="添加新待办..."
            size="small"
            @keyup.enter="addTodo"
          >
            <Button slot="append" icon="ios-add" @click="addTodo"></Button>
          </Input>
        </div>
      </Card>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'Dashboard',
  data() {
    return {
      today: '',
      timeRange: 'today',
      customDate: [],
      stats: {
        todayRevenue: 125680,
        revenueTrend: 12.5,
        todayOrders: 356,
        ordersTrend: 8.2,
        avgPrice: 88,
        avgTrend: -2.3,
        occupancyRate: 85,
        occupancyTrend: 5.6
      },
      newsList: [
        { id: 1, type: 'order', title: '新订单 85 号桌下单成功', time: '1 分钟前' },
        { id: 2, type: 'payment', title: '订单 20240429001 支付完成', time: '5 分钟前' },
        { id: 3, type: 'member', title: '会员张女士消费满 500 元升级为金卡', time: '15 分钟前' },
        { id: 4, type: 'inventory', title: '库存预警：番茄剩余不足 10 份', time: '30 分钟前' },
        { id: 5, type: 'system', title: '系统将于今晚 22:00 进行维护', time: '2 小时前' }
      ],
      hotSalesList: [
        { id: 1, name: '招牌红烧肉', sales: 156, amount: 58 },
        { id: 2, name: '清蒸鲈鱼', sales: 128, amount: 128 },
        { id: 3, name: '宫保鸡丁', sales: 115, amount: 38 },
        { id: 4, name: '糖醋排骨', sales: 98, amount: 48 },
        { id: 5, name: '麻婆豆腐', sales: 89, amount: 22 }
      ],
      todoList: [
        { id: 1, text: '处理客户投诉订单 #20240429003', done: false },
        { id: 2, text: '核对今日库存报表', done: false },
        { id: 3, text: '安排员工培训会议', done: true },
        { id: 4, text: '更新会员积分活动规则', done: false }
      ],
      newTodo: '',
      paymentData: [
        { value: 45, name: '微信支付' },
        { value: 30, name: '支付宝' },
        { value: 15, name: '现金' },
        { value: 8, name: '银行卡' },
        { value: 2, name: '其他' }
      ],
      lineChart: null,
      pieChart: null
    }
  },
  computed: {
    lineChartData() {
      const today = {
        xAxis: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
        series: [
          { name: '今日', data: [1200, 3500, 8800, 6200, 4500, 9800, 12500, 5600] },
          { name: '昨日', data: [1000, 3200, 7500, 5800, 4200, 8500, 10800, 4800] }
        ]
      }
      
      const week = {
        xAxis: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        series: [
          { name: '本周', data: [52000, 48000, 55000, 62000, 78000, 95000, 89000] },
          { name: '上周', data: [48000, 45000, 52000, 58000, 72000, 88000, 82000] }
        ]
      }
      
      const month = {
        xAxis: ['第1周', '第2周', '第3周', '第4周'],
        series: [
          { name: '本月', data: [280000, 320000, 350000, 380000] },
          { name: '上月', data: [260000, 290000, 310000, 340000] }
        ]
      }
      
      const range = { today, week, month }
      return range[this.timeRange] || today
    }
  },
  watch: {
    timeRange() {
      this.updateLineChart()
    }
  },
  mounted() {
    this.initToday()
    this.$nextTick(() => {
      this.initCharts()
    })
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.lineChart) {
      this.lineChart.dispose()
    }
    if (this.pieChart) {
      this.pieChart.dispose()
    }
  },
  methods: {
    initToday() {
      const now = new Date()
      const year = now.getFullYear()
      const month = now.getMonth() + 1
      const day = now.getDate()
      const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
      this.today = `${year}年${month}月${day}日 ${weekDays[now.getDay()]}`
    },
    formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    },
    getNewsIcon(type) {
      const icons = {
        order: 'ios-list-box',
        payment: 'ios-cash',
        member: 'ios-person',
        inventory: 'ios-cart',
        system: 'ios-information-circle'
      }
      return icons[type] || 'ios-information-circle'
    },
    initCharts() {
      this.initLineChart()
      this.initPieChart()
    },
    initLineChart() {
      this.lineChart = echarts.init(this.$refs.lineChart)
      this.updateLineChart()
    },
    updateLineChart() {
      if (!this.lineChart) return
      
      const option = {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#e8e8e8',
          borderWidth: 1,
          textStyle: {
            color: '#333'
          },
          formatter: (params) => {
            let result = `<div style="font-weight: 500; margin-bottom: 8px;">${params[0].name}</div>`
            params.forEach((item) => {
              result += `<div style="display: flex; justify-content: space-between; margin: 4px 0;">
                <span style="display: flex; align-items: center;">
                  <span style="width: 10px; height: 10px; border-radius: 50%; background: ${item.color}; margin-right: 8px;"></span>
                  ${item.seriesName}
                </span>
                <span style="font-weight: 600; margin-left: 20px;">¥${this.formatNumber(item.value)}</span>
              </div>`
            })
            return result
          }
        },
        legend: {
          data: this.lineChartData.series.map(s => s.name),
          top: 0,
          right: 20
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: 40,
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: this.lineChartData.xAxis,
          axisLine: {
            lineStyle: {
              color: '#e8e8e8'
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
          axisTick: {
            show: false
          },
          splitLine: {
            lineStyle: {
              color: '#f0f0f0',
              type: 'dashed'
            }
          },
          axisLabel: {
            color: '#999',
            formatter: (value) => {
              if (value >= 10000) {
                return (value / 10000) + 'w'
              }
              return value
            }
          }
        },
        series: this.lineChartData.series.map((s, index) => ({
          name: s.name,
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: {
            width: 2,
            color: index === 0 ? '#667eea' : '#9ca3af'
          },
          itemStyle: {
            color: index === 0 ? '#667eea' : '#9ca3af',
            borderWidth: 2,
            borderColor: '#fff'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: index === 0 ? 'rgba(102, 126, 234, 0.3)' : 'rgba(156, 163, 175, 0.1)' },
              { offset: 1, color: index === 0 ? 'rgba(102, 126, 234, 0.05)' : 'rgba(156, 163, 175, 0.02)' }
            ])
          },
          data: s.data
        }))
      }
      
      this.lineChart.setOption(option)
    },
    initPieChart() {
      this.pieChart = echarts.init(this.$refs.pieChart)
      
      const option = {
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#e8e8e8',
          borderWidth: 1,
          textStyle: {
            color: '#333'
          },
          formatter: '{b}: {c}% ({d}%)'
        },
        legend: {
          orient: 'vertical',
          right: 10,
          top: 'center',
          itemWidth: 10,
          itemHeight: 10,
          textStyle: {
            color: '#666',
            fontSize: 12
          }
        },
        series: [
          {
            type: 'pie',
            radius: ['45%', '70%'],
            center: ['35%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 6,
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
              },
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.2)'
              }
            },
            labelLine: {
              show: false
            },
            data: this.paymentData.map((item, index) => ({
              ...item,
              itemStyle: {
                color: ['#667eea', '#11998e', '#f093fb', '#4facfe', '#f5576c'][index]
              }
            }))
          }
        ]
      }
      
      this.pieChart.setOption(option)
    },
    handleResize() {
      this.lineChart && this.lineChart.resize()
      this.pieChart && this.pieChart.resize()
    },
    handleCustomDate() {
      this.$Message.info('自定义日期范围已选择')
    },
    handleViewPaymentDetail() {
      this.$Message.info('跳转到支付方式详情页')
    },
    handleViewAllNews() {
      this.$Message.info('跳转到最新动态列表页')
    },
    handleViewAllSales() {
      this.$Message.info('跳转到热销榜单页')
    },
    toggleTodo(item) {
      item.done = !item.done
    },
    addTodo() {
      if (this.newTodo.trim()) {
        this.todoList.push({
          id: Date.now(),
          text: this.newTodo.trim(),
          done: false
        })
        this.newTodo = ''
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.dashboard-container {
  width: 100%;
}

.page-header {
  margin-bottom: 20px;
  
  .page-title {
    font-size: 24px;
    color: #333;
    margin: 0 0 8px;
    font-weight: 600;
  }
  
  .page-subtitle {
    font-size: 14px;
    color: #999;
    margin: 0;
  }
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  color: #fff;
  padding: 24px;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -20%;
    width: 200px;
    height: 200px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 50%;
  }
  
  &::after {
    content: '';
    position: absolute;
    bottom: -30%;
    right: -10%;
    width: 150px;
    height: 150px;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 50%;
  }
}

.card-revenue {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.card-orders {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.card-avg {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.card-occupancy {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.card-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
}

.card-icon {
  width: 70px;
  height: 70px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
}

.card-info {
  flex: 1;
  
  .card-value {
    font-size: 28px;
    font-weight: 600;
    margin-bottom: 4px;
  }
  
  .card-label {
    font-size: 14px;
    opacity: 0.9;
  }
}

.card-trend {
  text-align: right;
  
  .trend-up {
    color: #fff;
    background: rgba(255, 255, 255, 0.2);
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 13px;
    display: inline-block;
    margin-bottom: 4px;
    
    .ivu-icon {
      margin-right: 2px;
    }
  }
  
  .trend-down {
    color: #ffd700;
    background: rgba(255, 255, 255, 0.2);
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 13px;
    display: inline-block;
    margin-bottom: 4px;
    
    .ivu-icon {
      margin-right: 2px;
    }
  }
  
  .trend-label {
    font-size: 12px;
    opacity: 0.8;
    display: block;
  }
}

.charts-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.chart-card {
  height: 400px;
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .card-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }
  
  .chart-tabs {
    display: flex;
    gap: 8px;
  }
}

.line-chart-card {
  .chart-container {
    height: 320px;
  }
}

.pie-chart-card {
  .chart-container {
    height: 320px;
  }
}

.bottom-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.news-card,
.hot-sales-card,
.todo-card {
  .card-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }
}

.news-list {
  .news-item {
    display: flex;
    padding: 12px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  .news-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 12px;
    
    &.order {
      background: rgba(102, 126, 234, 0.1);
      .ivu-icon {
        color: #667eea;
      }
    }
    
    &.payment {
      background: rgba(17, 153, 142, 0.1);
      .ivu-icon {
        color: #11998e;
      }
    }
    
    &.member {
      background: rgba(240, 147, 251, 0.1);
      .ivu-icon {
        color: #f093fb;
      }
    }
    
    &.inventory {
      background: rgba(245, 87, 108, 0.1);
      .ivu-icon {
        color: #f5576c;
      }
    }
    
    &.system {
      background: rgba(79, 172, 254, 0.1);
      .ivu-icon {
        color: #4facfe;
      }
    }
  }
  
  .news-content {
    flex: 1;
    
    .news-title {
      font-size: 14px;
      color: #333;
      line-height: 1.5;
    }
    
    .news-time {
      font-size: 12px;
      color: #999;
      margin-top: 4px;
    }
  }
}

.hot-sales-list {
  .hot-sales-item {
    display: flex;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  .rank-number {
    width: 24px;
    height: 24px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    margin-right: 12px;
    
    &.rank-1 {
      background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
      color: #fff;
    }
    
    &.rank-2 {
      background: linear-gradient(135deg, #ffa502 0%, #ff7f00 100%);
      color: #fff;
    }
    
    &.rank-3 {
      background: linear-gradient(135deg, #5f27cd 0%, #341f97 100%);
      color: #fff;
    }
    
    &.rank-4,
    &.rank-5 {
      background: #f0f0f0;
      color: #666;
    }
  }
  
  .item-info {
    flex: 1;
    
    .item-name {
      font-size: 14px;
      color: #333;
    }
    
    .item-sales {
      font-size: 12px;
      color: #999;
      margin-top: 4px;
    }
  }
  
  .item-amount {
    font-size: 14px;
    font-weight: 600;
    color: #f5576c;
  }
}

.todo-list {
  .todo-item {
    display: flex;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
    
    &.done {
      .todo-text {
        text-decoration: line-through;
        color: #ccc;
      }
    }
  }
  
  .todo-text {
    margin-left: 8px;
    font-size: 14px;
    color: #333;
    flex: 1;
  }
}

.todo-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.ivu-card {
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: none;
}

.ivu-card-head {
  border-bottom: none;
  padding: 16px 20px;
  
  .ivu-card-head-inner {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.ivu-card-body {
  padding: 0 20px 20px;
}

.ivu-btn-default {
  border: 1px solid #e8e8e8;
}

.ivu-btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}
</style>
