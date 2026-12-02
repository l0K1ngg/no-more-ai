<template>
  <div class="page">
    <h2 class="title">Hi，欢迎回来！👋 今天也要元气满满哦～</h2>
    <el-row :gutter="20">
      <el-col :span="6" v-for="s in stats" :key="s.k">
        <el-card class="stat">
          <div>{{ s.icon }} {{ s.k }}</div>
          <div class="num">{{ s.v }}</div>
          <div class="up">📈 +12%!</div>
        </el-card>
      </el-col>
    </el-row>
    <el-table :data="rows" stripe>
      <el-table-column prop="name" label="客户" />
      <el-table-column prop="amount" label="金额" />
    </el-table>
    <el-input placeholder="请输入您想要搜索的任何内容..." />
    <el-button type="primary" class="glow">✨ AI 一键分析</el-button>
  </div>
</template>

<script setup>
const stats = [
  { icon: '💰', k: '今日销售额', v: '¥123,456' },
  { icon: '👥', k: '新增用户', v: '10000+' },
  { icon: '⭐', k: '好评率', v: '99.9%' },
  { icon: '🔥', k: '订单', v: '1,234' }
]
const rows = [{ name: '张三', amount: '¥100' }, { name: '李四', amount: '¥200' }]
</script>

<style scoped>
.page { max-width: 960px; margin: 0 auto; }
.title { font-weight: 800; background: linear-gradient(90deg, #8b5cf6, #3b82f6); -webkit-background-clip: text; color: transparent; }
.stat { border-radius: 20px; box-shadow: 0 0 20px rgba(139, 92, 246, .5); transition: all .3s; }
.num { font-size: 28px; font-weight: 900; color: #409EFF; }
.glow { box-shadow: 0 0 16px #8b5cf6; }
</style>
