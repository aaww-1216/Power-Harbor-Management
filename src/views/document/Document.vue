<template>
  <div class="document-management">
    <!-- 标签筛选区域 -->
    <el-card class="filter-card">
      <div class="filter-group">
        <span class="filter-title">文章类型：</span>
        <div class="tag-list">
          <el-tag
              :type="currentIndex[0] === -1 ? 'primary' : 'info'"
              effect="plain"
              class="filter-tag"
              @click="handleSelect(-1, 0, '')"
          >全部</el-tag>
          <el-tag
              v-for="(item, index) in typeList.type"
              :key="`type-${index}`"
              :type="currentIndex[0] === index ? 'primary' : 'info'"
              effect="plain"
              class="filter-tag"
              @click="handleSelect(index, 0, item)"
          >{{ item }}</el-tag>
        </div>
      </div>

      <div class="filter-group">
        <span class="filter-title">重要程度：</span>
        <div class="tag-list">
          <el-tag
              :type="currentIndex[1] === -1 ? 'primary' : 'info'"
              effect="plain"
              class="filter-tag"
              @click="handleSelect(-1, 1, '')"
          >全部</el-tag>
          <el-tag
              v-for="(item, index) in typeList.important"
              :key="`important-${index}`"
              :type="currentIndex[1] === index ? 'primary' : 'info'"
              effect="plain"
              class="filter-tag"
              @click="handleSelect(index, 1, item)"
          >{{ item }}</el-tag>
        </div>
      </div>

      <div class="filter-group">
        <span class="filter-title">发布渠道：</span>
        <div class="tag-list">
          <el-tag
              :type="currentIndex[2] === -1 ? 'primary' : 'info'"
              effect="plain"
              class="filter-tag"
              @click="handleSelect(-1, 2, '')"
          >全部</el-tag>
          <el-tag
              v-for="(item, index) in typeList.publish"
              :key="`publish-${index}`"
              :type="currentIndex[2] === index ? 'primary' : 'info'"
              effect="plain"
              class="filter-tag"
              @click="handleSelect(index, 2, item)"
          >{{ item }}</el-tag>
        </div>
      </div>

      <el-divider />

      <div class="filter-group">
        <span class="filter-title">已选条件：</span>
        <div class="tag-list">
          <el-tag
              v-for="item in selectedList"
              :key="`selected-${item.num}`"
              type="success"
              effect="plain"
              closable
              class="selected-tag"
              @close="handleClose(item.num)"
          >{{ item.name }}</el-tag>
          <span v-if="selectedList.length === 0" class="empty-text">暂无筛选条件</span>
        </div>
      </div>
    </el-card>

    <!-- 编辑器区域 -->
    <el-card class="editor-card">
      <div class="editor-header">
        <span class="editor-title">文章内容编辑</span>
        <div class="editor-actions">
          <el-button type="primary" @click="handleNew">新建文章</el-button>
          <el-button type="success" @click="exportToHtml">导出HTML</el-button>
          <el-button type="info" @click="handleResetEditor">重置</el-button>
        </div>
      </div>
      <div class="editor-wrapper">
        <div class="simple-toolbar">
          <el-button-group>
            <el-button size="small" @click="formatText('bold')"><strong>B</strong></el-button>
            <el-button size="small" @click="formatText('italic')"><em>I</em></el-button>
            <el-button size="small" @click="formatText('underline')"><u>U</u></el-button>
          </el-button-group>
          <el-button-group>
            <el-button size="small" @click="formatText('insertOrderedList')">有序列表</el-button>
            <el-button size="small" @click="formatText('insertUnorderedList')">无序列表</el-button>
          </el-button-group>
          <el-button-group>
            <el-button size="small" @click="formatText('justifyLeft')">左对齐</el-button>
            <el-button size="small" @click="formatText('justifyCenter')">居中</el-button>
            <el-button size="small" @click="formatText('justifyRight')">右对齐</el-button>
          </el-button-group>
          <el-button size="small" @click="insertLink">插入链接</el-button>
          <el-button size="small" @click="insertImage">插入图片</el-button>
          <el-button size="small" @click="showHtmlPreview">HTML预览</el-button>
        </div>
        <textarea
            v-model="editorContent"
            class="editor-textarea"
            placeholder="请输入文章内容，支持HTML标签..."
        ></textarea>
      </div>
    </el-card>

    <!-- 文章列表区域 -->
    <el-card class="article-card">
      <template #header>
        <div class="card-header">
          <span>文章列表</span>
          <el-input
              v-model="searchKeyword"
              placeholder="搜索文章标题"
              style="width: 200px"
              clearable
              :prefix-icon="Search"
              @clear="handleSearch"
              @keyup.enter="handleSearch"
          />
        </div>
      </template>

      <el-table :data="paginatedArticles" stripe border style="width: 100%">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="title" label="文章标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="文章类型" width="120" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="important" label="重要程度" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getImportantType(row.important)" size="small">{{ row.important }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="publish" label="发布渠道" width="120" align="center">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ row.publish }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" align="center" />
        <el-table-column label="操作" width="180" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[5, 10, 20, 50]"
            :total="filteredArticles.length"
            layout="total, sizes, prev, pager, next, jumper"
            background
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- HTML预览弹窗 -->
    <el-dialog v-model="previewVisible" title="HTML预览" width="70%">
      <div class="preview-content" v-html="editorContent"></div>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
        <el-button type="primary" @click="copyHtmlContent">复制HTML</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'

