<template>
  <div class="login-container">
    <div class="login-bg">
      <div class="bg-shape shape-1"></div>
      <div class="bg-shape shape-2"></div>
      <div class="bg-shape shape-3"></div>
      <div class="bg-shape shape-4"></div>
    </div>
    
    <div class="login-box">
      <div class="login-header">
        <div class="logo">
          <Icon type="ios-restaurant" size="40" color="#2d8cf0" />
        </div>
        <h1 class="title">点餐管理系统</h1>
        <p class="subtitle">Food Ordering Management System</p>
      </div>
      
      <div class="login-form">
        <Form ref="loginForm" :model="formData" :rules="rules" :label-width="0">
          <FormItem prop="username">
            <Input
              v-model="formData.username"
              size="large"
              placeholder="请输入用户名"
              prefix="ios-person"
            >
            </Input>
          </FormItem>
          
          <FormItem prop="password">
            <Input
              v-model="formData.password"
              size="large"
              type="password"
              placeholder="请输入密码"
              prefix="ios-lock"
              @keyup.enter="handleLogin"
            >
            </Input>
          </FormItem>
          
          <FormItem>
            <div class="login-options">
              <Checkbox v-model="rememberMe">记住我</Checkbox>
              <span class="forgot-password">忘记密码？</span>
            </div>
          </FormItem>
          
          <FormItem>
            <Button
              type="primary"
              size="large"
              long
              :loading="loading"
              @click="handleLogin"
            >
              登 录
            </Button>
          </FormItem>
        </Form>
      </div>
      
      <div class="login-footer">
        <p>默认账号：admin / 密码：123456</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Login',
  data() {
    return {
      formData: {
        username: 'admin',
        password: '123456'
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' }
        ]
      },
      rememberMe: true,
      loading: false
    }
  },
  methods: {
    handleLogin() {
      this.$refs.loginForm.validate((valid) => {
        if (valid) {
          this.loading = true
          
          setTimeout(() => {
            if (this.formData.username === 'admin' && this.formData.password === '123456') {
              this.$Message.success('登录成功！')
              this.$store.dispatch('login', {
                name: '管理员',
                avatar: '',
                role: 'admin'
              })
              this.$router.push('/dashboard')
            } else {
              this.$Message.error('用户名或密码错误！')
            }
            this.loading = false
          }, 1000)
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.login-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  
  .bg-shape {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
  }
  
  .shape-1 {
    width: 400px;
    height: 400px;
    top: -100px;
    left: -100px;
  }
  
  .shape-2 {
    width: 300px;
    height: 300px;
    bottom: -50px;
    right: -50px;
  }
  
  .shape-3 {
    width: 200px;
    height: 200px;
    top: 50%;
    left: 10%;
  }
  
  .shape-4 {
    width: 150px;
    height: 150px;
    top: 20%;
    right: 20%;
  }
}

.login-box {
  width: 400px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  padding: 40px;
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
  
  .logo {
    width: 80px;
    height: 80px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 20px;
    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    
    .ivu-icon {
      color: #fff !important;
    }
  }
  
  .title {
    font-size: 28px;
    color: #333;
    margin: 0 0 8px;
    font-weight: 600;
  }
  
  .subtitle {
    font-size: 14px;
    color: #999;
    margin: 0;
    letter-spacing: 1px;
  }
}

.login-form {
  .ivu-input {
    height: 48px;
    border-radius: 8px;
    font-size: 15px;
    
    &:hover,
    &:focus {
      border-color: #2d8cf0;
      box-shadow: 0 0 0 2px rgba(45, 140, 240, 0.1);
    }
  }
  
  .ivu-input-prefix {
    color: #ccc;
  }
  
  .login-options {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .forgot-password {
      color: #2d8cf0;
      cursor: pointer;
      
      &:hover {
        text-decoration: underline;
      }
    }
  }
  
  .ivu-btn-primary {
    height: 48px;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 500;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    
    &:hover {
      background: linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%);
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }
  }
}

.login-footer {
  text-align: center;
  margin-top: 20px;
  
  p {
    font-size: 12px;
    color: #999;
    margin: 0;
  }
}
</style>
