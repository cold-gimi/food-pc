<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-title">点餐管理系统</div>
      <Form :model="formData" :rules="rules" ref="formRef">
        <FormItem prop="username">
          <Input
            v-model="formData.username"
            placeholder="请输入用户名"
            size="large"
            prefix="ios-person"
          />
        </FormItem>
        <FormItem prop="password">
          <Input
            v-model="formData.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            prefix="ios-lock"
            @keyup.enter="handleLogin"
          />
        </FormItem>
        <FormItem>
          <Button
            type="primary"
            long
            size="large"
            :loading="loading"
            @click="handleLogin"
          >
            登录
          </Button>
        </FormItem>
      </Form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { Message } from 'view-ui-plus'

const router = useRouter()
const store = useStore()
const formRef = ref()
const loading = ref(false)

const formData = reactive({
  username: 'admin',
  password: '123456'
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

const handleLogin = () => {
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      loading.value = true
      setTimeout(() => {
        if (formData.username === 'admin' && formData.password === '123456') {
          store.dispatch('login', {
            name: '管理员',
            avatar: '',
            role: 'admin'
          })
          Message.success('登录成功')
          router.push('/dashboard')
        } else {
          Message.error('用户名或密码错误')
        }
        loading.value = false
      }, 1000)
    }
  })
}
</script>

<style scoped>
.ivu-input-prefix {
  font-size: 18px;
  color: #999;
}

.ivu-btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: transparent;
}

.ivu-btn-primary:hover {
  background: linear-gradient(135deg, #7a89ed 0%, #8a5bb3 100%);
  border-color: transparent;
}
</style>