// 静态数据
const typeList = reactive({
  type: ['招商类', '广告类', '公告类', '提示类', '日常类', '告警类', '其他'],
  important: ['一级', '二级', '三级', '四级'],
  publish: ['站内信', '公众号', '小程序', 'H5', '官网']
})

const articlesData = ref([
  { id: 1, title: '2024年度充电站招商合作方案', content: '<h1>招商合作方案</h1><p>欢迎各优秀企业参与充电站建设项目...</p>', type: '招商类', important: '一级', publish: '官网', createTime: '2024-01-15 10:30:00' },
  { id: 2, title: '春节充电优惠活动公告', content: '<h2>春节优惠活动</h2><p>春节期间充电享8折优惠...</p>', type: '公告类', important: '二级', publish: '公众号', createTime: '2024-02-01 09:00:00' },
  { id: 3, title: '新用户注册赠送充电券', content: '<p>新用户注册即可获得50元充电券...</p>', type: '广告类', important: '三级', publish: '小程序', createTime: '2024-02-10 14:20:00' },
  { id: 4, title: '充电设备维护提示', content: '<p>请您在充电前检查充电设备是否正常...</p>', type: '提示类', important: '三级', publish: '站内信', createTime: '2024-02-15 08:45:00' },
  { id: 5, title: '充电桩故障处理流程', content: '<p>当遇到充电桩故障时，请按以下流程操作...</p>', type: '日常类', important: '四级', publish: 'H5', createTime: '2024-02-20 11:00:00' },
  { id: 6, title: '紧急：部分充电站暂停服务', content: '<p>因电力检修，以下充电站暂停服务...</p>', type: '告警类', important: '一级', publish: '站内信', createTime: '2024-02-25 16:30:00' },
  { id: 7, title: '会员积分兑换充电时长活动', content: '<p>会员可使用积分兑换免费充电时长...</p>', type: '广告类', important: '二级', publish: '公众号', createTime: '2024-03-01 10:00:00' },
  { id: 8, title: '充电站运营数据分析报告', content: '<h3>运营数据报告</h3><p>本月充电量同比增长30%...</p>', type: '招商类', important: '一级', publish: '官网', createTime: '2024-03-05 09:30:00' }
])

// 筛选状态
const currentIndex = ref([-1, -1, -1])
const selectedList = ref([])
const searchKeyword = ref('')

// 分页状态
const currentPage = ref(1)
const pageSize = ref(10)

// 编辑器状态
const editorContent = ref('')
const editingArticleId = ref(null)
const previewVisible = ref(false)

// 计算属性
const filteredArticles = computed(() => {
  let result = [...articlesData.value]
  if (searchKeyword.value) {
    result = result.filter(article => article.title.includes(searchKeyword.value))
  }
  const typeCondition = selectedList.value.find(item => item.num === 0)
  if (typeCondition && typeCondition.name) {
    result = result.filter(article => article.type === typeCondition.name)
  }
  const importantCondition = selectedList.value.find(item => item.num === 1)
  if (importantCondition && importantCondition.name) {
    result = result.filter(article => article.important === importantCondition.name)
  }
  const publishCondition = selectedList.value.find(item => item.num === 2)
  if (publishCondition && publishCondition.name) {
    result = result.filter(article => article.publish === publishCondition.name)
  }
  return result
})

const paginatedArticles = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredArticles.value.slice(start, end)
})

// 方法
const getImportantType = (level) => {
  const map = { '一级': 'danger', '二级': 'warning', '三级': 'info', '四级': '' }
  return map[level] || 'info'
}

const handleSelect = (index, num, name) => {
  const existingIndex = selectedList.value.findIndex(item => item.num === num)
  if (!name) {
    if (existingIndex !== -1) selectedList.value.splice(existingIndex, 1)
  } else {
    if (existingIndex === -1) {
      selectedList.value.push({ num, name })
    } else {
      selectedList.value[existingIndex] = { num, name }
    }
  }
  currentIndex.value[num] = index
  currentPage.value = 1
}

const handleClose = (num) => {
  const index = selectedList.value.findIndex(item => item.num === num)
  if (index !== -1) selectedList.value.splice(index, 1)
  currentIndex.value[num] = -1
  currentPage.value = 1
}

const handleSearch = () => { currentPage.value = 1 }

const formatText = (command) => {
  const textarea = document.querySelector('.editor-textarea')
  if (!textarea) return
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = editorContent.value.substring(start, end)

  let formattedText = ''
  switch (command) {
    case 'bold': formattedText = `<strong>${selectedText}</strong>`; break
    case 'italic': formattedText = `<em>${selectedText}</em>`; break
    case 'underline': formattedText = `<u>${selectedText}</u>`; break
    case 'justifyLeft': formattedText = `<div style="text-align:left">${selectedText}</div>`; break
    case 'justifyCenter': formattedText = `<div style="text-align:center">${selectedText}</div>`; break
    case 'justifyRight': formattedText = `<div style="text-align:right">${selectedText}</div>`; break
    case 'insertOrderedList': formattedText = `<ol><li>${selectedText || '列表项'}</li></ol>`; break
    case 'insertUnorderedList': formattedText = `<ul><li>${selectedText || '列表项'}</li></ul>`; break
    default: return
  }
  editorContent.value = editorContent.value.substring(0, start) + formattedText + editorContent.value.substring(end)
}

const insertLink = () => {
  const textarea = document.querySelector('.editor-textarea')
  const start = textarea.selectionStart
  ElMessageBox.prompt('请输入链接地址', '插入链接', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputValue: 'https://'
  }).then(({ value }) => {
    const linkHtml = `<a href="${value}" target="_blank">${value}</a>`
    editorContent.value = editorContent.value.substring(0, start) + linkHtml + editorContent.value.substring(start)
    ElMessage.success('链接已插入')
  }).catch(() => {})
}

const insertImage = () => {
  const textarea = document.querySelector('.editor-textarea')
  const start = textarea.selectionStart
  ElMessageBox.prompt('请输入图片地址', '插入图片', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputValue: 'https://'
  }).then(({ value }) => {
    const imgHtml = `<img src="${value}" alt="图片" style="max-width:100%">`
    editorContent.value = editorContent.value.substring(0, start) + imgHtml + editorContent.value.substring(start)
    ElMessage.success('图片已插入')
  }).catch(() => {})
}

const showHtmlPreview = () => { previewVisible.value = true }
const copyHtmlContent = async () => {
  try {
    await navigator.clipboard.writeText(editorContent.value)
    ElMessage.success('HTML内容已复制到剪贴板')
  } catch { ElMessage.error('复制失败') }
}

const handleNew = () => {
  editingArticleId.value = null
  editorContent.value = ''
  ElMessage.info('新建文章，请输入内容后导出HTML')
}

const handleEdit = (row) => {
  editingArticleId.value = row.id
  editorContent.value = row.content
  ElMessage.success(`正在编辑文章：${row.title}`)
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要删除文章 "${row.title}" 吗？`, '提示', {
      confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
    })
    const index = articlesData.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      articlesData.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  } catch { ElMessage.info('已取消删除') }
}

const handleResetEditor = () => {
  editorContent.value = ''
  editingArticleId.value = null
  ElMessage.info('编辑器已清空')
}

const exportToHtml = () => {
  if (!editorContent.value || editorContent.value.trim() === '') {
    ElMessage.warning('请先在编辑器中输入内容')
    return
  }
  const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
  const fileName = `document_${timestamp}.html`
  const fullHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="UTF-8"><title>导出的文档 - ${timestamp}</title>
<style>
body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; max-width: 900px; margin: 0 auto; padding: 40px 20px; color: #333; }
img { max-width: 100%; height: auto; }
h1, h2, h3 { margin-top: 1.5em; margin-bottom: 0.5em; }
table { border-collapse: collapse; width: 100%; margin: 1em 0; }
th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
pre { background: #f5f5f5; padding: 15px; border-radius: 5px; overflow-x: auto; }
</style>
</head>
<body>${editorContent.value}<hr><p style="text-align:center;color:#999;">生成时间：${new Date().toLocaleString()}</p></body></html>`
  const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  ElMessage.success(`导出成功：${fileName}`)
}

const handleSizeChange = (val) => { pageSize.value = val; currentPage.value = 1 }
const handleCurrentChange = (val) => { currentPage.value = val }

onMounted(() => {
  editorContent.value = ''
})
</script>

<style lang="less" scoped>
.document-management {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;

  .filter-card, .editor-card, .article-card {
    margin-bottom: 20px;
    border-radius: 8px;
  }

  .filter-group {
    display: flex;
    align-items: flex-start;
    margin-bottom: 16px;
    &:last-of-type { margin-bottom: 0; }
  }

  .filter-title {
    font-size: 14px;
    font-weight: 500;
    color: #606266;
    min-width: 80px;
    line-height: 32px;
  }

  .tag-list {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .filter-tag, .selected-tag {
    cursor: pointer;
    transition: all 0.2s ease;
    &:hover { transform: translateY(-1px); }
  }

  .empty-text { font-size: 13px; color: #909399; line-height: 32px; }

  .editor-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #ebeef5;
  }

  .editor-title { font-size: 16px; font-weight: 600; color: #303133; }
  .editor-actions { display: flex; gap: 12px; }

  .editor-wrapper {
    .simple-toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 12px;
      background-color: #f5f7fa;
      border: 1px solid #dcdfe6;
      border-bottom: none;
      border-radius: 4px 4px 0 0;
    }
    .editor-textarea {
      width: 100%;
      min-height: 350px;
      padding: 12px;
      font-family: 'Courier New', monospace;
      font-size: 14px;
      line-height: 1.6;
      border: 1px solid #dcdfe6;
      border-radius: 0 0 4px 4px;
      resize: vertical;
      &:focus { outline: none; border-color: #409eff; }
    }
  }

  .card-header { display: flex; justify-content: space-between; align-items: center; }
  .pagination-wrapper { display: flex; justify-content: flex-end; margin-top: 20px; padding-top: 16px; border-top: 1px solid #ebeef5; }
  .preview-content { max-height: 500px; overflow-y: auto; padding: 20px; border: 1px solid #ebeef5; border-radius: 4px; }
}
</style>